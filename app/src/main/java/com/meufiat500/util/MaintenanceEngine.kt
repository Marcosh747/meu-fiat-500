package com.meufiat500.util

import com.meufiat500.model.*
import com.meufiat500.data.OFFICIAL_MAINTENANCE_PLAN
import com.meufiat500.data.MaintenancePlanItem
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.roundToInt

enum class StatusLevel {
    EM_DIA, PROXIMO, ATENCAO, VENCIDA
}

data class UsageMetrics(
    val dailyAvgKm: Double,
    val monthlyAvgKm: Double,
    val dataConfidence: String,
    val sampleCount: Int
)

data class CalculatedPlanItemStatus(
    val item: MaintenancePlanItem,
    val lastRecord: MaintenanceRecord?,
    val lastKm: Int,
    val lastDate: String,
    val intervalKm: Int,
    val intervalMonths: Int,
    val nextKm: Int,
    val kmRemaining: Int,
    val estimatedDaysByKm: Int,
    val targetDateByTime: String,
    val targetDateByKm: String,
    val effectiveDueDate: String,
    val daysRemaining: Int,
    val status: StatusLevel,
    val symbol: String,
    val statusLabel: String
)

object MaintenanceEngine {
    private val dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd")

    fun calculateUsageMetrics(
        vehicle: VehicleProfile,
        history: List<MaintenanceRecord>,
        fuelLogs: List<FuelLog>
    ): UsageMetrics {
        val events = mutableListOf<Pair<LocalDate, Int>>()

        history.forEach { if (it.km > 0) events.add(LocalDate.parse(it.date, dateFormatter) to it.km) }
        fuelLogs.forEach { if (it.km > 0) events.add(LocalDate.parse(it.date, dateFormatter) to it.km) }

        events.sortBy { it.first }

        if (events.size >= 2) {
            val oldest = events.first()
            val newest = events.last()

            val diffDays = max(1L, ChronoUnit.DAYS.between(oldest.first, newest.first))
            val diffKm = newest.second - oldest.second

            if (diffDays >= 7 && diffKm > 0) {
                val dailyAvgKm = diffKm.toDouble() / diffDays
                val monthlyAvgKm = dailyAvgKm * 30.4375

                return UsageMetrics(
                    dailyAvgKm = max(5.0, dailyAvgKm),
                    monthlyAvgKm = max(150.0, monthlyAvgKm),
                    dataConfidence = if (diffDays > 30) "Alta" else "Média",
                    sampleCount = events.size
                )
            }
        }

        val annualKm = if (vehicle.annualAvgKm > 0) vehicle.annualAvgKm else 15000
        val monthlyAvgKm = annualKm.toDouble() / 12
        val dailyAvgKm = monthlyAvgKm / 30.4375

        return UsageMetrics(
            dailyAvgKm = dailyAvgKm,
            monthlyAvgKm = monthlyAvgKm,
            dataConfidence = "Estimada",
            sampleCount = events.size
        )
    }

    fun calculateItemStatus(
        item: MaintenancePlanItem,
        vehicle: VehicleProfile,
        history: List<MaintenanceRecord>,
        usage: UsageMetrics
    ): CalculatedPlanItemStatus {
        val today = LocalDate.now()

        val lastRecord = history.find { h ->
            h.planItemId == item.id || h.title.contains(item.title.take(10), ignoreCase = true)
        }

        val lastKm = lastRecord?.km ?: 0
        val lastDateStr = lastRecord?.date ?: "${vehicle.year}-01-01"
        val lastDate = LocalDate.parse(lastDateStr, dateFormatter)

        val intervalKm = if (vehicle.isSevereUsage && item.severeIntervalKm != null) item.severeIntervalKm else item.intervalKm
        val intervalMonths = item.intervalMonths

        val nextKm = if (lastKm > 0) lastKm + intervalKm else intervalKm
        val kmRemaining = nextKm - vehicle.currentKm

        val targetDateByTime = lastDate.plusMonths(intervalMonths.toLong())

        val daysToNextKm = if (usage.dailyAvgKm > 0) (kmRemaining / usage.dailyAvgKm).toLong() else 365L
        val targetDateByKm = today.plusDays(daysToNextKm)

        val effectiveDueDate = if (targetDateByTime.isBefore(targetDateByKm)) targetDateByTime else targetDateByKm
        val daysRemaining = ChronoUnit.DAYS.between(today, effectiveDueDate).toInt()

        var status = StatusLevel.EM_DIA
        var symbol = "🟢"
        var statusLabel = "Em dia"

        if (kmRemaining <= 0 || daysRemaining <= 0) {
            status = StatusLevel.VENCIDA
            symbol = "🔴"
            statusLabel = "Vencida"
        } else if (kmRemaining <= 500 || daysRemaining <= 10) {
            status = StatusLevel.ATENCAO
            symbol = "🟠"
            statusLabel = "Atenção urgente"
        } else if (kmRemaining <= 1500 || daysRemaining <= 30) {
            status = StatusLevel.PROXIMO
            symbol = "🟡"
            statusLabel = "Próxima"
        }

        return CalculatedPlanItemStatus(
            item = item,
            lastRecord = lastRecord,
            lastKm = lastKm,
            lastDate = lastDateStr,
            intervalKm = intervalKm,
            intervalMonths = intervalMonths,
            nextKm = nextKm,
            kmRemaining = kmRemaining,
            estimatedDaysByKm = daysToNextKm.toInt(),
            targetDateByTime = targetDateByTime.format(dateFormatter),
            targetDateByKm = targetDateByKm.format(dateFormatter),
            effectiveDueDate = effectiveDueDate.format(dateFormatter),
            daysRemaining = daysRemaining,
            status = status,
            symbol = symbol,
            statusLabel = statusLabel
        )
    }
}
