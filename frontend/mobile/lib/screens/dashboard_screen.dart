import 'package:flutter/material.dart';

import '../core/app_colors.dart';
import '../models/reservation_model.dart';
import '../models/table_model.dart';
import '../widgets/common_widgets.dart';
import '../widgets/status_badge.dart';

class DashboardView extends StatelessWidget {
  final List<ReservationItem> reservations;
  final List<TableItem> tables;
  final VoidCallback onNewReservation;
  final VoidCallback onSeeAllReservations;
  const DashboardView({
    super.key,
    required this.reservations,
    required this.tables,
    required this.onNewReservation,
    required this.onSeeAllReservations,
  });

  @override
  Widget build(BuildContext context) {
    final todayReservations = reservations
        .where(
          (reservation) => reservation.dateTime.startsWith('23 Desember 2026'),
        )
        .toList();
    final upcomingReservations =
        todayReservations
            .where(
              (reservation) =>
                  reservation.status == 'Menunggu' ||
                  reservation.status == 'Sudah Check-In',
            )
            .toList()
          ..sort((first, second) => first.timeOnly.compareTo(second.timeOnly));
    final availableTableCount = tables
        .where((table) => table.status == 'Tersedia')
        .length;
    final occupiedTableCount = tables
        .where((table) => table.status == 'Terisi')
        .length;
    final occupancy = tables.isEmpty
        ? 0
        : (occupiedTableCount * 100 / tables.length).round();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        PageHeader(
          title: 'Dasbor',
          subtitle:
              'Pantau reservasi, ketersediaan meja, dan layanan restoran.',
          buttonLabel: '+ Reservasi Baru',
          onPressed: onNewReservation,
        ),
        const SizedBox(height: 22),

        // 4 Kartu KPI
        Row(
          children: [
            Expanded(
              child: KpiCard(
                label: 'Reservasi Hari Ini',
                value: '${todayReservations.length}',
                caption: 'Semua Status',
                icon: Icons.calendar_today_outlined,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: KpiCard(
                label: 'Menunggu Persetujuan',
                value:
                    '${todayReservations.where((item) => item.status == 'Menunggu').length}',
                caption: 'Semua Tanggal',
                icon: Icons.schedule,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: KpiCard(
                label: 'Meja Tersedia',
                value: '$availableTableCount',
                caption: '$occupiedTableCount meja sedang terisi',
                icon: Icons.table_restaurant_outlined,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: KpiCard(
                label: 'Pendapatan Hari Ini',
                value: 'Rp0',
                caption: 'Simulasi transaksi lunas',
                icon: Icons.payments_outlined,
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),

        // Baris Tengah: Reservasi Mendatang + Keterisian Meja
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              flex: 2,
              child: CardBox(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: const [
                            Text(
                              'Reservasi Mendatang',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            SizedBox(height: 2),
                            Text(
                              'Reservasi aktif dan yang akan datang',
                              style: TextStyle(
                                fontSize: 12,
                                color: AppColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                        const Spacer(),
                        TextButton(
                          onPressed: onSeeAllReservations,
                          child: const Text(
                            'Lihat Semua →',
                            style: TextStyle(
                              color: AppColors.maroon,
                              fontWeight: FontWeight.w600,
                              fontSize: 13,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    ...upcomingReservations.take(2).toList().asMap().entries.map((
                      entry,
                    ) {
                      final reservation = entry.value;
                      return Column(
                        children: [
                          if (entry.key > 0)
                            const Divider(color: AppColors.border, height: 24),
                          _upcomingRow(
                            reservation.guest,
                            '${reservation.dateTime} · ${reservation.guestCount} tamu · ${reservation.tableCode}',
                            reservation.status,
                          ),
                        ],
                      );
                    }),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              flex: 1,
              child: CardBox(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Keterisian Meja',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 2),
                    const Text(
                      'Status ruang makan saat ini',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 18),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.baseline,
                      textBaseline: TextBaseline.alphabetic,
                      children: [
                        Text(
                          '$occupancy%',
                          style: const TextStyle(
                            fontSize: 28,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(width: 6),
                        const Text(
                          'terisi',
                          style: TextStyle(
                            fontSize: 13,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(6),
                      child: Row(
                        children: [
                          Expanded(
                            flex: 3,
                            child: Container(
                              height: 8,
                              color: const Color(0xFF15803D),
                            ),
                          ),
                          Expanded(
                            flex: 1,
                            child: Container(
                              height: 8,
                              color: AppColors.maroon,
                            ),
                          ),
                          Expanded(
                            flex: 1,
                            child: Container(
                              height: 8,
                              color: const Color(0xFF94A3B8),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    _legendRow(
                      const Color(0xFF15803D),
                      'Tersedia',
                      '$availableTableCount',
                    ),
                    _legendRow(
                      const Color(0xFFD97706),
                      'Dipesan',
                      '${tables.where((table) => table.status == 'Dipesan').length}',
                    ),
                    _legendRow(
                      AppColors.maroon,
                      'Terisi',
                      '$occupiedTableCount',
                    ),
                    _legendRow(
                      const Color(0xFF64748B),
                      'Perawatan',
                      '${tables.where((table) => table.status == 'Perawatan').length}',
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),

        // Baris Bawah: Status Reservasi Hari Ini + Aktivitas Terbaru
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: CardBox(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Status Reservasi Hari Ini',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 14),
                    _statusCountRow(
                      'Menunggu',
                      '${todayReservations.where((item) => item.status == 'Menunggu').length}',
                    ),
                    const Divider(color: AppColors.border, height: 18),
                    _statusCountRow('Dikonfirmasi', '0'),
                    const Divider(color: AppColors.border, height: 18),
                    _statusCountRow(
                      'Sudah Check-In',
                      '${todayReservations.where((item) => item.status == 'Sudah Check-In').length}',
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: CardBox(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Aktivitas Terbaru',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 14),
                    _activityRow('Staf Masuk', '11 Desember 2026 pukul 09:08'),
                    const Divider(color: AppColors.border, height: 18),
                    _activityRow(
                      'Tamu Check-In',
                      '11 Desember 2026 pukul 08:36',
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _upcomingRow(String name, String detail, String status) {
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style:
                    const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
              ),
              const SizedBox(height: 4),
              Text(
                detail,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(width: 8),
        StatusBadge(label: status),
      ],
    );
  }

  Widget _legendRow(Color dotColor, String label, String count) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(color: dotColor, shape: BoxShape.circle),
          ),
          const SizedBox(width: 8),
          Text(
            label,
            style: const TextStyle(
              fontSize: 13,
              color: AppColors.textSecondary,
            ),
          ),
          const Spacer(),
          Text(
            count,
            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
          ),
        ],
      ),
    );
  }

  Widget _statusCountRow(String status, String count) {
    return Row(
      children: [
        StatusBadge(label: status),
        const Spacer(),
        Text(
          count,
          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
        ),
      ],
    );
  }

  Widget _activityRow(String title, String time) {
    return Row(
      children: [
        const Icon(Icons.show_chart, size: 16, color: AppColors.textSecondary),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 13),
          ),
        ),
        const SizedBox(width: 8),
        Flexible(
          child: Text(
            time,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.end,
            style:
                const TextStyle(fontSize: 12, color: AppColors.textSecondary),
          ),
        ),
      ],
    );
  }
}
