package com.meufiat500.data

import androidx.room.*
import com.meufiat500.model.*
import kotlinx.coroutines.flow.Flow

@Dao
interface VehicleDao {
    @Query("SELECT * FROM vehicle_profile LIMIT 1")
    fun getVehicleProfile(): Flow<VehicleProfile?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVehicleProfile(profile: VehicleProfile)

    @Query("SELECT * FROM maintenance_record ORDER BY date DESC, km DESC")
    fun getMaintenanceRecords(): Flow<List<MaintenanceRecord>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMaintenanceRecord(record: MaintenanceRecord)

    @Query("SELECT * FROM fuel_log ORDER BY date DESC, km DESC")
    fun getFuelLogs(): Flow<List<FuelLog>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertFuelLog(log: FuelLog)

    @Query("SELECT * FROM vehicle_document ORDER BY dueDate ASC")
    fun getDocuments(): Flow<List<VehicleDocument>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDocument(document: VehicleDocument)

    @Query("SELECT * FROM log_entry ORDER BY date DESC, id DESC")
    fun getLogEntries(): Flow<List<LogEntry>>

    @Query("SELECT COUNT(*) FROM log_entry")
    suspend fun countLogEntries(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertLogEntry(entry: LogEntry)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLogEntries(entries: List<LogEntry>)

    @Query("DELETE FROM log_entry WHERE id = :id")
    suspend fun deleteLogEntry(id: String)
}
