package com.meufiat500.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.*
import java.util.UUID

sealed interface FiatModalState {
    data object Odo : FiatModalState
    data object New : FiatModalState
    data class Entry(val draft: LogEntry) : FiatModalState
    data object Alerts : FiatModalState
    data object Settings : FiatModalState
    data object Cloud : FiatModalState
    data object Vehicle : FiatModalState
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FiatModalSheetHost(
    modal: FiatModalState?,
    darkTheme: Boolean,
    odo: Int,
    overdueCount: Int,
    vehicle: VehicleDisplayInfo,
    entries: List<LogEntry>,
    onDismiss: () -> Unit,
    onSwitchModal: (FiatModalState) -> Unit,
    onToggleDarkTheme: () -> Unit,
    onSaveOdo: (Int) -> Unit,
    onSaveEntry: (LogEntry) -> Unit,
    onDeleteEntry: (String) -> Unit,
    onSaveVehicle: (VehicleDisplayInfo) -> Unit,
    onOpenPlan: () -> Unit,
    onOpenParts: () -> Unit
) {
    if (modal == null) return
    val c = FiatTheme.colors
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
        containerColor = c.card,
        contentColor = c.ink,
        scrimColor = FiatModalBackdrop,
        dragHandle = null
    ) {
        val title = when (modal) {
            is FiatModalState.Odo -> "Atualizar Odômetro"
            is FiatModalState.New -> "Novo cadastro"
            is FiatModalState.Entry -> if (modal.draft.id.isNotBlank()) "Editar registro" else "Cadastrar ${modal.draft.kind}"
            is FiatModalState.Alerts -> "Lembretes e alertas"
            is FiatModalState.Settings -> "Configurações"
            is FiatModalState.Cloud -> "Armazenamento local"
            is FiatModalState.Vehicle -> "Meu Fiat 500"
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .border(
                    width = 1.dp,
                    color = c.line,
                    shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)
                )
                .verticalScroll(rememberScrollState())
                .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 24.dp)
                .navigationBarsPadding()
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = title,
                    color = c.ink,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.5).sp,
                    modifier = Modifier.weight(1f)
                )
                FiatIconButton(
                    icon = Icons.Filled.Close,
                    contentDescription = "Fechar",
                    onClick = onDismiss,
                    size = 44.dp,
                    iconSize = 20.dp,
                    bordered = true
                )
            }

            if (modal is FiatModalState.Cloud || modal is FiatModalState.Vehicle) {
                Box(
                    modifier = Modifier
                        .heightIn(min = 44.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .clickable { onSwitchModal(FiatModalState.Settings) }
                        .padding(end = 8.dp),
                    contentAlignment = Alignment.CenterStart
                ) {
                    Text(
                        text = "‹ Voltar às configurações",
                        color = c.blue,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            when (modal) {
                is FiatModalState.Settings -> SettingsSheetContent(
                    darkTheme = darkTheme,
                    onToggleDarkTheme = onToggleDarkTheme,
                    onVehicleClick = { onSwitchModal(FiatModalState.Vehicle) },
                    onPartsClick = onOpenParts,
                    onPlanClick = onOpenPlan,
                    onCloudClick = { onSwitchModal(FiatModalState.Cloud) }
                )

                is FiatModalState.Odo -> OdoSheetContent(
                    currentOdo = odo,
                    onSave = onSaveOdo
                )

                is FiatModalState.New -> NewEntrySheetContent(
                    onPickKind = { kind ->
                        onSwitchModal(
                            FiatModalState.Entry(
                                LogEntry(
                                    id = "",
                                    kind = kind.label,
                                    name = "",
                                    cost = 0.0,
                                    date = FormatPtBr.dateOffsetIso(0),
                                    odo = odo
                                )
                            )
                        )
                    }
                )

                is FiatModalState.Entry -> EntrySheetContent(
                    draft = modal.draft,
                    onSave = onSaveEntry,
                    onDelete = onDeleteEntry
                )

                is FiatModalState.Alerts -> AlertsSheetContent(
                    overdueCount = overdueCount,
                    entries = entries,
                    onEditReminder = { onSwitchModal(FiatModalState.Entry(it)) },
                    onOpenPlan = onOpenPlan
                )

                is FiatModalState.Cloud -> Text(
                    text = "Os registros, odômetro, revisões marcadas, dados do veículo e tema são salvos localmente no dispositivo usando Room Database e SharedPreferences.",
                    color = c.muted,
                    fontSize = 14.sp,
                    lineHeight = 21.sp
                )

                is FiatModalState.Vehicle -> VehicleSheetContent(
                    vehicle = vehicle,
                    onSave = onSaveVehicle
                )
            }
        }
    }
}

@Composable
private fun SettingsSheetContent(
    darkTheme: Boolean,
    onToggleDarkTheme: () -> Unit,
    onVehicleClick: () -> Unit,
    onPartsClick: () -> Unit,
    onPlanClick: () -> Unit,
    onCloudClick: () -> Unit
) {
    val c = FiatTheme.colors
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        // Dark theme switch tile
        FiatTile(
            onClick = onToggleDarkTheme,
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 32.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Icon(
                    imageVector = if (darkTheme) Icons.Outlined.LightMode else Icons.Outlined.DarkMode,
                    contentDescription = null,
                    tint = c.ink,
                    modifier = Modifier.size(20.dp)
                )
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Tema escuro",
                        color = c.ink,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = if (darkTheme) "Ativado" else "Desativado",
                        color = c.muted,
                        fontSize = 13.sp
                    )
                }
                Box(
                    modifier = Modifier
                        .width(44.dp)
                        .height(24.dp)
                        .background(
                            color = if (darkTheme) FiatToggleOnBg else c.track,
                            shape = CircleShape
                        )
                        .border(1.dp, c.muted, CircleShape)
                        .padding(horizontal = 3.dp),
                    contentAlignment = if (darkTheme) Alignment.CenterEnd else Alignment.CenterStart
                ) {
                    Box(
                        modifier = Modifier
                            .size(16.dp)
                            .background(if (darkTheme) Color.White else c.muted, CircleShape)
                    )
                }
            }
        }

        SettingsLinkTile(
            icon = Icons.Outlined.DirectionsCar,
            label = "Dados do veículo",
            detail = "Modelo, placa, foto e dados técnicos",
            onClick = onVehicleClick
        )
        SettingsLinkTile(
            icon = Icons.Outlined.Inventory2,
            label = "Catálogo de peças",
            detail = "Peças, equivalências e códigos OEM",
            onClick = onPartsClick
        )
        SettingsLinkTile(
            icon = Icons.Outlined.DateRange,
            label = "Calendário de revisões",
            detail = "Abrir o plano de manutenção",
            onClick = onPlanClick
        )
        SettingsLinkTile(
            icon = Icons.Outlined.Cloud,
            label = "Armazenamento local",
            detail = "Ver onde os registros são mantidos",
            onClick = onCloudClick
        )
    }
}

