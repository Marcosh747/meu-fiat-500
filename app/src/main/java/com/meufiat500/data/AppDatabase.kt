package com.meufiat500.data

import androidx.room.*
import com.meufiat500.model.*

@Database(
    entities = [
        VehicleProfile::class,
        MaintenanceRecord::class,
        FuelLog::class,
        VehicleDocument::class,
        LogEntry::class
    ],
    version = 2,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class AppDatabase : RoomDatabase() {
    abstract fun vehicleDao(): VehicleDao
}

class Converters {
    @TypeConverter
    fun fromFiat500Model(value: Fiat500Model) = value.name

    @TypeConverter
    fun toFiat500Model(value: String) = Fiat500Model.valueOf(value)

    @TypeConverter
    fun fromTransmissionType(value: TransmissionType) = value.name

    @TypeConverter
    fun toTransmissionType(value: String) = TransmissionType.valueOf(value)

    @TypeConverter
    fun fromMaintenanceCategory(value: MaintenanceCategory) = value.name

    @TypeConverter
    fun toMaintenanceCategory(value: String) = MaintenanceCategory.valueOf(value)
}
