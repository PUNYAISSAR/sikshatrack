
package com.example.sikshatrack.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "students")
data class Student(
    @PrimaryKey(autoGenerate = true)
    val id: Int = 0,
    val name: String,
    val rollNumber: String,
    val parentPhoneNumber: String,
    val referencePhotoPath: String,
    val faceEmbedding: ByteArray // To store the numerical representation of the face
) {
    // Overriding equals and hashCode for ByteArray comparison, which is crucial for testing and data consistency.
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as Student

        if (id != other.id) return false
        if (name != other.name) return false
        if (rollNumber != other.rollNumber) return false
        if (parentPhoneNumber != other.parentPhoneNumber) return false
        if (referencePhotoPath != other.referencePhotoPath) return false
        if (!faceEmbedding.contentEquals(other.faceEmbedding)) return false

        return true
    }

    override fun hashCode(): Int {
        var result = id
        result = 31 * result + name.hashCode()
        result = 31 * result + rollNumber.hashCode()
        result = 31 * result + parentPhoneNumber.hashCode()
        result = 31 * result + referencePhotoPath.hashCode()
        result = 31 * result + faceEmbedding.contentHashCode()
        return result
    }
}
