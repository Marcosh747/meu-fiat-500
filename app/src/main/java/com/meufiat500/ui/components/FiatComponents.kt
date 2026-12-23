package com.meufiat500.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.meufiat500.ui.theme.*

enum class BadgeTone { RED, GREEN, AMBER, GRAY }

enum class AppPage(val label: String) {
    INICIO("Início"),
    PLANO("Plano"),
    CUSTOS("Custos"),
    MANUAL("Manual"),
    PECAS("Peças")
}

@Composable
fun FiatCard(
    modifier: Modifier = Modifier,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    clipContent: Boolean = false,
    content: @Composable ColumnScope.() -> Unit
) {
    val c = FiatTheme.colors
    val shape = RoundedCornerShape(26.dp)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .then(if (clipContent) Modifier.clip(shape) else Modifier)
            .background(c.card, shape)
            .border(1.dp, c.line, shape)
            .padding(contentPadding),
        content = content
    )
}

@Composable
fun FiatTile(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    contentPadding: PaddingValues = PaddingValues(12.dp),
    content: @Composable () -> Unit
) {
    val c = FiatTheme.colors
    val shape = RoundedCornerShape(18.dp)
    Box(
        modifier = modifier
            .clip(shape)
            .background(c.soft, shape)
            .then(
                if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier
            )
            .padding(contentPadding)
    ) {
        content()
    }
}

@Composable
fun FiatEyebrow(
    text: String,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    Text(
        text = text.uppercase(),
        modifier = modifier,
        color = c.muted,
        fontSize = 12.sp,
        lineHeight = 15.sp,
        fontWeight = FontWeight.ExtraBold,
        letterSpacing = 1.68.sp
    )
}

@Composable
fun FiatBadge(
    text: String,
    modifier: Modifier = Modifier,
    tone: BadgeTone = BadgeTone.RED
) {
    val c = FiatTheme.colors
    val (fg, borderColor, bgColor) = when (tone) {
        BadgeTone.RED -> Triple(c.red, BadgeRedBorder, BadgeRedBg)
        BadgeTone.GREEN -> Triple(c.green, BadgeGreenBorder, BadgeGreenBg)
        BadgeTone.AMBER -> Triple(c.amber, BadgeAmberBorder, BadgeAmberBg)
        BadgeTone.GRAY -> Triple(c.muted, c.line, c.soft)
    }
    Box(
        modifier = modifier
            .background(bgColor, CircleShape)
            .border(1.dp, borderColor, CircleShape)
            .padding(horizontal = 10.dp, vertical = 3.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = fg,
            fontSize = 12.sp,
            lineHeight = 15.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun FiatProgressBar(
    valuePercent: Int,
    modifier: Modifier = Modifier,
    isGreen: Boolean = false
) {
    val c = FiatTheme.colors
    val clamped = (valuePercent.coerceIn(0, 100)) / 100f
    val brush = if (isGreen) {
        Brush.horizontalGradient(listOf(FiatProgressGreenStart, FiatProgressGreenEnd))
    } else {
        Brush.horizontalGradient(listOf(FiatProgressRedStart, FiatProgressRedEnd))
    }
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(10.dp)
            .clip(CircleShape)
            .background(c.track)
    ) {
        if (clamped > 0f) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(clamped)
                    .fillMaxHeight()
                    .clip(CircleShape)
                    .background(brush)
            )
        }
    }
}

@Composable
fun FiatSectionTitle(
    icon: ImageVector,
    text: String,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = c.red,
            modifier = Modifier.size(17.dp)
        )
        FiatEyebrow(text = text)
    }
}

