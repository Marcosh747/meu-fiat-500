package com.meufiat500.model

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.UUID

enum class Fiat500Model(val label: String) {
    CULT_14_8V("Cult 1.4 8V Flex"),
    SPORT_AIR_14_16V("Sport Air 1.4 16V Gasolina"),
    LOUNGE_AIR_14_16V("Lounge Air 1.4 16V Gasolina"),
    GUCCI_AIR_14_16V("Gucci Air 1.4 16V"),
    ABARTH_14_TURBO("Abarth 1.4 Turbo")
}

enum class TransmissionType(val label: String) {
    MANUAL_5("Manual 5 Marchas"),
    MANUAL_6("Manual 6 Marchas"),
    AUTO_6("Automático 6 Marchas"),
    DUALOGIC_5("Dualogic 5 Marchas")
}

@Entity(tableName = "vehicle_profile")
data class VehicleProfile(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val model: Fiat500Model,
    val year: Int,
    val color: String,
    val licensePlate: String,
    val vin: String,
    val transmission: TransmissionType,
    val currentKm: Int,
    val annualAvgKm: Int,
    val isSevereUsage: Boolean,
    val coldStartFuelDate: String? = null,
    val lastTireRotationKm: Int? = null,
    val lastAlignmentKm: Int? = null,
    val imagePath: String? = null
)

enum class MaintenanceCategory(val label: String) {
    LUBRICATION("Lubrificação & Óleo"),
    FILTERS("Filtros"),
    BRAKES("Freios"),
    ENGINE_IGNITION("Motor & Ignição"),
    TRANSMISSION("Transmissão"),
    COOLING("Arrefecimento"),
    SUSPENSION_STEERING("Suspensão & Direção"),
    TIRES_WHEELS("Pneus & Rodas"),
    ELECTRICAL_BATTERY("Elétrica & Bateria"),
    AC("Ar-condicionado"),
    LIGHTING("Iluminação"),
    AESTHETICS("Estética & Limpeza"),
    DOCS_TAXES("Documentos & Taxas")
}

@Entity(tableName = "maintenance_record")
data class MaintenanceRecord(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val planItemId: String? = null,
    val title: String,
    val category: MaintenanceCategory,
    val date: String, // YYYY-MM-DD
    val km: Int,
    val workshopName: String,
    val mechanicName: String? = null,
    val partsCost: Double,
    val laborCost: Double,
    val totalCost: Double,
    val warrantyMonths: Int? = null,
    val warrantyExpirationDate: String? = null,
    val notes: String? = null,
    val hasInvoice: Boolean = false
)

@Entity(tableName = "fuel_log")
data class FuelLog(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val date: String,
    val km: Int,
    val fuelType: String,
    val liters: Double,
    val pricePerLiter: Double,
    val totalCost: Double,
    val isFullTank: Boolean,
    val stationName: String? = null,
    val calculatedKmL: Double? = null
)

@Entity(tableName = "vehicle_document")
data class VehicleDocument(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val title: String,
    val category: String,
    val dueDate: String,
    val amount: Double,
    val status: String,
    val notes: String? = null
)

data class FuseInfo(
    val code: String,
    val amperage: Int,
    val location: String,
    val circuit: String
)

data class WarningLightInfo(
    val id: String,
    val symbol: String,
    val name: String,
    val color: String,
    val description: String,
    val actionRequired: String
)
