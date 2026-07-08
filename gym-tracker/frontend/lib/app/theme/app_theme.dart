import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'tokens.dart';

/// ThemeData Material 3 (claro y oscuro) construido desde los tokens Forge.
abstract final class AppTheme {
  static ThemeData light() => _build(Brightness.light);
  static ThemeData dark() => _build(Brightness.dark);

  static ThemeData _build(Brightness brightness) {
    final isDark = brightness == Brightness.dark;

    final colorScheme = ColorScheme.fromSeed(
      seedColor: ForgeTokens.primaryLight,
      brightness: brightness,
    ).copyWith(
      primary: isDark ? ForgeTokens.primaryDark : ForgeTokens.primaryLight,
      onPrimary: isDark ? ForgeTokens.onPrimaryDark : ForgeTokens.onPrimaryLight,
      surface: isDark ? ForgeTokens.surfaceDark : ForgeTokens.surfaceLight,
      surfaceContainer:
          isDark ? ForgeTokens.surfaceContainerDark : ForgeTokens.surfaceContainerLight,
      surfaceContainerHigh:
          isDark ? ForgeTokens.surfaceContainerHighDark : ForgeTokens.surfaceContainerHighLight,
      outline: isDark ? ForgeTokens.outlineDark : ForgeTokens.outlineLight,
      onSurface: isDark ? ForgeTokens.onSurfaceDark : ForgeTokens.onSurfaceLight,
      onSurfaceVariant:
          isDark ? ForgeTokens.onSurfaceVariantDark : ForgeTokens.onSurfaceVariantLight,
      error: isDark ? ForgeTokens.dangerDark : ForgeTokens.dangerLight,
    );

    final baseText = GoogleFonts.interTextTheme(
      isDark ? ThemeData.dark().textTheme : ThemeData.light().textTheme,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: colorScheme.surface,
      textTheme: baseText.copyWith(
        // Números héroe (peso, timer): tabulares para que no "bailen" los dígitos.
        displaySmall: GoogleFonts.interTight(
          fontSize: 32,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.32,
          fontFeatures: const [FontFeature.tabularFigures()],
        ),
        headlineSmall: GoogleFonts.interTight(fontSize: 24, fontWeight: FontWeight.w700),
        titleMedium: GoogleFonts.inter(fontSize: 17, fontWeight: FontWeight.w600),
        bodyMedium: GoogleFonts.inter(fontSize: 15, height: 1.5),
        labelSmall: GoogleFonts.inter(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.72,
        ),
      ),
      cardTheme: CardTheme(
        elevation: 0,
        color: colorScheme.surfaceContainer,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(ForgeTokens.radiusCard),
          side: BorderSide(color: colorScheme.outline),
        ),
        margin: EdgeInsets.zero,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size.fromHeight(ForgeTokens.workoutTouchTarget),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(ForgeTokens.radiusButton),
          ),
          textStyle: GoogleFonts.inter(fontSize: 17, fontWeight: FontWeight.w600),
        ),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: colorScheme.surfaceContainerHigh,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(ForgeTokens.radiusSheet)),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: colorScheme.surfaceContainer,
        indicatorColor: colorScheme.primary.withValues(alpha: 0.14),
        height: 68,
      ),
    );
  }
}

/// Colores semánticos que no forman parte del ColorScheme M3.
extension ForgeColors on ColorScheme {
  bool get _dark => brightness == Brightness.dark;
  Color get success => _dark ? ForgeTokens.successDark : ForgeTokens.successLight;
  Color get warning => _dark ? ForgeTokens.warningDark : ForgeTokens.warningLight;

  /// Dorado reservado EXCLUSIVAMENTE a récords personales y logros.
  Color get prGold => _dark ? ForgeTokens.prGoldDark : ForgeTokens.prGoldLight;
}
