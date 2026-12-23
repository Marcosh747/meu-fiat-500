package com.meufiat500.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.*

@Composable
fun PartsCatalogScreen(
    onBackToManual: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    var query by remember { mutableStateOf("") }
    var partFilter by remember { mutableStateOf("Todas") }

    val normalized = FormatPtBr.normalizeForSearch(query.trim())
    val filtered = FiatLayoutData.catalog.filter { part ->
        val matchesCategory = partFilter == "Todas" || part.category == partFilter
        val matchesQuery = normalized.isEmpty() ||
            FormatPtBr.normalizeForSearch("${part.name} ${part.category} ${part.code} ${part.equivalent}")
                .contains(normalized)
        matchesCategory && matchesQuery
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        FiatCard {
            Box(
                modifier = Modifier
                    .heightIn(min = 44.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .clickable(onClick = onBackToManual)
                    .padding(end = 8.dp),
                contentAlignment = Alignment.CenterStart
            ) {
                Text(
                    text = "‹ Voltar ao Manual",
                    color = c.blue,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            FiatEyebrow(text = "Catálogo Fiat 500")
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Peças e equivalências",
                color = c.ink,
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.8).sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Catálogo ilustrativo. Confirme o código OEM e a compatibilidade pelo chassi antes da compra.",
                color = c.muted,
                fontSize = 14.sp,
                lineHeight = 20.sp
            )
            Spacer(modifier = Modifier.height(12.dp))
            FiatSearchField(
                query = query,
                onQueryChange = { query = it },
                placeholder = "Pesquisar peça, código ou marca"
            )
            Spacer(modifier = Modifier.height(12.dp))
            FiatSelectField(
                label = "Categoria",
                selectedValue = partFilter,
                options = FiatLayoutData.partCategories.map { it to it },
                onSelect = { partFilter = it }
            )
        }

        if (filtered.isEmpty()) {
            Text(
                text = "Nenhuma peça encontrada.",
                color = c.muted,
                fontSize = 14.sp,
                modifier = Modifier.padding(horizontal = 4.dp)
            )
        } else {
            filtered.forEach { part ->
                FiatCard {
                    FiatBadge(text = part.category, tone = BadgeTone.RED)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = part.name,
                        color = c.ink,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "OEM: ${part.code}\nMarcas para consulta: ${part.equivalent}\nCompatibilidade: Fiat 500 1.4 8V, a confirmar\nVida útil: ${part.life}",
                        color = c.muted,
                        fontSize = 14.sp,
                        lineHeight = 21.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Preço ilustrativo: ${FormatPtBr.brl(part.price)}",
                        color = c.ink,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}
