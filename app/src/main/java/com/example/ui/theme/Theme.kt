package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val LajijLightColorScheme = lightColorScheme(
    primary = SaffronOrange,
    onPrimary = Color.White,
    primaryContainer = PeachCream,
    onPrimaryContainer = PeachDeep,
    secondary = EspressoDark,
    onSecondary = CreamIvory,
    secondaryContainer = CreamAlmond,
    onSecondaryContainer = EspressoDark,
    tertiary = HerbGreen,
    onTertiary = Color.White,
    tertiaryContainer = HerbGreenLight,
    onTertiaryContainer = Color(0xFF0A3A10),
    background = CreamIvory,
    onBackground = CocoaText,
    surface = CreamSurface,
    onSurface = CocoaText,
    surfaceVariant = CreamWarmCard,
    onSurfaceVariant = CinnamonText,
    outline = WarmOutline,
    error = ChiliRed,
    onError = Color.White,
    errorContainer = ChiliRedLight,
    onErrorContainer = ChiliRed
)

private val LajijDarkColorScheme = darkColorScheme(
    primary = SaffronGlow,
    onPrimary = Color(0xFF3E1600),
    primaryContainer = Color(0xFF703109),
    onPrimaryContainer = PeachCream,
    secondary = CreamAlmond,
    onSecondary = EspressoDark,
    secondaryContainer = EspressoElevated,
    onSecondaryContainer = CreamIvory,
    tertiary = Color(0xFF7AD67F),
    onTertiary = Color(0xFF00390C),
    background = EspressoDeep,
    onBackground = CreamIvory,
    surface = EspressoCard,
    onSurface = CreamIvory,
    surfaceVariant = EspressoElevated,
    onSurfaceVariant = Color(0xFFD4BBA9),
    outline = DarkOutline,
    error = Color(0xFFFF8A80),
    onError = Color(0xFF690005)
)

val LajijShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun LajijBakkeryTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) LajijDarkColorScheme else LajijLightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = LajijTypography,
        shapes = LajijShapes,
        content = content
    )
}
