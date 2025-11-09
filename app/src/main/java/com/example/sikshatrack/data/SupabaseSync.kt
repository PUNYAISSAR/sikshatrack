
package com.example.sikshatrack.data

import com.example.sikshatrack.data.model.AttendanceRecord
import com.example.sikshatrack.data.model.Student
import io.supabase.kt.SupabaseClient
import io.supabase.kt.createSupabaseClient
import io.supabase.kt.gotrue.GoTrue
import io.supabase.kt.postgrest.Postgrest
import io.supabase.kt.storage.Storage

class SupabaseSync {

    // Replace with your actual Supabase URL and Key
    private val supabaseUrl = "YOUR_SUPABASE_URL"
    private val supabaseKey = "YOUR_SUPABASE_ANON_KEY"

    private val client: SupabaseClient = createSupabaseClient(supabaseUrl, supabaseKey)

    suspend fun syncStudents(students: List<Student>) {
        // This assumes your Supabase table has the same column names.
        // You might need to create a separate data class for Supabase.
        // The faceEmbedding ByteArray will likely need to be stored as a string (Base64).
        client.postgrest["students"].upsert(students.map { it.toSupabaseModel() })
    }

    suspend fun syncAttendance(records: List<AttendanceRecord>) {
        client.postgrest["attendance_records"].upsert(records)
    }
}

// Helper extension function to convert the local Student model to a model suitable for Supabase
private fun Student.toSupabaseModel(): Map<String, Any> {
    return mapOf(
        "id" to this.id,
        "name" to this.name,
        "roll_number" to this.rollNumber,
        "parent_phone_number" to this.parentPhoneNumber,
        "reference_photo_path" to this.referencePhotoPath,
        "face_embedding_b64" to android.util.Base64.encodeToString(this.faceEmbedding, android.util.Base64.NO_WRAP)
    )
}
