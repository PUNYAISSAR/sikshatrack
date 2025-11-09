
package com.example.sikshatrack.ui.viewmodels

import android.app.Application
import android.graphics.Bitmap
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.sikshatrack.data.StudentRepository
import com.example.sikshatrack.data.SupabaseSync
import com.example.sikshatrack.data.model.Student
import com.example.sikshatrack.domain.FaceEnrollment
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

// We use AndroidViewModel to get the application context for the FaceEnrollment utility.
class StudentViewModel(private val repository: StudentRepository, application: Application) : AndroidViewModel(application) {

    private val _students = MutableStateFlow<List<Student>>(emptyList())
    val students: StateFlow<List<Student>> = _students

    private val faceEnrollment = FaceEnrollment(application.applicationContext)
    private val supabaseSync = SupabaseSync()

    fun loadStudents() {
        viewModelScope.launch {
            repository.getAllStudents().collect { studentList ->
                _students.value = studentList
            }
        }
    }

    fun saveStudent(name: String, rollNumber: String, parentPhone: String, referencePhoto: Bitmap) {
        viewModelScope.launch {
            val enrollmentResult = faceEnrollment.enrollFace(referencePhoto)

            if (enrollmentResult != null) {
                val (photoPath, embedding) = enrollmentResult
                val student = Student(
                    name = name,
                    rollNumber = rollNumber,
                    parentPhoneNumber = parentPhone,
                    referencePhotoPath = photoPath,
                    faceEmbedding = embedding
                )
                repository.insertOrUpdateStudent(student)
                // TODO: Show success message and navigate back.
            } else {
                // TODO: Show error message (e.g., "Could not detect a face in the photo").
            }
        }
    }

    fun onSyncClicked() {
        viewModelScope.launch {
            // TODO: Show a loading indicator.
            try {
                val studentsToSync = repository.getAllStudentsForSync()
                val attendanceToSync = repository.getAllAttendanceRecordsForSync()

                supabaseSync.syncStudents(studentsToSync)
                supabaseSync.syncAttendance(attendanceToSync)
                
                // TODO: Show a success message.
            } catch (e: Exception) {
                // TODO: Show a failure message.
                println("Sync failed: ${e.message}")
            }
        }
    }
}