@Composable
fun FiatPrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null
) {
    Button(
        onClick = onClick,
        modifier = modifier.heightIn(min = 44.dp),
        shape = CircleShape,
        colors = ButtonDefaults.buttonColors(
            containerColor = FiatPrimaryRed,
            contentColor = Color.White
        ),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
        elevation = ButtonDefaults.buttonElevation(defaultElevation = 0.dp, pressedElevation = 0.dp)
    ) {
        if (icon != null) {
            Icon(imageVector = icon, contentDescription = null, modifier = Modifier.size(17.dp))
            Spacer(modifier = Modifier.width(8.dp))
        }
        Text(
            text = text,
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun FiatQuietButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    trailingIcon: ImageVector? = null,
    textColor: Color? = null,
    horizontalArrangement: Arrangement.Horizontal = Arrangement.Center
) {
    val c = FiatTheme.colors
    val fg = textColor ?: c.ink
    Surface(
        onClick = onClick,
        modifier = modifier.heightIn(min = 44.dp),
        shape = CircleShape,
        color = c.card,
        contentColor = fg,
        border = BorderStroke(1.dp, c.line)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = horizontalArrangement
        ) {
            if (icon != null) {
                Icon(imageVector = icon, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
            }
            Text(
                text = text,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (trailingIcon != null) {
                Spacer(modifier = Modifier.width(8.dp))
                Icon(imageVector = trailingIcon, contentDescription = null, modifier = Modifier.size(16.dp))
            }
        }
    }
}

@Composable
fun FiatIconButton(
    icon: ImageVector,
    contentDescription: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 48.dp,
    iconSize: Dp = 20.dp,
    tint: Color? = null,
    bordered: Boolean = false
) {
    val c = FiatTheme.colors
    val shape = CircleShape
    Box(
        modifier = modifier
            .size(size)
            .clip(shape)
            .then(
                if (bordered) {
                    Modifier
                        .background(c.card, shape)
                        .border(1.dp, c.line, shape)
                } else {
                    Modifier
                }
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = tint ?: c.ink,
            modifier = Modifier.size(iconSize)
        )
    }
}

@Composable
fun FiatHeader(
    overdueCount: Int,
    onAlertsClick: () -> Unit,
    onSettingsClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(c.bg)
            .statusBarsPadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Iconic "500" circular badge
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .shadow(
                        elevation = 6.dp,
                        shape = CircleShape,
                        ambientColor = FiatBadgeShadow,
                        spotColor = FiatBadgeShadow
                    )
                    .background(FiatBadgeRed, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "500",
                    color = Color.White,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    fontStyle = FontStyle.Italic,
                    letterSpacing = (-0.9).sp,
                    modifier = Modifier.offset(x = (-1).dp)
                )
            }

            Spacer(modifier = Modifier.width(10.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Meu",
                    color = c.ink,
                    fontSize = 20.sp,
                    lineHeight = 20.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.7).sp
                )
                Text(
                    text = "Fiat 500",
                    color = c.brandTitleRed,
                    fontSize = 20.sp,
                    lineHeight = 22.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.7).sp
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(modifier = Modifier.size(48.dp)) {
                    FiatIconButton(
                        icon = Icons.Filled.Notifications,
                        contentDescription = if (overdueCount > 0) "Notificações: $overdueCount vencidos" else "Notificações",
                        onClick = onAlertsClick,
                        size = 48.dp,
                        iconSize = 25.dp,
                        tint = c.ink
                    )
                    if (overdueCount > 0) {
                        Box(
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .offset(x = (-1).dp, y = 2.dp)
                                .defaultMinSize(minWidth = 20.dp, minHeight = 20.dp)
                                .background(FiatPrimaryRed, CircleShape)
                                .border(2.dp, c.bg, CircleShape)
                                .padding(horizontal = 4.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = overdueCount.toString(),
                                color = Color.White,
                                fontSize = 11.sp,
                                lineHeight = 14.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                FiatIconButton(
                    icon = Icons.Filled.Settings,
                    contentDescription = "Configurações",
                    onClick = onSettingsClick,
                    size = 48.dp,
                    iconSize = 25.dp,
                    tint = c.ink
                )
            }
        }
        HorizontalDivider(thickness = 1.dp, color = c.line)
    }
}

@Composable
fun FiatBottomNav(
    activePage: AppPage,
    onNavigate: (AppPage) -> Unit,
    onAddClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    Box(
        modifier = modifier
            .fillMaxWidth()
            .wrapContentHeight(),
        contentAlignment = Alignment.BottomCenter
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 26.dp)
                .background(c.bg)
                .navigationBarsPadding()
        ) {
            HorizontalDivider(thickness = 1.dp, color = c.line)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 4.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                NavSlot(
                    label = "INÍCIO",
                    icon = Icons.Outlined.Home,
                    selected = activePage == AppPage.INICIO,
                    onClick = { onNavigate(AppPage.INICIO) },
                    modifier = Modifier.weight(1f)
                )
                NavSlot(
                    label = "PLANO",
                    icon = Icons.Outlined.DateRange,
                    selected = activePage == AppPage.PLANO,
                    onClick = { onNavigate(AppPage.PLANO) },
                    modifier = Modifier.weight(1f)
                )
                Spacer(modifier = Modifier.weight(1f))
                NavSlot(
                    label = "CUSTOS",
                    icon = Icons.Outlined.AttachMoney,
                    selected = activePage == AppPage.CUSTOS,
                    onClick = { onNavigate(AppPage.CUSTOS) },
                    modifier = Modifier.weight(1f)
                )
                NavSlot(
                    label = "MANUAL",
                    icon = Icons.AutoMirrored.Outlined.MenuBook,
                    selected = activePage == AppPage.MANUAL || activePage == AppPage.PECAS,
                    onClick = { onNavigate(AppPage.MANUAL) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Centered elevated "+" FAB fully within parent hit-test bounds
        Box(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .size(64.dp)
                .shadow(
                    elevation = 10.dp,
                    shape = CircleShape,
                    ambientColor = FiatFabShadow,
                    spotColor = FiatFabShadow
                )
                .background(c.card, CircleShape)
                .padding(5.dp)
                .clip(CircleShape)
                .background(
                    Brush.linearGradient(listOf(FiatFabStart, FiatFabEnd)),
                    CircleShape
                )
                .clickable(onClick = onAddClick),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Filled.Add,
                contentDescription = "Novo cadastro",
                tint = Color.White,
                modifier = Modifier.size(31.dp)
            )
        }
    }
}

@Composable
private fun NavSlot(
    label: String,
    icon: ImageVector,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    val color = if (selected) c.red else c.muted
    Column(
        modifier = modifier
            .heightIn(min = 51.dp)
            .clip(RoundedCornerShape(12.dp))
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = ripple(bounded = true),
                onClick = onClick
            )
            .padding(vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = color,
            modifier = Modifier.size(20.dp)
        )
        Spacer(modifier = Modifier.height(3.dp))
        Text(
            text = label,
            color = color,
            fontSize = 11.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = 0.5.sp,
            maxLines = 1
        )
    }
}

@Composable
fun FiatSearchField(
    query: String,
    onQueryChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    val shape = RoundedCornerShape(12.dp)
    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 44.dp)
            .background(c.soft, shape)
            .border(1.dp, c.line, shape)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = Icons.Filled.Search,
            contentDescription = null,
            tint = c.muted,
            modifier = Modifier.size(18.dp)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Box(modifier = Modifier.weight(1f)) {
            if (query.isEmpty()) {
                Text(
                    text = placeholder,
                    color = c.muted,
                    fontSize = 14.sp
                )
            }
            BasicTextField(
                value = query,
                onValueChange = onQueryChange,
                singleLine = true,
                textStyle = TextStyle(color = c.ink, fontSize = 14.sp),
                cursorBrush = SolidColor(c.red),
                modifier = Modifier.fillMaxWidth()
            )
        }
        if (query.isNotEmpty()) {
            Icon(
                imageVector = Icons.Filled.Close,
                contentDescription = "Limpar busca",
                tint = c.muted,
                modifier = Modifier
                    .size(18.dp)
                    .clickable { onQueryChange("") }
            )
        }
    }
}

