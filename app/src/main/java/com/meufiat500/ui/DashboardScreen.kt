package com.meufiat500.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.R
import com.meufiat500.model.*
import com.meufiat500.ui.components.*
import com.meufiat500.ui.theme.*
import kotlin.math.ceil
import kotlin.math.roundToInt

@Composable
fun DashboardScreen(
    vehicle: VehicleDisplayInfo,
    odo: Int,
    health: Int,
    nextReview: ReviewSchedule?,
    entries: List<LogEntry>,
    onOpenOdoModal: () -> Unit,
    onOpenPlan: () -> Unit,
    onOpenManualTires: () -> Unit,
    onRegisterService: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    val total = entries.sumOf { it.cost }
    val maintenance = entries
        .filter { it.kind == EntryKind.SERVICO.label || it.kind == EntryKind.PECA.label }
        .sumOf { it.cost }
    val fuel = entries
        .filter { it.kind == EntryKind.ABASTECIMENTO.label }
        .sumOf { it.cost }

    val lastOil = entries
        .filter {
            it.kind == EntryKind.SERVICO.label &&
                it.odo != null &&
                it.name.contains("óleo", ignoreCase = true)
        }
        .maxByOrNull { it.odo ?: 0 }
    val oilRemaining = lastOil?.odo?.let { it + 10000 - odo }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Hero Vehicle Card
        FiatCard(
            contentPadding = PaddingValues(0.dp),
            clipContent = true
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .drawBehind {
                        drawRect(
                            brush = Brush.radialGradient(
                                colors = listOf(c.heroGlow, Color.Transparent),
                                center = Offset(size.width * 0.92f, size.height * 0.05f),
                                radius = size.width * 0.72f
                            )
                        )
                    }
                    .padding(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    FiatEyebrow(text = "Fiat 500\nOriginal")
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        FiatBadge(text = vehicle.year, tone = BadgeTone.GRAY)
                        Column(horizontalAlignment = Alignment.End) {
                            Row(verticalAlignment = Alignment.Bottom) {
                                Text(
                                    text = FormatPtBr.number(odo),
                                    color = c.ink,
                                    fontSize = 30.sp,
                                    lineHeight = 30.sp,
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = (-1.3).sp,
                                    style = TextStyle(fontFeatureSettings = "tnum")
                                )
                                Spacer(modifier = Modifier.width(3.dp))
                                Text(
                                    text = "KM",
                                    color = c.muted,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Black,
                                    modifier = Modifier.padding(bottom = 3.dp)
                                )
                            }
                            Row(
                                modifier = Modifier
                                    .heightIn(min = 40.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .clickable(onClick = onOpenOdoModal)
                                    .padding(horizontal = 2.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(3.dp)
                            ) {
                                Text(
                                    text = "Atualizar Odômetro",
                                    color = c.red,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                Icon(
                                    imageVector = Icons.Outlined.NorthEast,
                                    contentDescription = null,
                                    tint = c.red,
                                    modifier = Modifier.size(14.dp)
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(2.dp))

                Text(
                    text = vehicle.title,
                    color = c.ink,
                    fontSize = 24.sp,
                    lineHeight = 25.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-1.2).sp,
                    modifier = Modifier.widthIn(max = 230.dp)
                )

                Spacer(modifier = Modifier.height(12.dp))

                Image(
                    painter = painterResource(id = R.drawable.fiat_500_red),
                    contentDescription = "Fiat 500 ${vehicle.color}",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(2f)
                        .clip(RoundedCornerShape(17.dp))
                        .background(FiatHeroImagePlaceholder)
                        .border(1.dp, FiatHeroImageBorder, RoundedCornerShape(17.dp))
                )

                Spacer(modifier = Modifier.height(14.dp))

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = vehicle.plate.uppercase(),
                        color = c.ink,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.84.sp
                    )
                    Text(
                        text = " • ",
                        color = c.muted,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = vehicle.color.uppercase(),
                        color = c.ink,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.84.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            HorizontalDivider(thickness = 1.dp, color = c.line)

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Bottom
            ) {
                Column {
                    FiatEyebrow(text = "Saúde geral do veículo")
                    Spacer(modifier = Modifier.height(4.dp))
                    Row(
                        verticalAlignment = Alignment.Bottom,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val healthColor = when {
                            health < 50 -> c.red
                            health < 80 -> c.amber
                            else -> c.green
                        }
                        val healthLabel = when {
                            health < 50 -> "Atenção Crítica"
                            health < 80 -> "Requer Atenção"
                            else -> "Estado Normal"
                        }
                        Text(
                            text = "$health%",
                            color = healthColor,
                            fontSize = 34.sp,
                            lineHeight = 34.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = (-1.2).sp
                        )
                        Text(
                            text = healthLabel,
                            color = c.muted,
                            fontSize = 14.sp,
                            modifier = Modifier.padding(bottom = 3.dp)
                        )
                    }
                }

                // 5 vertical signal bars
                Row(
                    modifier = Modifier.height(36.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.Bottom
                ) {
                    val activeBars = ceil(health / 20.0).toInt()
                    val heights = listOf(10.dp, 16.dp, 22.dp, 29.dp, 36.dp)
                    heights.forEachIndexed { index, barHeight ->
                        Box(
                            modifier = Modifier
                                .width(8.dp)
                                .height(barHeight)
                                .background(
                                    color = if (index < activeBars) FiatSignalBarRed else c.track,
                                    shape = CircleShape
                                )
                        )
                    }
                }
            }
        }

        // 2. Próxima Revisão Card
        FiatCard {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                FiatEyebrow(text = "Próxima revisão")
                FiatBadge(text = "Plano Oficial", tone = BadgeTone.RED)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = nextReview?.title ?: "Revisões em dia",
                color = c.ink,
                fontSize = 20.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.5).sp
            )
            Spacer(modifier = Modifier.height(4.dp))
            val subtitle = when {
                nextReview == null -> "Todos os itens foram concluídos."
                odo > nextReview.km -> "Atrasada ${FormatPtBr.number(odo - nextReview.km)} km"
                else -> "Faltam ${FormatPtBr.number(nextReview.km - odo)} km"
            }
            Text(text = subtitle, color = c.muted, fontSize = 14.sp)
            Spacer(modifier = Modifier.height(12.dp))
            val pct = if (nextReview == null) 100 else {
                ((1f - (nextReview.km - odo) / 15000f) * 100f).roundToInt().coerceIn(0, 100)
            }
            FiatProgressBar(valuePercent = pct, isGreen = nextReview == null)
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 44.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(onClick = onOpenPlan)
                    .padding(horizontal = 2.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Ver plano de manutenção",
                    color = c.red,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold
                )
                Icon(
                    imageVector = Icons.Filled.ChevronRight,
                    contentDescription = null,
                    tint = c.red,
                    modifier = Modifier.size(18.dp)
                )
            }
        }

        // 3. Óleo do Motor Card
        FiatCard {
            FiatSectionTitle(icon = Icons.Outlined.WaterDrop, text = "Óleo do motor")
            Spacer(modifier = Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                val oilText = when {
                    oilRemaining == null -> "Sem histórico"
                    oilRemaining >= 0 -> "${FormatPtBr.number(oilRemaining)} km restantes"
                    else -> "${FormatPtBr.number(-oilRemaining)} km em atraso"
                }
                val (badgeText, badgeTone) = when {
                    oilRemaining == null -> "Sem registro" to BadgeTone.AMBER
                    oilRemaining < 0 -> "Atenção" to BadgeTone.AMBER
                    else -> "Nível de serviço normal" to BadgeTone.GREEN
                }
                Text(
                    text = oilText,
                    color = c.ink,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    modifier = Modifier.weight(1f, fill = false)
                )
                Spacer(modifier = Modifier.width(8.dp))
                FiatBadge(text = badgeText, tone = badgeTone)
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = if (lastOil != null) {
                    "Última troca: ${FormatPtBr.number(lastOil.odo ?: 0)} km"
                } else {
                    "Cadastre a troca para acompanhar o intervalo estimado."
                },
                color = c.muted,
                fontSize = 14.sp
            )
        }

        // 4. Lembretes Inteligentes Fiat Card
        FiatCard {
            FiatSectionTitle(icon = Icons.Outlined.AutoAwesome, text = "Lembretes inteligentes Fiat")
            Spacer(modifier = Modifier.height(12.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                FiatLayoutData.smartReminders.forEach { reminder ->
                    val icon = when (reminder.iconKey) {
                        "gauge" -> Icons.Outlined.Speed
                        "fuel" -> Icons.Outlined.LocalGasStation
                        else -> Icons.Outlined.Thermostat
                    }
                    FiatTile(
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(
                                imageVector = icon,
                                contentDescription = null,
                                tint = c.muted,
                                modifier = Modifier.size(18.dp)
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = reminder.title,
                                    color = c.ink,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = reminder.detail,
                                    color = c.muted,
                                    fontSize = 13.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            FiatBadge(
                                text = reminder.status,
                                tone = if (reminder.isAmber) BadgeTone.AMBER else BadgeTone.GREEN
                            )
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 44.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(onClick = onOpenManualTires),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Ver Pressão & Fusíveis no Manual",
                    color = c.muted,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(modifier = Modifier.width(4.dp))
                Icon(
                    imageVector = Icons.Filled.ChevronRight,
                    contentDescription = null,
                    tint = c.red,
                    modifier = Modifier.size(16.dp)
                )
            }
        }

        // 5. Investimento Total Card
        FiatCard {
            FiatEyebrow(text = "Investimento total no veículo")
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = FormatPtBr.brl(total),
                color = c.ink,
                fontSize = 34.sp,
                lineHeight = 38.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = (-1.5).sp
            )
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                val costPerKm = if (odo > 0) total / odo else 0.0
                FiatBadge(text = "${FormatPtBr.brl(costPerKm)} / KM", tone = BadgeTone.GRAY)
                Text(text = "Custo Médio por KM", color = c.muted, fontSize = 14.sp)
            }
            Spacer(modifier = Modifier.height(16.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Manutenção (${FormatPtBr.brl(maintenance)})",
                    color = c.muted,
                    fontSize = 13.sp
                )
                Text(
                    text = "Combustível (${FormatPtBr.brl(fuel)})",
                    color = c.muted,
                    fontSize = 13.sp
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                listOf(
                    FiatSplitMaintenanceRed,
                    FiatSplitFuelAmber,
                    c.track,
                    c.track,
                    c.track
                ).forEach { segColor ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(10.dp)
                            .background(segColor, CircleShape)
                    )
                }
            }
        }

        // 6. Dica do Manual Fiat Banner
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(26.dp))
                .background(
                    Brush.linearGradient(listOf(FiatBannerStart, FiatBannerEnd))
                )
                .padding(20.dp)
        ) {
            Text(
                text = "FIAT",
                color = Color.White.copy(alpha = 0.10f),
                fontSize = 90.sp,
                lineHeight = 90.sp,
                fontWeight = FontWeight.Black,
                letterSpacing = (-4).sp,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .offset(x = 8.dp, y = 8.dp)
            )
            Column {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "DICA DO MANUAL FIAT",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = 1.2.sp
                    )
                    Text(
                        text = "Recomendação do fabricante",
                        color = Color.White,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = "Inspeção Preventiva de Filtros e Correias",
                    color = Color.White,
                    fontSize = 24.sp,
                    lineHeight = 27.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.6).sp,
                    modifier = Modifier.widthIn(max = 260.dp)
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "A troca no prazo recomendado ajuda a manter o consumo e o funcionamento do motor. Confirme os intervalos no manual da sua versão.",
                    color = Color.White.copy(alpha = 0.95f),
                    fontSize = 14.sp,
                    lineHeight = 21.sp
                )
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = onRegisterService,
                    modifier = Modifier.heightIn(min = 44.dp),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color.White,
                        contentColor = FiatBannerButtonText
                    ),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                    elevation = ButtonDefaults.buttonElevation(defaultElevation = 0.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Build,
                        contentDescription = null,
                        modifier = Modifier.size(17.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Registrar serviço",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
        }
    }
}
