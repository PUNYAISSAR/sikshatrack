
package com.example.sikshatrack.data

import com.example.sikshatrack.data.local.StudentDao
import com.example.sikshatrack.data.model.Student
import kotlinx.coroutines.flow.Flow

class StudentRepository(private val studentDao: StudentDao) {

    fun getAllStudents(): Flow<List<Student>> {
        return studentDao.getAllStudents()
    }

    suspend fun getStudentByRollNumber(rollNumber: String): Student? {
        return studentDao.getStudentByRollNumber(rollNumber)
    }

    suspend fun insertOrUpdateStudent(student: Student) {
        studentDao.insertOrUpdateStudent(student)
    }
}
