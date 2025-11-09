
package com.example.sikshatrack.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.example.sikshatrack.data.model.AttendanceRecord
import com.example.sikshatrack.data.model.Student
import kotlinx.coroutines.flow.Flow

@Dao
interface StudentDao {

    // --- Student Queries ---

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdateStudent(student: Student)

    @Query("SELECT * FROM students WHERE rollNumber = :rollNumber LIMIT 1")
    suspend fun getStudentByRollNumber(rollNumber: String): Student?

    @Query("SELECT * FROM students ORDER BY name ASC")
    fun getAllStudents(): Flow<List<Student>>

    // --- AttendanceRecord Queries ---

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertAttendanceRecord(attendanceRecord: AttendanceRecord)

    @Query("SELECT * FROM students WHERE id NOT IN (SELECT DISTINCT studentId FROM attendance_records WHERE date >= :startOfDay AND date < :endOfDay)")
    suspend fun getAbsentStudents(startOfDay: Long, endOfDay: Long): List<Student>
    
    @Query("SELECT * FROM attendance_records")
    suspend fun getAllAttendanceRecordsForSync(): List<AttendanceRecord>

    @Query("SELECT * FROM students")
    suspend fun getAllStudentsForSync(): List<Student>
}
