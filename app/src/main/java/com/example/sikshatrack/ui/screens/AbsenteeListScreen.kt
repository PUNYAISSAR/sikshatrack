
package com.example.sikshatrack.ui.screens

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.sikshatrack.ui.viewmodels.AbsenteeViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AbsenteeListScreen(viewModel: AbsenteeViewModel) {
    val absentees by viewModel.absentees.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.loadAbsentees()
    }

    Scaffold(
        topBar = {
            TopAppBar(title = { Text("Today's Absentees") })
        }
    ) { paddingValues ->
        if (absentees.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxSize().padding(paddingValues),
                contentAlignment = Alignment.Center
            ) {
                Text("No absentees today.")
            }
        } else {
            LazyColumn(modifier = Modifier.padding(paddingValues)) {
                items(absentees) { student ->
                    Text("${student.name} - ${student.parentPhoneNumber}", modifier = Modifier.padding(16.dp))
                }
            }
        }
    }
}
