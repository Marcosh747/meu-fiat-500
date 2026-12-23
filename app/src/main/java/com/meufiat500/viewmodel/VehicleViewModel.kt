package com.meufiat500.viewmodel

import android.content.Context
import android.content.SharedPreferences
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.meufiat500.data.VehicleDao
import com.meufiat500.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class VehicleViewModel(
    private val vehicleDao: VehicleDao,
    context: Context? = null
) : ViewModel() {

    private val prefs: SharedPreferences? =
        context?.getSharedPreferences("fiat500_layout_prefs", Context.MODE_PRIVATE)

    val vehicle: StateFlow<VehicleProfile?> = vehicleDao.getVehicleProfile()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val logEntries: StateFlow<List<LogEntry>> = vehicleDao.getLogEntries()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _darkTheme = MutableStateFlow(prefs?.getBoolean(KEY_DARK, false) ?: false)
    val darkTheme: StateFlow<Boolean> = _darkTheme.asStateFlow()

    private val _vehicleInfo = MutableStateFlow(loadVehicleInfo())
    val vehicleInfo: StateFlow<VehicleDisplayInfo> = _vehicleInfo.asStateFlow()

    private val _doneReviews = MutableStateFlow(loadDoneReviews())
    val doneReviews: StateFlow<Map<Int, Set<Int>>> = _doneReviews.asStateFlow()

    private val _resolvedOverdue = MutableStateFlow(loadResolvedOverdue())
    val resolvedOverdue: StateFlow<Set<Int>> = _resolvedOverdue.asStateFlow()

    private val _odometerFallback = MutableStateFlow(prefs?.getInt(KEY_ODO, DEFAULT_ODO) ?: DEFAULT_ODO)
    val odometerFallback: StateFlow<Int> = _odometerFallback.asStateFlow()

    init {
        viewModelScope.launch {
            if (vehicle.value == null) {
                val savedOdo = prefs?.getInt(KEY_ODO, DEFAULT_ODO) ?: DEFAULT_ODO
                val defaultProfile = VehicleProfile(
                    id = "fiat-500-default",
                    name = "Cult 1.4 8V Flex Dualogic",
                    model = Fiat500Model.CULT_14_8V,
                    year = 2014,
                    color = "Vermelho Rosso Passione",
                    licensePlate = "FT-50013",
                    vin = "ZFA31200000050013",
                    transmission = TransmissionType.DUALOGIC_5,
                    currentKm = savedOdo,
                    annualAvgKm = 12000,
                    isSevereUsage = true
                )
                vehicleDao.insertVehicleProfile(defaultProfile)
            }
            if (vehicleDao.countLogEntries() == 0 && !(prefs?.getBoolean(KEY_SEEDED, false) ?: false)) {
                vehicleDao.insertLogEntries(FiatLayoutData.defaultEntries())
                prefs?.edit()?.putBoolean(KEY_SEEDED, true)?.apply()
            }
        }
    }

    fun toggleDarkTheme() {
        val next = !_darkTheme.value
        _darkTheme.value = next
        prefs?.edit()?.putBoolean(KEY_DARK, next)?.apply()
    }

    fun updateKm(newKm: Int) {
        val safeKm = newKm.coerceAtLeast(0)
        _odometerFallback.value = safeKm
        prefs?.edit()?.putInt(KEY_ODO, safeKm)?.apply()
        viewModelScope.launch {
            val current = vehicle.value
            if (current != null) {
                vehicleDao.insertVehicleProfile(current.copy(currentKm = safeKm))
            }
        }
    }

    fun saveVehicleInfo(info: VehicleDisplayInfo) {
        _vehicleInfo.value = info
        prefs?.edit()
            ?.putString(KEY_VEH_TITLE, info.title)
            ?.putString(KEY_VEH_YEAR, info.year)
            ?.putString(KEY_VEH_COLOR, info.color)
            ?.putString(KEY_VEH_PLATE, info.plate)
            ?.putString(KEY_VEH_PHOTO, info.photoUrl)
            ?.putString(KEY_VEH_TECH, info.tech)
            ?.apply()
        viewModelScope.launch {
            val current = vehicle.value
            if (current != null) {
                vehicleDao.insertVehicleProfile(
                    current.copy(
                        name = info.title,
                        color = info.color,
                        licensePlate = info.plate,
                        imagePath = info.photoUrl.ifBlank { null }
                    )
                )
            }
        }
    }

    fun upsertEntry(entry: LogEntry) {
        viewModelScope.launch {
            vehicleDao.upsertLogEntry(entry)
            val entryOdo = entry.odo
            if (entryOdo != null) {
                val currentOdo = vehicle.value?.currentKm ?: _odometerFallback.value
                if (entryOdo > currentOdo) {
                    updateKm(entryOdo)
                }
            }
        }
    }

    fun deleteEntry(id: String) {
        viewModelScope.launch {
            vehicleDao.deleteLogEntry(id)
        }
    }

    fun toggleReviewItem(reviewKm: Int, itemIndex: Int) {
        val currentMap = _doneReviews.value.toMutableMap()
        val currentSet = (currentMap[reviewKm] ?: emptySet()).toMutableSet()
        if (!currentSet.add(itemIndex)) {
            currentSet.remove(itemIndex)
        }
        currentMap[reviewKm] = currentSet
        _doneReviews.value = currentMap
        saveDoneReviews(currentMap)
    }

    fun toggleReviewComplete(review: ReviewSchedule) {
        val currentMap = _doneReviews.value.toMutableMap()
        val isComplete = (currentMap[review.km]?.size ?: 0) == review.items.size
        currentMap[review.km] = if (isComplete) emptySet() else review.items.indices.toSet()
        _doneReviews.value = currentMap
        saveDoneReviews(currentMap)
    }

    fun toggleResolvedOverdue(index: Int) {
        val next = _resolvedOverdue.value.toMutableSet()
        if (!next.add(index)) {
            next.remove(index)
        }
        _resolvedOverdue.value = next
        prefs?.edit()?.putStringSet(KEY_RESOLVED, next.map { it.toString() }.toSet())?.apply()
    }

    private fun loadVehicleInfo(): VehicleDisplayInfo {
        val p = prefs ?: return VehicleDisplayInfo()
        return VehicleDisplayInfo(
            title = p.getString(KEY_VEH_TITLE, null) ?: "Cult 1.4 8V Flex Dualogic",
            year = p.getString(KEY_VEH_YEAR, null) ?: "2013/2014",
            color = p.getString(KEY_VEH_COLOR, null) ?: "Vermelho Rosso Passione",
            plate = p.getString(KEY_VEH_PLATE, null) ?: "FT-50013",
            photoUrl = p.getString(KEY_VEH_PHOTO, null) ?: "",
            tech = p.getString(KEY_VEH_TECH, null) ?: "Motor 1.4 8V Flex • Câmbio Dualogic"
        )
    }

    private fun loadDoneReviews(): Map<Int, Set<Int>> {
        val p = prefs ?: return FiatLayoutData.defaultDoneReviews
        val raw = p.getString(KEY_DONE_REVIEWS, null) ?: return FiatLayoutData.defaultDoneReviews
        if (raw.isBlank()) return emptyMap()
        val map = mutableMapOf<Int, Set<Int>>()
        raw.split(";").forEach { chunk ->
            val parts = chunk.split(":")
            if (parts.size == 2) {
                val km = parts[0].toIntOrNull() ?: return@forEach
                val items = parts[1].split(",").mapNotNull { it.toIntOrNull() }.toSet()
                map[km] = items
            }
        }
        return map
    }

    private fun saveDoneReviews(map: Map<Int, Set<Int>>) {
        val serialized = map.entries.joinToString(";") { (km, items) ->
            "$km:${items.sorted().joinToString(",")}"
        }
        prefs?.edit()?.putString(KEY_DONE_REVIEWS, serialized)?.apply()
    }

    private fun loadResolvedOverdue(): Set<Int> {
        val p = prefs ?: return emptySet()
        return p.getStringSet(KEY_RESOLVED, emptySet())
            ?.mapNotNull { it.toIntOrNull() }
            ?.toSet()
            ?: emptySet()
    }

    companion object {
        private const val DEFAULT_ODO = 54230
        private const val KEY_DARK = "dark_theme"
        private const val KEY_ODO = "odometer_km"
        private const val KEY_SEEDED = "entries_seeded"
        private const val KEY_DONE_REVIEWS = "done_reviews"
        private const val KEY_RESOLVED = "resolved_overdue"
        private const val KEY_VEH_TITLE = "veh_title"
        private const val KEY_VEH_YEAR = "veh_year"
        private const val KEY_VEH_COLOR = "veh_color"
        private const val KEY_VEH_PLATE = "veh_plate"
        private const val KEY_VEH_PHOTO = "veh_photo"
        private const val KEY_VEH_TECH = "veh_tech"
    }
}
