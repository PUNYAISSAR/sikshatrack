
package com.example.sikshatrack.domain

import android.content.Context
import android.graphics.Bitmap
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.face.FaceDetection
import com.google.mlkit.vision.face.FaceDetectorOptions
import org.tensorflow.lite.Interpreter
import java.io.File
import java.io.FileOutputStream
import java.nio.ByteBuffer
import kotlin.coroutines.resume
import kotlin.coroutines.suspendCoroutine

class FaceEnrollment(private val context: Context) {

    private val tflite: Interpreter
    private val imageSize = 112 // The input size of the MobileFaceNet model

    init {
        val model = loadModelFile()
        val options = Interpreter.Options()
        tflite = Interpreter(model, options)
    }

    private fun loadModelFile(): ByteBuffer {
        val assetManager = context.assets
        val assetFileDescriptor = assetManager.openFd("mobile_facenet.tflite")
        val fileInputStream = assetFileDescriptor.createInputStream()
        val fileChannel = fileInputStream.channel
        val startOffset = assetFileDescriptor.startOffset
        val declaredLength = assetFileDescriptor.declaredLength
        return fileChannel.map(java.nio.channels.FileChannel.MapMode.READ_ONLY, startOffset, declaredLength)
    }

    suspend fun enrollFace(imageBitmap: Bitmap): Pair<String, ByteArray>? = suspendCoroutine { continuation ->
        val inputImage = InputImage.fromBitmap(imageBitmap, 0)
        val options = FaceDetectorOptions.Builder()
            .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
            .build()
        val detector = FaceDetection.getClient(options)

        detector.process(inputImage)
            .addOnSuccessListener { faces ->
                if (faces.size == 1) {
                    val face = faces[0]
                    val croppedBitmap = FaceEnrollmentHelper.cropToFace(imageBitmap, face.boundingBox)
                    val embedding = getFaceEmbedding(croppedBitmap)
                    val photoPath = saveBitmapToFile(imageBitmap)
                    continuation.resume(Pair(photoPath, embedding))
                } else {
                    continuation.resume(null) // No face or multiple faces found
                }
            }
            .addOnFailureListener {
                continuation.resume(null)
            }
    }

    private fun getFaceEmbedding(bitmap: Bitmap): ByteArray {
        val resizedBitmap = Bitmap.createScaledBitmap(bitmap, imageSize, imageSize, true)
        val byteBuffer = FaceEnrollmentHelper.convertBitmapToByteBuffer(resizedBitmap, imageSize)
        val output = Array(1) { FloatArray(192) } // MobileFaceNet outputs a 192-element vector
        tflite.run(byteBuffer, output)
        
        // Convert FloatArray to ByteArray for storage
        val byteOutput = ByteBuffer.allocate(output[0].size * 4)
        byteOutput.asFloatBuffer().put(output[0])
        return byteOutput.array()
    }

    private fun saveBitmapToFile(bitmap: Bitmap): String {
        val file = createFile(context)
        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.JPEG, 100, out)
        }
        return file.absolutePath
    }

    private fun createFile(context: Context): File {
        val timeStamp = System.currentTimeMillis()
        val storageDir: File? = context.filesDir
        return File(storageDir, "IMG_${timeStamp}.jpg")
    }
}
