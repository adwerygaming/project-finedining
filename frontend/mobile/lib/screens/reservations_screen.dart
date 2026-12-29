import 'package:flutter/material.dart';

import '../core/app_colors.dart';
import '../models/reservation_model.dart';
import '../widgets/common_widgets.dart';
import '../widgets/status_badge.dart';

class ReservationsView extends StatefulWidget {
  final List<ReservationItem> reservations;
  final VoidCallback onNewReservation;
  const ReservationsView({
    super.key,
    required this.reservations,
    required this.onNewReservation,
  });

  @override
  State<ReservationsView> createState() => _ReservationsViewState();
}

class _ReservationsViewState extends State<ReservationsView> {
  // 0: Daftar, 1: Kalender, 2: Riwayat
  int _tabIndex = 0;
  String _selectedStatus = 'Semua Status';
  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    final sourceList = _tabIndex == 2
        ? widget.reservations
              .where(
                (e) =>
                    e.status == 'Selesai' ||
                    e.status == 'Dibatalkan' ||
                    e.status == 'Ditolak' ||
                    e.status == 'Tidak Hadir',
              )
              .toList()
        : widget.reservations;

    final filtered = sourceList.where((e) {
      final matchesStatus =
          _selectedStatus == 'Semua Status' || e.status == _selectedStatus;
      final q = _searchQuery.toLowerCase();
      final matchesQuery =
          q.isEmpty ||
          e.guest.toLowerCase().contains(q) ||
          e.tableCode.toLowerCase().contains(q);
      return matchesStatus && matchesQuery;
    }).toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        PageHeader(
          title: 'Reservasi',
          subtitle: 'Rencanakan layanan dan kelola setiap tahap reservasi.',
          buttonLabel: '+ Reservasi Baru',
          onPressed: widget.onNewReservation,
        ),
        const SizedBox(height: 22),
        CardBox(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Sub-tabs: Daftar / Kalender / Riwayat
              Wrap(
                spacing: 8,
                children: [
                  TabPill(
                    'Daftar',
                    _tabIndex == 0,
                    () => setState(() => _tabIndex = 0),
                  ),
                  TabPill(
                    'Kalender',
                    _tabIndex == 1,
                    () => setState(() => _tabIndex = 1),
                  ),
                  TabPill(
                    'Riwayat',
                    _tabIndex == 2,
                    () => setState(() => _tabIndex = 2),
                  ),
                ],
              ),
              const SizedBox(height: 18),

              // Filter Pencarian & Status
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(
                    flex: 3,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Cari Reservasi',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 6),
                        TextField(
                          onChanged: (v) => setState(() => _searchQuery = v),
                          decoration: const InputDecoration(
                            hintText: 'Tamu, meja, atau ID pemesanan',
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    flex: 1,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Status',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 6),
                        DropdownButtonFormField<String>(
                          isExpanded: true,
                          initialValue: _selectedStatus,
                          items:
                              const [
                                    'Semua Status',
                                    'Menunggu',
                                    'Sudah Check-In',
                                    'Selesai',
                                    'Dibatalkan',
                                    'Ditolak',
                                    'Tidak Hadir',
                                  ]
                                  .map(
                                    (s) => DropdownMenuItem(
                                      value: s,
                                      child: Text(s),
                                    ),
                                  )
                                  .toList(),
                          onChanged: (v) =>
                              setState(() => _selectedStatus = v!),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),

              if (_tabIndex == 1)
                _buildCalendarView()
              else
                _buildTable(filtered),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildCalendarView() {
    final activeReservations =
        widget.reservations
            .where(
              (reservation) =>
                  reservation.status == 'Menunggu' ||
                  reservation.status == 'Sudah Check-In',
            )
            .toList()
          ..sort((first, second) => first.timeOnly.compareTo(second.timeOnly));

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Tanggal Kalender',
          style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 6),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            OutlinedButton(
              onPressed: () {},
              child: const Text('Hari Sebelumnya'),
            ),
            SizedBox(
              width: 220,
              child: TextField(
                readOnly: true,
                controller: TextEditingController(text: '23/12/2026'),
                decoration: const InputDecoration(
                  suffixIcon: Icon(Icons.calendar_today_outlined, size: 18),
                ),
              ),
            ),
            OutlinedButton(
              onPressed: () {},
              child: const Text('Hari Berikutnya'),
            ),
            TextButton(
              onPressed: () {},
              child: const Text(
                'Hari Ini',
                style: TextStyle(
                  color: AppColors.maroon,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 18),
        Container(
          decoration: BoxDecoration(
            border: Border.all(color: AppColors.border),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Column(
            children: List.generate(activeReservations.length, (index) {
              final reservation = activeReservations[index];
              return Column(
                children: [
                  if (index > 0)
                    const Divider(color: AppColors.border, height: 1),
                  _calendarRow(
                    reservation.timeOnly,
                    '${reservation.guest} · ${reservation.tableCode}',
                    reservation.status,
                  ),
                ],
              );
            }),
          ),
        ),
      ],
    );
  }

  Widget _calendarRow(String time, String title, String status) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      child: Row(
        children: [
          Text(
            time,
            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
          ),
          const SizedBox(width: 14),
          Text(
            title,
            style: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 13,
              color: AppColors.maroon,
            ),
          ),
          const SizedBox(width: 12),
          StatusBadge(label: status),
        ],
      ),
    );
  }

  Widget _buildTable(List<ReservationItem> list) {
    return Column(
      children: [
        Container(
          decoration: BoxDecoration(
            border: Border.all(color: AppColors.border),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Column(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 12,
                ),
                decoration: const BoxDecoration(
                  color: AppColors.bgCream,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(10)),
                ),
                child: Row(
                  children: const [
                    Expanded(
                      flex: 2,
                      child: Text(
                        'Tamu ↕',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ),
                    Expanded(
                      flex: 3,
                      child: Text(
                        'Tanggal & Waktu ↕',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ),
                    Expanded(
                      flex: 1,
                      child: Text(
                        'Jumlah Tamu ↕',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ),
                    Expanded(
                      flex: 1,
                      child: Text(
                        'Meja ↕',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ),
                    Expanded(
                      flex: 2,
                      child: Text(
                        'Status ↕',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              ...list.map(
                (item) => Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  decoration: const BoxDecoration(
                    border: Border(top: BorderSide(color: AppColors.border)),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        flex: 2,
                        child: Text(
                          item.guest,
                          style: const TextStyle(
                            fontWeight: FontWeight.w600,
                            fontSize: 13,
                            color: AppColors.maroon,
                          ),
                        ),
                      ),
                      Expanded(
                        flex: 3,
                        child: Text(
                          item.dateTime,
                          style: const TextStyle(fontSize: 13),
                        ),
                      ),
                      Expanded(
                        flex: 1,
                        child: Text(
                          '${item.guestCount}',
                          style: const TextStyle(fontSize: 13),
                        ),
                      ),
                      Expanded(
                        flex: 1,
                        child: Text(
                          item.tableCode,
                          style: const TextStyle(fontSize: 13),
                        ),
                      ),
                      Expanded(
                        flex: 2,
                        child: Align(
                          alignment: Alignment.centerLeft,
                          child: StatusBadge(label: item.status),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Text(
              '1–${list.length} dari ${list.length}',
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
            const Spacer(),
            OutlinedButton(onPressed: () {}, child: const Text('Sebelumnya')),
            const SizedBox(width: 8),
            OutlinedButton(onPressed: () {}, child: const Text('Berikutnya')),
          ],
        ),
      ],
    );
  }
}
