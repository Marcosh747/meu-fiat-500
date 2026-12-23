package com.meufiat500.ui.theme

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

// Fixed Brand & Gradient Colors from Figma Make (Gerenciador Fiat 500)
val FiatBadgeRed = Color(0xFFEE0000)
val FiatBrandLightRed = Color(0xFFE60000)
val FiatPrimaryRed = Color(0xFFDF0718)
val FiatProgressRedStart = Color(0xFFFF3522)
val FiatProgressRedEnd = Color(0xFFDF0718)
val FiatProgressGreenStart = Color(0xFF34D399) // emerald-400
val FiatProgressGreenEnd = Color(0xFF059669)   // emerald-600
val FiatSignalBarRed = Color(0xFFE0091A)
val FiatSplitMaintenanceRed = Color(0xFFDC0A1A)
val FiatSplitFuelAmber = Color(0xFFF3A10A)
val FiatChartBarRed = Color(0xFFD70819)
val FiatBannerStart = Color(0xFFE51A09)
val FiatBannerEnd = Color(0xFFAA0007)
val FiatBannerButtonText = Color(0xFFB5000B)
val FiatFabStart = Color(0xFFFF240D)
val FiatFabEnd = Color(0xFFCA0207)
val FiatFabShadow = Color(0x4BDA1014)
val FiatBadgeShadow = Color(0x33000000)
val FiatToastBg = Color(0xFF26262C)
val FiatToggleOnBg = Color(0xFFC70016)
val FiatModalBackdrop = Color(0x8C000000)
val FiatHeroImagePlaceholder = Color(0xFF212126)
val FiatHeroImageBorder = Color(0x26000000)
val FiatCheckAccentGreen = Color(0xFF047857) // emerald-700

// Badge semantic borders & backgrounds
val BadgeRedBorder = Color(0x4DEF4444)
val BadgeRedBg = Color(0x1AEF4444)
val BadgeGreenBorder = Color(0x4D10B981)
val BadgeGreenBg = Color(0x1A10B981)
val BadgeAmberBorder = Color(0x59F59E0B)
val BadgeAmberBg = Color(0x1AF59E0B)

// Exact CSS variable palette for Light & Dark themes
@Immutable
data class FiatColors(
    val isDark: Boolean,
    val bg: Color,
    val card: Color,
    val soft: Color,
    val track: Color,
    val line: Color,
    val ink: Color,
    val muted: Color,
    val red: Color,
    val green: Color,
    val amber: Color,
    val blue: Color,
    val brandTitleRed: Color,
    val heroGlow: Color
)

val LightFiatColors = FiatColors(
    isDark = false,
    bg = Color(0xFFF5F5F6),
    card = Color(0xFFFFFFFF),
    soft = Color(0xFFF3F3F4),
    track = Color(0xFFECECEE),
    line = Color(0xFFDEDEE2),
    ink = Color(0xFF111217),
    muted = Color(0xFF575A69),
    red = Color(0xFFC70016),
    green = Color(0xFF007B57),
    amber = Color(0xFF925500),
    blue = Color(0xFF006D9F),
    brandTitleRed = FiatBrandLightRed,
    heroGlow = Color(0xFFF7C9C8)
)

val DarkFiatColors = FiatColors(
    isDark = true,
    bg = Color(0xFF151517),
    card = Color(0xFF1F2023),
    soft = Color(0xFF28292D),
    track = Color(0xFF35363A),
    line = Color(0xFF3A3B40),
    ink = Color(0xFFF7F7FA),
    muted = Color(0xFFB8BAC6),
    red = Color(0xFFFF6975),
    green = Color(0xFF54DFAA),
    amber = Color(0xFFFFBF61),
    blue = Color(0xFF6AC9FF),
    brandTitleRed = Color(0xFFFF6975),
    heroGlow = Color(0xFF541F24)
)
