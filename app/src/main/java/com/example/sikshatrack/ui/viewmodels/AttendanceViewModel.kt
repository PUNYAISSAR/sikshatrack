
package com.example.sikshatrack.ui.viewmodels

import android.app.Application
import android.graphics.Bitmap
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.sikshatrack.data.StudentRepository
import com.example.sikshatrack.data.model.AttendanceRecord
import com.example.sikshatrack.data.model.Student
import com.example.sikshatrack.domain.FaceRecognition
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import org.tensorflow.lite.Interpreter
import java.nio.ByteBuffer
import java.util.Date

sealed class RecognitionState {
    object Idle : RecognitionState()
    object Success : RecognitionState()
    object Failure : RecognitionState()
}

class AttendanceViewModel(private val repository: StudentRepository, application: Application) : AndroidViewModel(application) {

    private val _recognitionState = MutableStateFlow<RecognitionState>(RecognitionState.Idle)
    val recognitionState: StateFlow<RecognitionState> = _recognitionState

    private val faceRecognizer: FaceRecognition

    init {
        val model = loadModelFile()
        val options = Interpreter.Options()
        val tflite = Interpreter(model, options)
        faceRecognizer = FaceRecognition(tflite)
    }

    private fun loadModelFile(): ByteBuffer {
        val assetManager = getApplication<Application>().assets
        val assetFileDescriptor = assetManager.openFd("mobile_facenet.tflite")
        val fileInputStream = assetFileDescriptor.createInputStream()
        val fileChannel = fileInputStream.channel
        val startOffset = assetFileDescriptor.startOffset
        val declaredLength = assetFileDescriptor.declaredLength
        return fileChannel.map(java.nio.channels.FileChannel.MapMode.READ_ONLY, startOffset, declaredLength)
    }

    fun onCaptureAttendanceClicked(rollNumber: String, onStudentFound: (Student?) -> Unit) {
        if (rollNumber.isBlank()) {
            _recognitionState.value = RecognitionState.Failure
            onStudentFound(null)
            return
        }

        viewModelScope.launch {
            val student = repository.getStudentByRollNumber(rollNumber)
            onStudentFound(student)
        }
    }

    fun recognizeFace(bitmap: Bitmap, student: Student) {
        viewModelScope.launch {
            val isRecognized = faceRecognizer.recognizeFace(bitmap, student.faceEmbedding)
            if (isRecognized) {
                val attendanceRecord = AttendanceRecord(
                    studentId = student.id,
                    date = Date().time,
                    status = "Present"
                )
                repository.insertAttendanceRecord(attendanceRecord)
                _recognitionState.value = RecognitionState.Success
            } else {
                _recognitionState.value = RecognitionState.Failure
            }
        }
    }

    fun resetRecognitionState() {
        _recognitionState.value = RecognitionState.Idle
    }
}
