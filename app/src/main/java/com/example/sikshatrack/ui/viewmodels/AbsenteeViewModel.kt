
package com.example.sikshatrack.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.sikshatrack.data.StudentRepository
import com.example.sikshatrack.data.model.Student
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import java.util.Calendar

class AbsenteeViewModel(private val repository: StudentRepository) : ViewModel() {

    private val _absentees = MutableStateFlow<List<Student>>(emptyList())
    val absentees: StateFlow<List<Student>> = _absentees

    fun loadAbsentees() {
        viewModelScope.launch {
            val calendar = Calendar.getInstance()
            calendar.set(Calendar.HOUR_OF_DAY, 0)
            calendar.set(Calendar.MINUTE, 0)
            calendar.set(Calendar.SECOND, 0)
            calendar.set(Calendar.MILLISECOND, 0)
            val startOfDay = calendar.timeInMillis

            calendar.add(Calendar.DAY_OF_YEAR, 1)
            val endOfDay = calendar.timeInMillis

            _absentees.value = repository.getAbsentStudents(startOfDay, endOfDay)
        }
    }
}