@Composable
fun FiatLabeledField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    keyboardType: KeyboardType = KeyboardType.Text,
    singleLine: Boolean = true
) {
    val c = FiatTheme.colors
    val shape = RoundedCornerShape(12.dp)
    Column(modifier = modifier) {
        Text(
            text = label,
            color = c.ink,
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold
        )
        Spacer(modifier = Modifier.height(5.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 44.dp)
                .background(c.soft, shape)
                .border(1.dp, c.line, shape)
                .padding(horizontal = 12.dp, vertical = 11.dp),
            contentAlignment = if (singleLine) Alignment.CenterStart else Alignment.TopStart
        ) {
            if (value.isEmpty() && placeholder.isNotEmpty()) {
                Text(
                    text = placeholder,
                    color = c.muted,
                    fontSize = 14.sp
                )
            }
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                singleLine = singleLine,
                keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
                textStyle = TextStyle(color = c.ink, fontSize = 14.sp),
                cursorBrush = SolidColor(c.red),
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
fun FiatSelectField(
    label: String,
    selectedValue: String,
    options: List<Pair<String, String>>,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FiatTheme.colors
    val shape = RoundedCornerShape(12.dp)
    var expanded by remember { mutableStateOf(false) }
    val selectedLabel = options.firstOrNull { it.first == selectedValue }?.second ?: selectedValue

    Column(modifier = modifier) {
        Text(
            text = label,
            color = c.ink,
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold
        )
        Spacer(modifier = Modifier.height(5.dp))
        Box {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 44.dp)
                    .clip(shape)
                    .background(c.soft, shape)
                    .border(1.dp, c.line, shape)
                    .clickable { expanded = true }
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = selectedLabel,
                    color = c.ink,
                    fontSize = 14.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Icon(
                    imageVector = Icons.Filled.KeyboardArrowDown,
                    contentDescription = null,
                    tint = c.muted,
                    modifier = Modifier.size(18.dp)
                )
            }
            DropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false },
                containerColor = c.card
            ) {
                options.forEach { (value, display) ->
                    DropdownMenuItem(
                        text = {
                            Text(
                                text = display,
                                color = if (value == selectedValue) c.red else c.ink,
                                fontWeight = if (value == selectedValue) FontWeight.Bold else FontWeight.Normal
                            )
                        },
                        onClick = {
                            onSelect(value)
                            expanded = false
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun FiatToastBanner(
    message: String,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .shadow(8.dp, RoundedCornerShape(12.dp)),
        shape = RoundedCornerShape(12.dp),
        color = FiatToastBg,
        contentColor = Color.White
    ) {
        Text(
            text = message,
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)
        )
    }
}
