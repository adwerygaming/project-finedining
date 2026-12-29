import 'package:flutter/material.dart';

import '../core/app_colors.dart';
import '../models/reservation_model.dart';
import '../models/table_model.dart';
import '../services/api_service.dart';
import 'dashboard_screen.dart';
import 'new_reservation_screen.dart';
import 'reservations_screen.dart';
import 'tables_screen.dart';

class MainShell extends StatefulWidget {
  final ApiService apiService;
  final VoidCallback onLogout;
  const MainShell({
    super.key,
    required this.apiService,
    required this.onLogout,
  });

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  // 0: Dasbor, 1: Reservasi, 2: Meja, 3: Reservasi Baru
  int _selectedIndex = 0;
  List<ReservationItem> _reservations = [];
  List<TableItem> _tables = [];
  String? _loadError;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() {
      _loadError = null;
    });

    try {
      final reservations = await widget.apiService.getReservations();
      final tables = await widget.apiService.getTables();
      if (!mounted) return;
      setState(() {
        _reservations = reservations;
        _tables = tables;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _loadError = 'Gagal memuat data: $error';
      });
    }
  }

  Future<void> _addTable(TableItem item) async {
    try {
      final addedTable = await widget.apiService.addTable(item);
      if (!mounted) return;
      setState(() => _tables.add(addedTable));
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Gagal menambahkan meja: $error')),
      );
    }
  }

  String get _breadcrumb {
    switch (_selectedIndex) {
      case 0:
        return 'Dasbor';
      case 1:
      case 3:
        return 'Reservasi';
      case 2:
        return 'Meja';
      default:
        return 'Dasbor';
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loadError != null) {
      return Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(_loadError!),
              const SizedBox(height: 12),
              ElevatedButton(
                onPressed: _loadData,
                child: const Text('Coba Lagi'),
              ),
            ],
          ),
        ),
      );
    }

    final activeNav = _selectedIndex == 3 ? 1 : _selectedIndex;

    return Scaffold(
      body: Row(
        children: [
          // Sidebar Kiri
          Container(
            width: 240,
            decoration: const BoxDecoration(
              color: AppColors.surface,
              border: Border(right: BorderSide(color: AppColors.border)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.all(20),
                  child: Row(
                    children: [
                      Container(
                        width: 38,
                        height: 38,
                        decoration: BoxDecoration(
                          color: AppColors.maroon,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(Icons.restaurant,
                            color: Colors.white, size: 20),
                      ),
                      const SizedBox(width: 8),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: const [
                          Text(
                            'Ruang Rasa',
                            style: TextStyle(
                              fontWeight: FontWeight.w700,
                              fontSize: 15,
                              color: AppColors.maroon,
                            ),
                          ),
                          Text(
                            'Pengelolaan',
                            style: TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const Padding(
                  padding: EdgeInsets.fromLTRB(20, 12, 20, 8),
                  child: Text(
                    'OPERASIONAL',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 0.8,
                      color: AppColors.textMuted,
                    ),
                  ),
                ),
                _navItem(Icons.grid_view_rounded, 'Dasbor', 0, activeNav),
                _navItem(
                    Icons.event_note_outlined, 'Reservasi', 1, activeNav),
                _navItem(
                    Icons.table_restaurant_outlined, 'Meja', 2, activeNav),
                const Spacer(),
                const Divider(color: AppColors.border, height: 1),
                const Padding(
                  padding: EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Ruang Kerja Demo',
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      SizedBox(height: 4),
                      Text(
                        'Data hanya tersimpan di peramban ini.',
                        style: TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Area Kanan (Topbar + Konten)
          Expanded(
            child: Column(
              children: [
                // Top Header Bar
                Container(
                  height: 64,
                  padding: const EdgeInsets.symmetric(horizontal: 28),
                  decoration: const BoxDecoration(
                    color: AppColors.surface,
                    border: Border(bottom: BorderSide(color: AppColors.border)),
                  ),
                  child: Row(
                    children: [
                      Text(
                        'Ruang Kerja  /  ',
                        style: const TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 13,
                        ),
                      ),
                      Text(
                        _breadcrumb,
                        style: const TextStyle(
                          color: AppColors.textPrimary,
                          fontWeight: FontWeight.w600,
                          fontSize: 13,
                        ),
                      ),
                      const Spacer(),
                      TextButton(
                        onPressed: () {},
                        child: const Text(
                          'Panduan Demo',
                          style: TextStyle(
                            color: AppColors.maroon,
                            fontWeight: FontWeight.w600,
                            fontSize: 13,
                          ),
                        ),
                      ),
                      const SizedBox(width: 16),
                      Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: const [
                          Text(
                            'Naufal',
                            style: TextStyle(
                              fontWeight: FontWeight.w700,
                              fontSize: 13,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          Text(
                            'Super Admin',
                            style: TextStyle(
                              fontSize: 11,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(width: 14),
                      OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.textPrimary,
                          side: const BorderSide(color: AppColors.border),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        onPressed: widget.onLogout,
                        child: const Text('Keluar'),
                      ),
                    ],
                  ),
                ),

                // Konten Utama
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.all(28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (_selectedIndex == 0)
                          DashboardView(
                            reservations: _reservations,
                            tables: _tables,
                            onNewReservation: () =>
                                setState(() => _selectedIndex = 3),
                            onSeeAllReservations: () =>
                                setState(() => _selectedIndex = 1),
                          )
                        else if (_selectedIndex == 1)
                          ReservationsView(
                            reservations: _reservations,
                            onNewReservation: () =>
                                setState(() => _selectedIndex = 3),
                          )
                        else if (_selectedIndex == 2)
                          TablesView(
                            tables: _tables,
                            onAddTable: _addTable,
                          )
                        else
                          NewReservationView(
                            onCancel: () => setState(() => _selectedIndex = 1),
                            onSubmit: () {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                    content:
                                        Text('Reservasi baru berhasil dibuat')),
                              );
                              setState(() => _selectedIndex = 1);
                            },
                          ),
                        const SizedBox(height: 24),
                        const Divider(color: AppColors.border),
                        const SizedBox(height: 10),
                        const Text(
                          'Rabu, 23 Desember 2026 · Waktu setempat restoran',
                          style: TextStyle(
                            fontSize: 12,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _navItem(IconData icon, String label, int index, int activeIndex) {
    final isActive = index == activeIndex;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 3),
      child: InkWell(
        borderRadius: BorderRadius.circular(8),
        onTap: () => setState(() => _selectedIndex = index),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
          decoration: BoxDecoration(
            color: isActive ? AppColors.maroonLight : Colors.transparent,
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            children: [
              Icon(
                icon,
                size: 19,
                color: isActive ? AppColors.maroon : AppColors.textSecondary,
              ),
              const SizedBox(width: 12),
              Text(
                label,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: isActive ? FontWeight.w600 : FontWeight.w500,
                  color: isActive ? AppColors.maroon : AppColors.textPrimary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
