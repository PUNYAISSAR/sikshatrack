
package com.example.sikshatrack.ui.screens

import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import androidx.camera.core.ImageCapture
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.example.sikshatrack.data.model.Student
import com.example.sikshatrack.ui.composables.CameraPreview
import com.example.sikshatrack.ui.composables.takePhoto
import com.example.sikshatrack.ui.theme.SecondaryGreen
import com.example.sikshatrack.ui.utils.HandleCameraPermission
import com.example.sikshatrack.ui.viewmodels.AttendanceViewModel
import com.example.sikshatrack.ui.viewmodels.RecognitionState
import kotlinx.coroutines.delay

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AttendanceScreen(
    viewModel: AttendanceViewModel,
    onNavigateToStudentList: () -> Unit,
    onNavigateToAbsenteeList: () -> Unit
) {
    var rollNumber by remember { mutableStateOf("") }
    var student by remember { mutableStateOf<Student?>(null) }
    var showCamera by remember { mutableStateOf(false) }
    var hasCameraPermission by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val imageCapture = remember { ImageCapture.Builder().build() }
    val recognitionState by viewModel.recognitionState.collectAsState()

    Box(modifier = Modifier.fillMaxSize()) {
        if (showCamera && student != null) {
            HandleCameraPermission(
                onPermissionGranted = { hasCameraPermission = true },
                onPermissionDenied = {
                    hasCameraPermission = false
                    showCamera = false
                }
            )
            if (hasCameraPermission) {
                CameraPreview(
                    modifier = Modifier.fillMaxSize(),
                    imageCapture = imageCapture,
                    onImageCaptured = { /* Not used here */ }
                )
                Button(
                    onClick = {
                        takePhoto(
                            context = context,
                            imageCapture = imageCapture,
                            onImageCaptured = { uri ->
                                val bitmap = if (Build.VERSION.SDK_INT < 28) {
                                    MediaStore.Images.Media.getBitmap(context.contentResolver, uri)
                                } else {
                                    val source = ImageDecoder.createSource(context.contentResolver, uri)
                                    ImageDecoder.decodeBitmap(source)
                                }
                                viewModel.recognizeFace(bitmap, student!!)
                                showCamera = false
                            },
                            onError = { viewModel.resetRecognitionState() }
                        )
                    },
                    modifier = Modifier.align(Alignment.BottomCenter).padding(16.dp)
                ) {
                    Text("Recognize Face")
                }
            }
        } else {
            Scaffold(
                topBar = {
                    TopAppBar(title = { Text("SikshaTrack") })
                }
            ) { paddingValues ->
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(paddingValues)
                        .padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text("Enter Roll Number", style = MaterialTheme.typography.titleLarge)
                    Spacer(modifier = Modifier.height(16.dp))
                    OutlinedTextField(
                        value = rollNumber,
                        onValueChange = { rollNumber = it },
                        label = { Text("Roll Number") }
                    )
                    Spacer(modifier = Modifier.height(32.dp))
                    Button(onClick = {
                        viewModel.onCaptureAttendanceClicked(rollNumber) { foundStudent ->
                            if (foundStudent != null) {
                                student = foundStudent
                                showCamera = true
                            } else {
                                viewModel.resetRecognitionState() // Trigger failure state
                            }
                        }
                    }) {
                        Text("Capture Attendance")
                    }
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        OutlinedButton(onClick = onNavigateToStudentList) {
                            Text("Manage Students")
                        }
                        OutlinedButton(onClick = onNavigateToAbsenteeList) {
                            Text("View Absentees")
                        }
                    }
                }
            }
        }

        AnimatedVisibility(
            visible = recognitionState != RecognitionState.Idle,
            enter = fadeIn(),
            exit = fadeOut()
        ) {
            val (icon, message, color) = when (recognitionState) {
                RecognitionState.Success -> Triple(Icons.Default.CheckCircle, "Attendance Marked!", SecondaryGreen)
                RecognitionState.Failure -> Triple(Icons.Default.Close, "Recognition Failed", Color.Red)
                else -> Triple(null, "", Color.Transparent)
            }

            if (recognitionState == RecognitionState.Success) {
                LaunchedEffect(Unit) {
                    delay(2000)
                    viewModel.resetRecognitionState()
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background.copy(alpha = 0.9f))
                    .padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                if (icon != null) {
                    Icon(
                        imageVector = icon,
                        contentDescription = message,
                        tint = color,
                        modifier = Modifier.size(128.dp)
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(message, style = MaterialTheme.typography.headlineMedium, color = color)
                    if (recognitionState == RecognitionState.Failure) {
                        Spacer(modifier = Modifier.height(32.dp))
                        Button(onClick = { viewModel.resetRecognitionState() }) {
                            Text("Try Again")
                        }
                    }
                }
            }
        }
    }
}
