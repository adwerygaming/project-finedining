import 'package:flutter/material.dart';

import '../core/app_colors.dart';
import '../services/api_service.dart';

class LoginPage extends StatefulWidget {
  final ApiService apiService;
  final VoidCallback onLoginSuccess;
  const LoginPage({
    super.key,
    required this.apiService,
    required this.onLoginSuccess,
  });

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _userController = TextEditingController();
  final _passController = TextEditingController();
  bool _isSubmitting = false;

  Future<void> _login() async {
    setState(() => _isSubmitting = true);
    try {
      final success = await widget.apiService.login(
        username: _userController.text,
        password: _passController.text,
      );
      if (!mounted) return;
      if (success) {
        widget.onLoginSuccess();
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  void dispose() {
    _userController.dispose();
    _passController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isWide = MediaQuery.of(context).size.width >= 800;

    final leftPanel = Container(
      color: AppColors.maroon,
      child: Stack(
        children: [
          Positioned(
            bottom: -120,
            right: -60,
            child: CustomPaint(
              size: const Size(380, 380),
              painter: _ConcentricArcsPainter(),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(40),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: const [
                    Icon(Icons.restaurant, color: Colors.white, size: 22),
                    SizedBox(width: 10),
                    Text(
                      'Ruang Rasa Restaurant',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                const Spacer(),
                const Text(
                  'RUANG KERJA STAF',
                  style: TextStyle(
                    color: Color(0xFFD8C2C8),
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    letterSpacing: 1.2,
                  ),
                ),
                const SizedBox(height: 16),
                const Text(
                  'Kelola layanan restoran\ndengan lebih mudah.',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 38,
                    height: 1.18,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 18),
                const Text(
                  'Kelola reservasi, atur tempat duduk, dan pantau ruang makan\ndari satu tempat.',
                  style: TextStyle(
                    color: Color(0xFFE6D5DA),
                    fontSize: 14,
                    height: 1.5,
                  ),
                ),
                const Spacer(),
                const Text(
                  'BP2 · Prototipe pengelolaan restoran',
                  style: TextStyle(
                    color: Color(0xFFCBB2B9),
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );

    final rightPanel = Container(
      color: AppColors.bgCream,
      alignment: Alignment.center,
      padding: const EdgeInsets.all(24),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 420),
        child: Container(
          padding: const EdgeInsets.all(32),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Masuk Staf',
                style: TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                'Khusus staf restoran. Proses masuk ini hanya simulasi.',
                style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 22),
              const Text(
                'Nama Pengguna Staf',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 6),
              TextField(controller: _userController),
              const SizedBox(height: 16),
              const Text(
                'Kata Sandi',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 6),
              TextField(
                controller: _passController,
                obscureText: true,
              ),
              const SizedBox(height: 8),
              const Text(
                'Kata sandi demo: ruangrasa123',
                style: TextStyle(fontSize: 12, color: AppColors.textMuted),
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                height: 44,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.maroon,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                    elevation: 0,
                  ),
                  onPressed: _isSubmitting ? null : _login,
                  child: const Text(
                    'Masuk',
                    style: TextStyle(fontWeight: FontWeight.w600),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              Center(
                child: TextButton(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content:
                            Text('Simulasi: Gunakan kata sandi ruangrasa123'),
                      ),
                    );
                  },
                  child: const Text(
                    'Lupa Kata Sandi',
                    style: TextStyle(
                      color: AppColors.maroon,
                      fontWeight: FontWeight.w600,
                      fontSize: 13,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );

    return Scaffold(
      body: isWide
          ? Row(
              children: [
                Expanded(child: leftPanel),
                Expanded(child: rightPanel),
              ],
            )
          : SingleChildScrollView(
              child: Column(
                children: [
                  SizedBox(height: 360, child: leftPanel),
                  rightPanel,
                ],
              ),
            ),
    );
  }
}

class _ConcentricArcsPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width * 0.5, size.height * 0.5);
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..color = Colors.white.withValues(alpha: 0.08);
    for (var r = 60.0; r <= 240.0; r += 36.0) {
      canvas.drawCircle(center, r, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
