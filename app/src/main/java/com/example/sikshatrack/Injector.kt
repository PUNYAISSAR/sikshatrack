
package com.example.sikshatrack

import android.app.Application
import android.content.Context
import com.example.sikshatrack.data.StudentRepository
import com.example.sikshatrack.data.local.AppDatabase

/**
 * A simple object to provide dependencies like the Repository.
 * This is a basic form of dependency injection.
 * For larger apps, a library like Hilt or Koin would be used.
 */
object Injector {

    private fun getStudentRepository(context: Context): StudentRepository {
        return StudentRepository(AppDatabase.getDatabase(context.applicationContext).studentDao())
    }

    fun provideStudentViewModelFactory(context: Context): StudentViewModelFactory {
        val application = context.applicationContext as Application
        return StudentViewModelFactory(getStudentRepository(context), application)
    }
    
    fun provideAttendanceViewModelFactory(context: Context): AttendanceViewModelFactory {
        val application = context.applicationContext as Application
        return AttendanceViewModelFactory(getStudentRepository(context), application)
    }

    fun provideAbsenteeViewModelFactory(context: Context): AbsenteeViewModelFactory {
        return AbsenteeViewModelFactory(getStudentRepository(context))
    }
}