@Composable
private fun SettingsLinkTile(
    icon: ImageVector,
    label: String,
    detail: String,
    onClick: () -> Unit
) {
    val c = FiatTheme.colors
    FiatTile(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 32.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = c.ink,
                modifier = Modifier.size(20.dp)
            )
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = label,
                    color = c.ink,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = detail,
                    color = c.muted,
                    fontSize = 13.sp
                )
            }
            Icon(
                imageVector = Icons.Filled.ChevronRight,
                contentDescription = null,
                tint = c.muted,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

@Composable
private fun OdoSheetContent(
    currentOdo: Int,
    onSave: (Int) -> Unit
) {
    val c = FiatTheme.colors
    var kmInput by remember(currentOdo) { mutableStateOf(currentOdo.toString()) }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        FiatLabeledField(
            label = "Quilometragem atual (km)",
            value = kmInput,
            onValueChange = { kmInput = it.filter { ch -> ch.isDigit() } },
            keyboardType = KeyboardType.Number
        )
        Text(
            text = "Os prazos de revisão, os alertas e o custo por km são recalculados automaticamente.",
            color = c.muted,
            fontSize = 14.sp,
            lineHeight = 20.sp
        )
        FiatPrimaryButton(
            text = "Salvar hodômetro",
            onClick = {
                val parsed = kmInput.toIntOrNull()
                if (parsed != null && parsed >= 0) {
                    onSave(parsed)
                }
            },
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun NewEntrySheetContent(
    onPickKind: (EntryKind) -> Unit
) {
    val rows = EntryKind.entries.chunked(2)
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        rows.forEach { pair ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                pair.forEach { kind ->
                    FiatQuietButton(
                        text = kind.label,
                        onClick = { onPickKind(kind) },
                        modifier = Modifier.weight(1f)
                    )
                }
                if (pair.size == 1) {
                    Spacer(modifier = Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun EntrySheetContent(
    draft: LogEntry,
    onSave: (LogEntry) -> Unit,
    onDelete: (String) -> Unit
) {
    val c = FiatTheme.colors
    var name by remember(draft) { mutableStateOf(draft.name) }
    var cost by remember(draft) {
        mutableStateOf(if (draft.cost > 0.0) draft.cost.toString() else "0")
    }
    var date by remember(draft) { mutableStateOf(draft.date) }
    var odo by remember(draft) { mutableStateOf(draft.odo?.toString().orEmpty()) }
    var liters by remember(draft) { mutableStateOf(draft.liters?.toString().orEmpty()) }
    var note by remember(draft) { mutableStateOf(draft.note.orEmpty()) }
    var showConfirmDelete by remember { mutableStateOf(false) }

    val isFuel = draft.kind == EntryKind.ABASTECIMENTO.label
    val isServiceOrFuel = isFuel || draft.kind == EntryKind.SERVICO.label

    if (showConfirmDelete) {
        AlertDialog(
            onDismissRequest = { showConfirmDelete = false },
            containerColor = c.card,
            titleContentColor = c.ink,
            textContentColor = c.muted,
            title = { Text("Excluir registro", fontWeight = FontWeight.ExtraBold) },
            text = { Text("Deseja excluir \"${draft.name}\"?") },
            confirmButton = {
                TextButton(onClick = {
                    showConfirmDelete = false
                    onDelete(draft.id)
                }) {
                    Text("Excluir", color = c.red, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showConfirmDelete = false }) {
                    Text("Cancelar", color = c.ink)
                }
            }
        )
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        FiatLabeledField(
            label = "Nome",
            value = name,
            onValueChange = { name = it },
            placeholder = "Ex: Troca de óleo"
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            FiatLabeledField(
                label = "Valor (R$)",
                value = cost,
                onValueChange = { cost = it },
                keyboardType = KeyboardType.Decimal,
                modifier = Modifier.weight(1f)
            )
            FiatLabeledField(
                label = "Data",
                value = date,
                onValueChange = { date = it },
                placeholder = "AAAA-MM-DD",
                modifier = Modifier.weight(1f)
            )
        }
        if (isServiceOrFuel) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FiatLabeledField(
                    label = "Hodômetro (km)",
                    value = odo,
                    onValueChange = { odo = it.filter { ch -> ch.isDigit() } },
                    keyboardType = KeyboardType.Number,
                    modifier = Modifier.weight(1f)
                )
                if (isFuel) {
                    FiatLabeledField(
                        label = "Litros",
                        value = liters,
                        onValueChange = { liters = it },
                        keyboardType = KeyboardType.Decimal,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
        FiatLabeledField(
            label = "Observações",
            value = note,
            onValueChange = { note = it },
            singleLine = false
        )
        FiatPrimaryButton(
            text = "Salvar registro",
            onClick = {
                val trimmed = name.trim()
                if (trimmed.isNotEmpty()) {
                    val savedCost = cost.replace(',', '.').toDoubleOrNull() ?: 0.0
                    val savedOdo = odo.toIntOrNull()
                    val savedLiters = liters.replace(',', '.').toDoubleOrNull()
                    onSave(
                        draft.copy(
                            id = draft.id.ifBlank { UUID.randomUUID().toString() },
                            name = trimmed,
                            cost = savedCost.coerceAtLeast(0.0),
                            date = date.trim().ifBlank { FormatPtBr.dateOffsetIso(0) },
                            odo = savedOdo,
                            liters = savedLiters,
                            note = note.trim().ifBlank { null }
                        )
                    )
                }
            },
            modifier = Modifier.fillMaxWidth()
        )
        if (draft.id.isNotBlank()) {
            FiatQuietButton(
                text = "Excluir registro",
                textColor = c.red,
                onClick = { showConfirmDelete = true },
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
private fun AlertsSheetContent(
    overdueCount: Int,
    entries: List<LogEntry>,
    onEditReminder: (LogEntry) -> Unit,
    onOpenPlan: () -> Unit
) {
    val c = FiatTheme.colors
    val reminderEntries = entries.filter { it.kind == EntryKind.LEMBRETE.label }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            text = if (overdueCount > 0) {
                "$overdueCount lembretes de manutenção vencidos."
            } else {
                "Nenhum lembrete de manutenção vencido."
            },
            color = c.muted,
            fontSize = 14.sp,
            lineHeight = 20.sp
        )
        reminderEntries.forEach { entry ->
            FiatQuietButton(
                text = "${entry.name} · ${FormatPtBr.formatDate(entry.date)}",
                onClick = { onEditReminder(entry) },
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            )
        }
        FiatPrimaryButton(
            text = "Abrir plano de manutenção",
            onClick = onOpenPlan,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun VehicleSheetContent(
    vehicle: VehicleDisplayInfo,
    onSave: (VehicleDisplayInfo) -> Unit
) {
    var title by remember(vehicle) { mutableStateOf(vehicle.title) }
    var year by remember(vehicle) { mutableStateOf(vehicle.year) }
    var plate by remember(vehicle) { mutableStateOf(vehicle.plate) }
    var color by remember(vehicle) { mutableStateOf(vehicle.color) }
    var photo by remember(vehicle) { mutableStateOf(vehicle.photoUrl) }
    var tech by remember(vehicle) { mutableStateOf(vehicle.tech) }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        FiatLabeledField(label = "Modelo e versão", value = title, onValueChange = { title = it })
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            FiatLabeledField(
                label = "Ano",
                value = year,
                onValueChange = { year = it },
                modifier = Modifier.weight(1f)
            )
            FiatLabeledField(
                label = "Placa / identificação",
                value = plate,
                onValueChange = { plate = it },
                modifier = Modifier.weight(1f)
            )
        }
        FiatLabeledField(label = "Cor", value = color, onValueChange = { color = it })
        FiatLabeledField(label = "URL da foto", value = photo, onValueChange = { photo = it })
        FiatLabeledField(label = "Dados técnicos", value = tech, onValueChange = { tech = it })
        FiatPrimaryButton(
            text = "Salvar veículo",
            onClick = {
                if (title.isNotBlank() && year.isNotBlank()) {
                    onSave(
                        VehicleDisplayInfo(
                            title = title.trim(),
                            year = year.trim(),
                            plate = plate.trim(),
                            color = color.trim(),
                            photoUrl = photo.trim(),
                            tech = tech.trim()
                        )
                    )
                }
            },
            modifier = Modifier.fillMaxWidth()
        )
    }
}
