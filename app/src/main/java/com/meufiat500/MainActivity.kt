package com.meufiat500

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.room.Room
import com.meufiat500.data.AppDatabase
import com.meufiat500.ui.MainScreen
import com.meufiat500.ui.theme.MeuFiat500Theme
import com.meufiat500.viewmodel.VehicleViewModel

class MainActivity : ComponentActivity() {
    private lateinit var db: AppDatabase

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        db = Room.databaseBuilder(
            applicationContext,
            AppDatabase::class.java,
            "fiat-500-db"
        )
            .fallbackToDestructiveMigration(dropAllTables = true)
            .build()

        val appCtx = applicationContext

        enableEdgeToEdge()
        setContent {
            val viewModel: VehicleViewModel = viewModel(
                factory = object : ViewModelProvider.Factory {
                    @Suppress("UNCHECKED_CAST")
                    override fun <T : ViewModel> create(modelClass: Class<T>): T {
                        return VehicleViewModel(db.vehicleDao(), appCtx) as T
                    }
                }
            )
            val vehicle by viewModel.vehicle.collectAsState()
            val vehicleInfo by viewModel.vehicleInfo.collectAsState()
            val entries by viewModel.logEntries.collectAsState()
            val darkTheme by viewModel.darkTheme.collectAsState()
            val doneReviews by viewModel.doneReviews.collectAsState()
            val resolvedOverdue by viewModel.resolvedOverdue.collectAsState()
            val odometerFallback by viewModel.odometerFallback.collectAsState()
            val currentOdo = vehicle?.currentKm ?: odometerFallback

            MeuFiat500Theme(darkTheme = darkTheme) {
                MainScreen(
                    vehicleInfo = vehicleInfo,
                    odo = currentOdo,
                    entries = entries,
                    doneReviews = doneReviews,
                    resolvedOverdue = resolvedOverdue,
                    darkTheme = darkTheme,
                    onToggleDarkTheme = { viewModel.toggleDarkTheme() },
                    onUpdateKm = { viewModel.updateKm(it) },
                    onSaveEntry = { viewModel.upsertEntry(it) },
                    onDeleteEntry = { viewModel.deleteEntry(it) },
                    onSaveVehicleInfo = { viewModel.saveVehicleInfo(it) },
                    onToggleReviewItem = { km, idx -> viewModel.toggleReviewItem(km, idx) },
                    onToggleReviewComplete = { review -> viewModel.toggleReviewComplete(review) },
                    onToggleResolvedOverdue = { idx -> viewModel.toggleResolvedOverdue(idx) }
                )
            }
        }
    }
}
