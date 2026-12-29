import 'package:flutter/material.dart';

import 'core/app_colors.dart';
import 'screens/login_screen.dart';
import 'screens/main_shell.dart';
import 'services/api_service.dart';

void main() {
  runApp(const RuangRasaApp());
}

class RuangRasaApp extends StatelessWidget {
  const RuangRasaApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Ruang Rasa Restaurant',
      debugShowCheckedModeBanner: false,
      theme: AppColors.themeData,
      home: const RootSwitcher(),
    );
  }
}

class RootSwitcher extends StatefulWidget {
  const RootSwitcher({super.key});

  @override
  State<RootSwitcher> createState() => _RootSwitcherState();
}

class _RootSwitcherState extends State<RootSwitcher> {
  final ApiService _apiService = ApiService();
  bool _isLoggedIn = false;

  @override
  Widget build(BuildContext context) {
    if (!_isLoggedIn) {
      return LoginPage(
        apiService: _apiService,
        onLoginSuccess: () => setState(() => _isLoggedIn = true),
      );
    }

    return MainShell(
      apiService: _apiService,
      onLogout: () => setState(() => _isLoggedIn = false),
    );
  }
}
