import 'package:flutter/material.dart';

class AppColors {
  static const maroon = Color(0xFF5A1D2E);
  static const maroonLight = Color(0xFFF3E8EB);
  static const bgCream = Color(0xFFF9F5F2);
  static const surface = Color(0xFFFFFFFF);
  static const border = Color(0xFFE5DDD8);
  static const textPrimary = Color(0xFF211B1D);
  static const textSecondary = Color(0xFF6B6063);
  static const textMuted = Color(0xFF8C8184);

  static const blueBg = Color(0xFFE8F1FE);
  static const blueFg = Color(0xFF2563EB);
  static const amberBg = Color(0xFFFEF3C7);
  static const amberFg = Color(0xFFB45309);
  static const greenBg = Color(0xFFDCFCE7);
  static const greenFg = Color(0xFF15803D);
  static const redBg = Color(0xFFFEE2E2);
  static const redFg = Color(0xFFB91C1C);
  static const greyBg = Color(0xFFF1F5F9);
  static const greyFg = Color(0xFF475569);

  static ThemeData get themeData => ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: bgCream,
        colorScheme: ColorScheme.fromSeed(
          seedColor: maroon,
          primary: maroon,
          surface: surface,
        ),
        fontFamily: 'Inter',
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: surface,
          contentPadding:
              const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8),
            borderSide: const BorderSide(color: border),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8),
            borderSide: const BorderSide(color: border),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8),
            borderSide: const BorderSide(color: maroon, width: 1.5),
          ),
        ),
      );
}
