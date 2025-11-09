
package com.example.sikshatrack.domain

import android.graphics.Bitmap
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.face.FaceDetection
import com.google.mlkit.vision.face.FaceDetectorOptions
import org.tensorflow.lite.Interpreter
import java.nio.ByteBuffer
import kotlin.coroutines.resume
import kotlin.coroutines.suspendCoroutine

class FaceRecognition(private val tflite: Interpreter) {

    companion object {
        // This is the "tuning knob" for recognition sensitivity.
        // Lower value = stricter matching. Higher value = more lenient.
        // Default is 1.0f. You can adjust this based on your testing.
        private const val DISTANCE_THRESHOLD = 1.0f
    }

    private val imageSize = 112

    suspend fun recognizeFace(bitmap: Bitmap, storedEmbedding: ByteArray): Boolean = suspendCoroutine { continuation ->
        val inputImage = InputImage.fromBitmap(bitmap, 0)
        val options = FaceDetectorOptions.Builder()
            .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
            .build()
        val detector = FaceDetection.getClient(options)

        detector.process(inputImage)
            .addOnSuccessListener { faces ->
                if (faces.size == 1) {
                    val face = faces[0]
                    val croppedBitmap = FaceEnrollmentHelper.cropToFace(bitmap, face.boundingBox)
                    val liveEmbedding = getFaceEmbedding(croppedBitmap)
                    val distance = calculateDistance(liveEmbedding, storedEmbedding)
                    
                    continuation.resume(distance < DISTANCE_THRESHOLD) 
                } else {
                    continuation.resume(false)
                }
            }
            .addOnFailureListener {
                continuation.resume(false)
            }
    }

    private fun getFaceEmbedding(bitmap: Bitmap): ByteArray {
        val resizedBitmap = Bitmap.createScaledBitmap(bitmap, imageSize, imageSize, true)
        val byteBuffer = FaceEnrollmentHelper.convertBitmapToByteBuffer(resizedBitmap, imageSize)
        val output = Array(1) { FloatArray(192) }
        tflite.run(byteBuffer, output)
        
        val byteOutput = ByteBuffer.allocate(output[0].size * 4)
        byteOutput.asFloatBuffer().put(output[0])
        return byteOutput.array()
    }

    private fun calculateDistance(embedding1: ByteArray, embedding2: ByteArray): Float {
        val floatBuffer1 = ByteBuffer.wrap(embedding1).asFloatBuffer()
        val floatBuffer2 = ByteBuffer.wrap(embedding2).asFloatBuffer()

        var dotProduct = 0.0f
        var norm1 = 0.0f
        var norm2 = 0.0f

        for (i in 0 until floatBuffer1.limit()) {
            val val1 = floatBuffer1.get(i)
            val val2 = floatBuffer2.get(i)
            dotProduct += val1 * val2
            norm1 += val1 * val1
            norm2 += val2 * val2
        }

        // Cosine distance
        return 1 - (dotProduct / (kotlin.math.sqrt(norm1) * kotlin.math.sqrt(norm2)))
    }
}

// Helper object to share functions with FaceEnrollment
object FaceEnrollmentHelper {
    fun cropToFace(bitmap: Bitmap, boundingBox: android.graphics.Rect): Bitmap {
        return Bitmap.createBitmap(
            bitmap,
            boundingBox.left,
            boundingBox.top,
            boundingBox.width(),
            boundingBox.height()
        )
    }

    fun convertBitmapToByteBuffer(bitmap: Bitmap, imageSize: Int): ByteBuffer {
        val byteBuffer = ByteBuffer.allocateDirect(4 * imageSize * imageSize * 3)
        byteBuffer.order(java.nio.ByteOrder.nativeOrder())
        val intValues = IntArray(imageSize * imageSize)
        bitmap.getPixels(intValues, 0, bitmap.width, 0, 0, bitmap.width, bitmap.height)
        var pixel = 0
        for (i in 0 until imageSize) {
            for (j in 0 until imageSize) {
                val `val` = intValues[pixel++]
                byteBuffer.putFloat((((`val` shr 16) and 0xFF) - 127.5f) / 128.0f)
                byteBuffer.putFloat((((`val` shr 8) and 0xFF) - 127.5f) / 128.0f)
                byteBuffer.putFloat(((`val` and 0xFF) - 127.5f) / 128.0f)
            }
        }
        return byteBuffer
    }
}
