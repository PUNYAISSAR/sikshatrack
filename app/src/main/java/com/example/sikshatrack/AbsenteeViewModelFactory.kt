
package com.example.sikshatrack

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.example.sikshatrack.data.StudentRepository
import com.example.sikshatrack.ui.viewmodels.AbsenteeViewModel

class AbsenteeViewModelFactory(private val repository: StudentRepository) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(AbsenteeViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return AbsenteeViewModel(repository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
