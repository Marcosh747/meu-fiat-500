package com.meufiat500.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.outlined.AttachMoney
import androidx.compose.material.icons.outlined.Checklist
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.*
import kotlin.math.max

@Composable
fun FinancialScreen(
    odo: Int,
    entries: List<LogEntry>,
    onEditEntry: (LogEntry) -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    var period by remember { mutableStateOf("90") }
    var kindFilter by remember { mutableStateOf("Todos") }
    var chartMode by remember { mutableStateOf("Despesas") }
    var activeBar by remember { mutableStateOf<Int?>(null) }
    var searchQuery by remember { mutableStateOf("") }

    val allTotal = entries.sumOf { it.cost }
    val records = remember(entries, period, kindFilter) {
        val cutoff = if (period == "all") null else FormatPtBr.dateOffsetIso(-period.toInt())
        entries.filter { e ->
            (cutoff == null || e.date >= cutoff) &&
                (kindFilter == "Todos" || e.kind == kindFilter)
        }.sortedByDescending { it.date }
    }

    val periodTotal = records.sumOf { it.cost }
    val months = max(1, records.map { it.date.take(7) }.toSet().size)

    val fuelLogsSorted = remember(entries) {
        entries.filter { it.kind == EntryKind.ABASTECIMENTO.label && it.odo != null }
            .sortedBy { it.odo ?: 0 }
    }

    val chartRows = remember(records, chartMode, fuelLogsSorted) {
        val filtered = when (chartMode) {
            "Abastecimentos", "Consumo" -> records.filter { it.kind == EntryKind.ABASTECIMENTO.label }
            "Manutenção" -> records.filter {
                it.kind == EntryKind.SERVICO.label || it.kind == EntryKind.PECA.label
            }
            else -> records.filter { it.cost > 0 }
        }
        filtered.take(6).reversed().map { entry ->
            val value = if (chartMode == "Consumo") {
                val idx = fuelLogsSorted.indexOfFirst { it.id == entry.id }
                val prior = if (idx > 0) fuelLogsSorted[idx - 1] else null
                val liters = entry.liters
                if (prior != null && liters != null && liters > 0.0) {
                    ((entry.odo ?: 0) - (prior.odo ?: 0)) / liters
                } else {
                    0.0
                }
            } else {
                entry.cost
            }
            entry to value
        }
    }

    val categories = remember(records) {
        EntryKind.entries.mapNotNull { kind ->
            val sum = records.filter { it.kind == kind.label }.sumOf { it.cost }
            if (sum > 0.0) kind.label to sum else null
        }
    }

    val normalizedQuery = FormatPtBr.normalizeForSearch(searchQuery.trim())
    val visibleRecords = records.filter { e ->
        normalizedQuery.isEmpty() ||
            FormatPtBr.normalizeForSearch("${e.name} ${e.kind} ${e.note.orEmpty()}")
                .contains(normalizedQuery)
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Overview & Filters Card
        FiatCard {
            FiatEyebrow(text = "Controle financeiro")
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Custos do veículo",
                color = c.ink,
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.8).sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Investimento, consumo e histórico de registros.",
                color = c.muted,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(14.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FiatSelectField(
                    label = "Período",
                    selectedValue = period,
                    options = listOf(
                        "30" to "Últimos 30 dias",
                        "90" to "Últimos 90 dias",
                        "all" to "Todo o histórico"
                    ),
                    onSelect = {
                        period = it
                        activeBar = null
                    },
                    modifier = Modifier.weight(1f)
                )
                val kindOptions = listOf("Todos" to "Todos") + EntryKind.entries.map { it.label to it.label }
                FiatSelectField(
                    label = "Categoria",
                    selectedValue = kindFilter,
                    options = kindOptions,
                    onSelect = {
                        kindFilter = it
                        activeBar = null
                    },
                    modifier = Modifier.weight(1f)
                )
            }
            Spacer(modifier = Modifier.height(12.dp))
            FiatTile(modifier = Modifier.fillMaxWidth()) {
                Column {
                    FiatEyebrow(text = "Investimento no período")
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = FormatPtBr.brl(periodTotal),
                        color = c.ink,
                        fontSize = 31.sp,
                        fontWeight = FontWeight.Black,
                        letterSpacing = (-1.1).sp
                    )
                }
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FiatTile(modifier = Modifier.weight(1f)) {
                    Column {
                        Text(text = "Custo / km", color = c.muted, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(2.dp))
                        val costPerKm = if (odo > 0) allTotal / odo else 0.0
                        Text(
                            text = FormatPtBr.brl(costPerKm),
                            color = c.ink,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
                FiatTile(modifier = Modifier.weight(1f)) {
                    Column {
                        Text(text = "Média mensal", color = c.muted, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = FormatPtBr.brl(periodTotal / months),
                            color = c.ink,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        // Interactive Bar Chart Card
        FiatCard {
            FiatSelectField(
                label = "Gráfico",
                selectedValue = chartMode,
                options = listOf("Despesas", "Abastecimentos", "Consumo", "Manutenção").map { it to it },
                onSelect = {
                    chartMode = it
                    activeBar = null
                }
            )
            val maxValue = chartRows.maxOfOrNull { it.second } ?: 0.0
            if (chartRows.any { it.second > 0.0 } && maxValue > 0.0) {
                Spacer(modifier = Modifier.height(14.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(120.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.Bottom
                ) {
                    chartRows.forEachIndexed { idx, (entry, value) ->
                        val ratio = max(0.05f, ((value / maxValue) * 0.83).toFloat())
                        val isSelected = activeBar == idx
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxHeight()
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { activeBar = if (isSelected) null else idx },
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Bottom
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .widthIn(max = 48.dp)
                                    .fillMaxHeight(ratio)
                                    .background(
                                        color = if (isSelected) c.blue else FiatChartBarRed,
                                        shape = RoundedCornerShape(topStart = 6.dp, topEnd = 6.dp)
                                    )
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = FormatPtBr.formatDate(entry.date).take(5),
                                color = c.ink,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))
                val activeInfo = activeBar?.let { idx -> chartRows.getOrNull(idx) }
                Text(
                    text = if (activeInfo != null) {
                        val (e, v) = activeInfo
                        val formatted = if (chartMode == "Consumo") {
                            "${FormatPtBr.number(v, 1)} km/L"
                        } else {
                            FormatPtBr.brl(v)
                        }
                        "${e.name}: $formatted"
                    } else {
                        "Toque numa barra para ver o valor."
                    },
                    color = c.muted,
                    fontSize = 14.sp
                )
            } else {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = "Não há dados suficientes para este gráfico.",
                    color = c.muted,
                    fontSize = 14.sp
                )
            }
        }

        // Expenses by Category Card
        if (categories.isNotEmpty()) {
            FiatCard {
                FiatSectionTitle(icon = Icons.Outlined.AttachMoney, text = "Despesas por categoria")
                Spacer(modifier = Modifier.height(12.dp))
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    categories.forEach { (kind, sum) ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = kind, color = c.ink, fontSize = 14.sp)
                            Text(
                                text = FormatPtBr.brl(sum),
                                color = c.ink,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }

        // Recent Entries List Card
        FiatCard {
            FiatSectionTitle(icon = Icons.Outlined.Checklist, text = "Extrato recente")
            Spacer(modifier = Modifier.height(10.dp))
            FiatSearchField(
                query = searchQuery,
                onQueryChange = { searchQuery = it },
                placeholder = "Pesquisar registros"
            )
            Spacer(modifier = Modifier.height(12.dp))
            if (visibleRecords.isEmpty()) {
                Text(
                    text = "Nenhum registro encontrado.",
                    color = c.muted,
                    fontSize = 14.sp
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    visibleRecords.forEach { entry ->
                        FiatTile(
                            onClick = { onEditEntry(entry) },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = entry.name,
                                        color = c.ink,
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = "${entry.kind} · ${FormatPtBr.formatDate(entry.date)}",
                                        color = c.muted,
                                        fontSize = 13.sp
                                    )
                                }
                                Text(
                                    text = if (entry.cost > 0.0) FormatPtBr.brl(entry.cost) else "—",
                                    color = c.ink,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                Icon(
                                    imageVector = Icons.Filled.ChevronRight,
                                    contentDescription = null,
                                    tint = c.muted,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
