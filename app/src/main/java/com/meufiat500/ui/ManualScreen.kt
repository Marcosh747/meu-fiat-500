package com.meufiat500.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.outlined.Inventory2
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.*

@Composable
fun ManualScreen(
    selectedTab: String,
    onSelectTab: (String) -> Unit,
    onOpenPartsCatalog: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    var searchQuery by remember(selectedTab) { mutableStateOf("") }
    val normalized = FormatPtBr.normalizeForSearch(searchQuery.trim())
    val items = FiatLayoutData.manual[selectedTab].orEmpty().filter { entry ->
        normalized.isEmpty() ||
            FormatPtBr.normalizeForSearch("${entry.code} ${entry.name} ${entry.detail}")
                .contains(normalized)
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Header Card
        FiatCard {
            FiatEyebrow(text = "Guia do proprietário")
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Manual digital",
                color = c.ink,
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.8).sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Consulta rápida para o Fiat 500. Confirme as especificações no manual da sua versão.",
                color = c.muted,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(12.dp))
            FiatQuietButton(
                text = "Catálogo de Peças",
                icon = Icons.Outlined.Inventory2,
                trailingIcon = Icons.Filled.ChevronRight,
                textColor = c.red,
                horizontalArrangement = Arrangement.SpaceBetween,
                onClick = onOpenPartsCatalog,
                modifier = Modifier.fillMaxWidth()
            )
        }

        // Tabs + Search + Results Card
        FiatCard {
            val rows = FiatLayoutData.manualTabs.chunked(2)
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                rows.forEach { pair ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        pair.forEach { tab ->
                            if (tab == selectedTab) {
                                FiatPrimaryButton(
                                    text = tab,
                                    onClick = { onSelectTab(tab) },
                                    modifier = Modifier.weight(1f)
                                )
                            } else {
                                FiatQuietButton(
                                    text = tab,
                                    onClick = { onSelectTab(tab) },
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))
            FiatSearchField(
                query = searchQuery,
                onQueryChange = { searchQuery = it },
                placeholder = "Pesquisar em $selectedTab"
            )

            Spacer(modifier = Modifier.height(12.dp))
            if (items.isEmpty()) {
                Text(
                    text = "Nenhum item encontrado.",
                    color = c.muted,
                    fontSize = 14.sp
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items.forEach { entry ->
                        FiatTile(modifier = Modifier.fillMaxWidth()) {
                            Column {
                                FiatBadge(
                                    text = entry.code,
                                    tone = if (selectedTab == "Luzes-Espia") BadgeTone.AMBER else BadgeTone.GRAY
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = entry.name,
                                    color = c.ink,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                Spacer(modifier = Modifier.height(2.dp))
                                Text(
                                    text = entry.detail,
                                    color = c.muted,
                                    fontSize = 14.sp,
                                    lineHeight = 20.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
