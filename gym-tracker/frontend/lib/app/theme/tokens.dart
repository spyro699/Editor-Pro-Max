import 'package:flutter/material.dart';

/// Design tokens del sistema "Forge" (docs/06-design-system.md).
/// Fuente de la verdad de color, tipografía, espaciado, radios y motion.
abstract final class ForgeTokens {
  // ── Color · claro ──
  static const primaryLight = Color(0xFF4F46E5);
  static const onPrimaryLight = Color(0xFFFFFFFF);
  static const surfaceLight = Color(0xFFFAFAFB);
  static const surfaceContainerLight = Color(0xFFFFFFFF);
  static const surfaceContainerHighLight = Color(0xFFF4F4F6);
  static const outlineLight = Color(0xFFE4E4EA);
  static const onSurfaceLight = Color(0xFF17171C);
  static const onSurfaceVariantLight = Color(0xFF6E6E7A);
  static const successLight = Color(0xFF059669);
  static const warningLight = Color(0xFFD97706);
  static const dangerLight = Color(0xFFDC2626);
  static const prGoldLight = Color(0xFFCA8A04);

  // ── Color · oscuro (primario de diseño: 70% del uso es en gym) ──
  static const primaryDark = Color(0xFF818CF8);
  static const onPrimaryDark = Color(0xFF1E1B4B);
  static const surfaceDark = Color(0xFF0B0B0F);
  static const surfaceContainerDark = Color(0xFF16161D);
  static const surfaceContainerHighDark = Color(0xFF1F1F28);
  static const outlineDark = Color(0xFF2A2A35);
  static const onSurfaceDark = Color(0xFFF4F4F6);
  static const onSurfaceVariantDark = Color(0xFF9A9AA6);
  static const successDark = Color(0xFF34D399);
  static const warningDark = Color(0xFFFBBF24);
  static const dangerDark = Color(0xFFF87171);
  static const prGoldDark = Color(0xFFFACC15);

  // ── Espaciado (escala de 4) ──
  static const s4 = 4.0;
  static const s8 = 8.0;
  static const s12 = 12.0;
  static const s16 = 16.0;
  static const s20 = 20.0;
  static const s24 = 24.0;
  static const s32 = 32.0;
  static const s40 = 40.0;

  // ── Radios ──
  static const radiusCard = 20.0;
  static const radiusButton = 14.0;
  static const radiusSheet = 28.0;

  // ── Targets táctiles ──
  static const minTouchTarget = 48.0;
  static const workoutTouchTarget = 56.0; // pantalla de entrenamiento
  static const workoutPrimaryButton = 64.0;

  // ── Motion ──
  static const durationStandard = Duration(milliseconds: 250);
  static const durationMicro = Duration(milliseconds: 120);
  static const durationCelebration = Duration(milliseconds: 800);
  static const curveStandard = Curves.easeOutCubic;
}
