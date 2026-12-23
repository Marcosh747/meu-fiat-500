package com.meufiat500.ui.theme

import android.app.Activity
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

val LocalFiatColors = staticCompositionLocalOf { LightFiatColors }

object FiatTheme {
    val colors: FiatColors
        @Composable
        @ReadOnlyComposable
        get() = LocalFiatColors.current
}

private val FiatDarkColorScheme = darkColorScheme(
    primary = FiatPrimaryRed,
    onPrimary = Color.White,
    background = DarkFiatColors.bg,
    onBackground = DarkFiatColors.ink,
    surface = DarkFiatColors.card,
    onSurface = DarkFiatColors.ink,
    surfaceVariant = DarkFiatColors.soft,
    onSurfaceVariant = DarkFiatColors.muted,
    outline = DarkFiatColors.line,
    secondary = DarkFiatColors.blue,
    tertiary = DarkFiatColors.amber,
    error = DarkFiatColors.red
)

private val FiatLightColorScheme = lightColorScheme(
    primary = FiatPrimaryRed,
    onPrimary = Color.White,
    background = LightFiatColors.bg,
    onBackground = LightFiatColors.ink,
    surface = LightFiatColors.card,
    onSurface = LightFiatColors.ink,
    surfaceVariant = LightFiatColors.soft,
    onSurfaceVariant = LightFiatColors.muted,
    outline = LightFiatColors.line,
    secondary = LightFiatColors.blue,
    tertiary = LightFiatColors.amber,
    error = LightFiatColors.red
)

@Composable
fun MeuFiat500Theme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit
) {
    val fiatColors = if (darkTheme) DarkFiatColors else LightFiatColors
    val colorScheme = if (darkTheme) FiatDarkColorScheme else FiatLightColorScheme

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window ?: return@SideEffect
            @Suppress("DEPRECATION")
            window.statusBarColor = fiatColors.bg.toArgb()
            @Suppress("DEPRECATION")
            window.navigationBarColor = fiatColors.bg.toArgb()
            val controller = WindowCompat.getInsetsController(window, view)
            controller.isAppearanceLightStatusBars = !darkTheme
            controller.isAppearanceLightNavigationBars = !darkTheme
        }
    }

    CompositionLocalProvider(LocalFiatColors provides fiatColors) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = Typography,
            content = content
        )
    }
}
