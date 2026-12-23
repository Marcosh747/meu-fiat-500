package com.meufiat500.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.FiatTheme
import com.meufiat500.ui.theme.MeuFiat500Theme
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.max

@Composable
fun MainScreen(
    vehicleInfo: VehicleDisplayInfo,
    odo: Int,
    entries: List<LogEntry>,
    doneReviews: Map<Int, Set<Int>>,
    resolvedOverdue: Set<Int>,
    darkTheme: Boolean,
    onToggleDarkTheme: () -> Unit,
    onUpdateKm: (Int) -> Unit,
    onSaveEntry: (LogEntry) -> Unit,
    onDeleteEntry: (String) -> Unit,
    onSaveVehicleInfo: (VehicleDisplayInfo) -> Unit,
    onToggleReviewItem: (reviewKm: Int, itemIndex: Int) -> Unit,
    onToggleReviewComplete: (ReviewSchedule) -> Unit,
    onToggleResolvedOverdue: (Int) -> Unit
) {
    val c = FiatTheme.colors
    var page by remember { mutableStateOf(AppPage.INICIO) }
    var manualTab by remember { mutableStateOf(FiatLayoutData.manualTabs.first()) }
    var modal by remember { mutableStateOf<FiatModalState?>(null) }
    var notice by remember { mutableStateOf<String?>(null) }

    val scrollState = rememberScrollState()
    val scope = rememberCoroutineScope()

    LaunchedEffect(notice) {
        if (notice != null) {
            delay(3200L)
            notice = null
        }
    }

    val overdueCount = remember(odo, resolvedOverdue) {
        FiatLayoutData.overdueItems.count { odo >= it.dueKm && !resolvedOverdue.contains(it.index) }
    }
    val health = max(0, 100 - overdueCount * 6)
    val nextReview = remember(doneReviews) {
        FiatLayoutData.reviews.firstOrNull { (doneReviews[it.km]?.size ?: 0) < it.items.size }
    }

    fun navigateTo(destination: AppPage) {
        page = destination
        modal = null
        scope.launch { scrollState.scrollTo(0) }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(c.bg)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            FiatHeader(
                overdueCount = overdueCount,
                onAlertsClick = { modal = FiatModalState.Alerts },
                onSettingsClick = { modal = FiatModalState.Settings }
            )

            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(scrollState)
                        .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 104.dp)
                ) {
                    when (page) {
                        AppPage.INICIO -> DashboardScreen(
                            vehicle = vehicleInfo,
                            odo = odo,
                            health = health,
                            nextReview = nextReview,
                            entries = entries,
                            onOpenOdoModal = { modal = FiatModalState.Odo },
                            onOpenPlan = { navigateTo(AppPage.PLANO) },
                            onOpenManualTires = {
                                manualTab = "Pneus"
                                navigateTo(AppPage.MANUAL)
                            },
                            onRegisterService = {
                                modal = FiatModalState.Entry(
                                    LogEntry(
                                        id = "",
                                        kind = EntryKind.SERVICO.label,
                                        name = "",
                                        cost = 0.0,
                                        date = FormatPtBr.dateOffsetIso(0),
                                        odo = odo
                                    )
                                )
                            }
                        )

                        AppPage.PLANO -> MaintenancePlanScreen(
                            odo = odo,
                            doneReviews = doneReviews,
                            resolvedOverdue = resolvedOverdue,
                            overdueCount = overdueCount,
                            nextReview = nextReview,
                            onOpenOdoModal = { modal = FiatModalState.Odo },
                            onOpenAlertsModal = { modal = FiatModalState.Alerts },
                            onToggleReviewItem = onToggleReviewItem,
                            onToggleReviewComplete = onToggleReviewComplete,
                            onToggleResolvedOverdue = onToggleResolvedOverdue
                        )

                        AppPage.CUSTOS -> FinancialScreen(
                            odo = odo,
                            entries = entries,
                            onEditEntry = { entry -> modal = FiatModalState.Entry(entry) }
                        )

                        AppPage.MANUAL -> ManualScreen(
                            selectedTab = manualTab,
                            onSelectTab = { manualTab = it },
                            onOpenPartsCatalog = { navigateTo(AppPage.PECAS) }
                        )

                        AppPage.PECAS -> PartsCatalogScreen(
                            onBackToManual = { navigateTo(AppPage.MANUAL) }
                        )
                    }
                }

                notice?.let { msg ->
                    FiatToastBanner(
                        message = msg,
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .navigationBarsPadding()
                            .padding(start = 16.dp, end = 16.dp, bottom = 92.dp)
                    )
                }

                FiatBottomNav(
                    activePage = page,
                    onNavigate = ::navigateTo,
                    onAddClick = { modal = FiatModalState.New },
                    modifier = Modifier.align(Alignment.BottomCenter)
                )
            }
        }
    }

    FiatModalSheetHost(
        modal = modal,
        darkTheme = darkTheme,
        odo = odo,
        overdueCount = overdueCount,
        vehicle = vehicleInfo,
        entries = entries,
        onDismiss = { modal = null },
        onSwitchModal = { modal = it },
        onToggleDarkTheme = onToggleDarkTheme,
        onSaveOdo = { newKm ->
            onUpdateKm(newKm)
            modal = null
            notice = "Hodômetro e indicadores atualizados."
        },
        onSaveEntry = { entry ->
            onSaveEntry(entry)
            modal = null
            notice = "Registro salvo com sucesso."
        },
        onDeleteEntry = { id ->
            onDeleteEntry(id)
            modal = null
            notice = "Registro excluído."
        },
        onSaveVehicle = { info ->
            onSaveVehicleInfo(info)
            modal = null
            notice = "Dados do veículo atualizados."
        },
        onOpenPlan = { navigateTo(AppPage.PLANO) },
        onOpenParts = { navigateTo(AppPage.PECAS) }
    )
}

@Preview(name = "Dashboard Light", showSystemUi = true)
@Composable
private fun MainScreenLightPreview() {
    MeuFiat500Theme(darkTheme = false) {
        MainScreen(
            vehicleInfo = VehicleDisplayInfo(),
            odo = 54230,
            entries = FiatLayoutData.defaultEntries(),
            doneReviews = FiatLayoutData.defaultDoneReviews,
            resolvedOverdue = emptySet(),
            darkTheme = false,
            onToggleDarkTheme = {},
            onUpdateKm = {},
            onSaveEntry = {},
            onDeleteEntry = {},
            onSaveVehicleInfo = {},
            onToggleReviewItem = { _, _ -> },
            onToggleReviewComplete = {},
            onToggleResolvedOverdue = {}
        )
    }
}

@Preview(name = "Dashboard Dark", showSystemUi = true)
@Composable
private fun MainScreenDarkPreview() {
    MeuFiat500Theme(darkTheme = true) {
        MainScreen(
            vehicleInfo = VehicleDisplayInfo(),
            odo = 54230,
            entries = FiatLayoutData.defaultEntries(),
            doneReviews = FiatLayoutData.defaultDoneReviews,
            resolvedOverdue = emptySet(),
            darkTheme = true,
            onToggleDarkTheme = {},
            onUpdateKm = {},
            onSaveEntry = {},
            onDeleteEntry = {},
            onSaveVehicleInfo = {},
            onToggleReviewItem = { _, _ -> },
            onToggleReviewComplete = {},
            onToggleResolvedOverdue = {}
        )
    }
}
