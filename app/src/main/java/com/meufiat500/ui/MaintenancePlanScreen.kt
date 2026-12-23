package com.meufiat500.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.*
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

@Composable
fun MaintenancePlanScreen(
    odo: Int,
    doneReviews: Map<Int, Set<Int>>,
    resolvedOverdue: Set<Int>,
    overdueCount: Int,
    nextReview: ReviewSchedule?,
    onOpenOdoModal: () -> Unit,
    onOpenAlertsModal: () -> Unit,
    onToggleReviewItem: (reviewKm: Int, itemIndex: Int) -> Unit,
    onToggleReviewComplete: (ReviewSchedule) -> Unit,
    onToggleResolvedOverdue: (Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    val reviews = FiatLayoutData.reviews
    val completedCount = reviews.count { (doneReviews[it.km]?.size ?: 0) == it.items.size }
    val pendingCount = reviews.size - completedCount

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Summary Card
        FiatCard {
            FiatBadge(text = "PLANO OFICIAL FIAT", tone = BadgeTone.RED)
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Plano de Manutenção",
                color = c.ink,
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-1.1).sp
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Revisões do Fiat 500 com progresso por quilometragem. Marque os itens executados para acompanhar o que falta antes da próxima revisão.",
                color = c.muted,
                fontSize = 14.sp,
                lineHeight = 21.sp
            )
            Spacer(modifier = Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                SummaryStatTile(
                    value = completedCount.toString(),
                    label = "CONCLUÍDAS",
                    valueColor = c.green,
                    modifier = Modifier.weight(1f)
                )
                SummaryStatTile(
                    value = pendingCount.toString(),
                    label = "PENDENTES",
                    valueColor = c.ink,
                    modifier = Modifier.weight(1f)
                )
                SummaryStatTile(
                    value = overdueCount.toString(),
                    label = "VENCIDOS",
                    valueColor = c.red,
                    modifier = Modifier.weight(1f)
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier
                    .heightIn(min = 44.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(onClick = onOpenOdoModal)
                    .padding(horizontal = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.DateRange,
                    contentDescription = null,
                    tint = c.muted,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = buildAnnotatedString {
                        withStyle(SpanStyle(color = c.muted)) { append("Hodômetro atual: ") }
                        withStyle(SpanStyle(color = c.ink, fontWeight = FontWeight.Bold)) {
                            append("${FormatPtBr.number(odo)} km")
                        }
                    },
                    fontSize = 14.sp
                )
            }
        }

        // Google Connection Card
        FiatCard {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = "Conexão Google",
                    color = c.ink,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                FiatBadge(text = "Não conectada", tone = BadgeTone.GRAY)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "A sincronização com o Google Agenda não está disponível nesta versão.",
                color = c.muted,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(10.dp))
            FiatQuietButton(
                text = "Ver alertas da sessão",
                icon = Icons.Outlined.Notifications,
                onClick = onOpenAlertsModal
            )
        }

        Spacer(modifier = Modifier.height(2.dp))
        FiatSectionTitle(icon = Icons.Outlined.Checklist, text = "Revisões oficiais")

        // Official review cards
        reviews.forEachIndexed { index, review ->
            val checked = doneReviews[review.km] ?: emptySet()
            val closed = checked.size == review.items.size
            val lastKm = if (index > 0) reviews[index - 1].km else 0
            val checkedPct = ((checked.size.toFloat() / review.items.size) * 100f).roundToInt()
            val kmPct = if (review == nextReview) {
                (((odo - lastKm).toFloat() / (review.km - lastKm)) * 100f).roundToInt()
            } else {
                0
            }
            val progress = if (closed) 100 else min(100, max(0, max(checkedPct, kmPct)))

            FiatCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    FiatEyebrow(text = if (closed) "Revisão concluída" else "Revisão programada")
                    FiatBadge(
                        text = if (closed) "Concluída" else "Pendente",
                        tone = if (closed) BadgeTone.GREEN else BadgeTone.RED
                    )
                }
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = review.title,
                    color = c.ink,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.3).sp
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    val statusLabel = when {
                        closed -> "${FormatPtBr.number(review.km)} KM"
                        odo > review.km -> "Atrasada ${FormatPtBr.number(odo - review.km)} KM"
                        else -> "Faltam ${FormatPtBr.number(review.km - odo)} KM"
                    }
                    Text(
                        text = statusLabel,
                        color = c.ink,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "$progress% ${if (closed) "concluído" else "de progresso"}",
                        color = c.muted,
                        fontSize = 14.sp
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                FiatProgressBar(valuePercent = progress, isGreen = closed)
                Spacer(modifier = Modifier.height(8.dp))

                Column {
                    review.items.forEachIndexed { itemIdx, itemLabel ->
                        val isChecked = checked.contains(itemIdx)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 44.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .clickable { onToggleReviewItem(review.km, itemIdx) }
                                .padding(end = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Checkbox(
                                checked = isChecked,
                                onCheckedChange = { onToggleReviewItem(review.km, itemIdx) },
                                colors = CheckboxDefaults.colors(
                                    checkedColor = FiatCheckAccentGreen,
                                    checkmarkColor = Color.White,
                                    uncheckedColor = c.muted
                                )
                            )
                            Text(
                                text = itemLabel,
                                color = if (isChecked) c.muted else c.ink,
                                fontSize = 14.sp,
                                textDecoration = if (isChecked) TextDecoration.LineThrough else TextDecoration.None
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))
                if (closed) {
                    FiatQuietButton(
                        text = "Reabrir revisão",
                        icon = Icons.Filled.ChevronRight,
                        onClick = { onToggleReviewComplete(review) },
                        modifier = Modifier.fillMaxWidth()
                    )
                } else {
                    FiatPrimaryButton(
                        text = "Marcar revisão como concluída",
                        icon = Icons.Filled.ChevronRight,
                        onClick = { onToggleReviewComplete(review) },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }

        // Overdue / Maintenance Reminders Card
        FiatCard {
            FiatSectionTitle(icon = Icons.Outlined.Notifications, text = "Lembretes de manutenção")
            Spacer(modifier = Modifier.height(10.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                FiatLayoutData.overdueItems.forEach { item ->
                    val isResolved = resolvedOverdue.contains(item.index)
                    FiatTile(
                        contentPadding = PaddingValues(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(
                                imageVector = if (isResolved) Icons.Outlined.Check else Icons.Outlined.WarningAmber,
                                contentDescription = null,
                                tint = if (isResolved) c.green else c.red,
                                modifier = Modifier.size(18.dp)
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = item.name,
                                    color = c.ink,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                val detail = when {
                                    isResolved -> "${item.category} · Resolvido"
                                    odo >= item.dueKm -> "${item.category} · Vencido há ${FormatPtBr.number(odo - item.dueKm)} km"
                                    else -> "${item.category} · Previsto aos ${FormatPtBr.number(item.dueKm)} km"
                                }
                                Text(
                                    text = detail,
                                    color = c.muted,
                                    fontSize = 13.sp
                                )
                            }
                            FiatIconButton(
                                icon = if (isResolved) Icons.Outlined.Add else Icons.Outlined.Check,
                                contentDescription = if (isResolved) "Reabrir ${item.name}" else "Resolver ${item.name}",
                                onClick = { onToggleResolvedOverdue(item.index) },
                                size = 44.dp,
                                iconSize = 18.dp,
                                bordered = true
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SummaryStatTile(
    value: String,
    label: String,
    valueColor: Color,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    FiatTile(
        modifier = modifier,
        contentPadding = PaddingValues(vertical = 10.dp, horizontal = 4.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = value,
                color = valueColor,
                fontSize = 20.sp,
                fontWeight = FontWeight.Black
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = label,
                color = c.muted,
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 0.4.sp
            )
        }
    }
}
