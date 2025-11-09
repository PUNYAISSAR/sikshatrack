
package com.example.sikshatrack

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.example.sikshatrack.ui.screens.AbsenteeListScreen
import com.example.sikshatrack.ui.screens.AddEditStudentScreen
import com.example.sikshatrack.ui.screens.AttendanceScreen
import com.example.sikshatrack.ui.screens.StudentListScreen

@Composable
fun SikshaTrackApp() {
    val navController = rememberNavController()
    val context = LocalContext.current

    NavHost(navController = navController, startDestination = "attendance") {
        composable("attendance") {
            val attendanceViewModel: com.example.sikshatrack.ui.viewmodels.AttendanceViewModel = viewModel(
                factory = Injector.provideAttendanceViewModelFactory(context)
            )
            AttendanceScreen(
                viewModel = attendanceViewModel,
                onNavigateToStudentList = { navController.navigate("student_list") },
                onNavigateToAbsenteeList = { navController.navigate("absentee_list") }
            )
        }
        composable("student_list") {
            val studentViewModel: com.example.sikshatrack.ui.viewmodels.StudentViewModel = viewModel(
                factory = Injector.provideStudentViewModelFactory(context)
            )
            StudentListScreen(
                viewModel = studentViewModel,
                onAddStudent = { navController.navigate("add_edit_student") }
            )
        }
        composable("add_edit_student") {
            val studentViewModel: com.example.sikshatrack.ui.viewmodels.StudentViewModel = viewModel(
                factory = Injector.provideStudentViewModelFactory(context)
            )
            AddEditStudentScreen(viewModel = studentViewModel)
        }
        composable("absentee_list") {
            val absenteeViewModel: com.example.sikshatrack.ui.viewmodels.AbsenteeViewModel = viewModel(
                factory = Injector.provideAbsenteeViewModelFactory(context)
            )
            AbsenteeListScreen(viewModel = absenteeViewModel)
        }
    }
}
