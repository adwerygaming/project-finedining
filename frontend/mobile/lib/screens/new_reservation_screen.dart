import 'package:flutter/material.dart';

import '../core/app_colors.dart';
import '../widgets/common_widgets.dart';

class NewReservationView extends StatefulWidget {
  final VoidCallback onCancel;
  final VoidCallback onSubmit;
  const NewReservationView({
    super.key,
    required this.onCancel,
    required this.onSubmit,
  });

  @override
  State<NewReservationView> createState() => _NewReservationViewState();
}

class _NewReservationViewState extends State<NewReservationView> {
  bool _walkIn = false;
  String? _selectedGuest;
  String? _selectedTable;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Reservasi Baru',
          style: TextStyle(fontSize: 28, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 4),
        const Text(
          'Pesan meja untuk tamu terdaftar atau tempatkan tamu tanpa reservasi.',
          style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
        ),
        const SizedBox(height: 20),
        CardBox(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Checkbox(
                    value: _walkIn,
                    activeColor: AppColors.maroon,
                    onChanged: (v) => setState(() => _walkIn = v ?? false),
                  ),
                  const Text(
                    'Tamu Tanpa Reservasi · Tempatkan Sekarang',
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Akun Tamu',
                            style: TextStyle(
                                fontSize: 13, fontWeight: FontWeight.w600)),
                        const SizedBox(height: 6),
                        DropdownButtonFormField<String>(
                          initialValue: _selectedGuest,
                          hint: const Text('Pilih tamu'),
                          items: const [
                            'Maya Putri',
                            'Dimas Rahman',
                            'Andi Pratama',
                          ]
                              .map((g) =>
                                  DropdownMenuItem(value: g, child: Text(g)))
                              .toList(),
                          onChanged: (v) => setState(() => _selectedGuest = v),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Jumlah Tamu',
                            style: TextStyle(
                                fontSize: 13, fontWeight: FontWeight.w600)),
                        const SizedBox(height: 6),
                        TextField(
                          controller: TextEditingController(text: '2'),
                          keyboardType: TextInputType.number,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Tanggal Reservasi',
                            style: TextStyle(
                                fontSize: 13, fontWeight: FontWeight.w600)),
                        const SizedBox(height: 6),
                        TextField(
                          readOnly: true,
                          controller:
                              TextEditingController(text: '23/12/2026'),
                          decoration: const InputDecoration(
                            suffixIcon:
                                Icon(Icons.calendar_today_outlined, size: 18),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: const [
                        Text('Waktu Reservasi',
                            style: TextStyle(
                                fontSize: 13, fontWeight: FontWeight.w600)),
                        SizedBox(height: 6),
                        TextField(
                          decoration: InputDecoration(hintText: '19:00'),
                        ),
                        SizedBox(height: 4),
                        Text('Asia/Jakarta',
                            style: TextStyle(
                                fontSize: 12, color: AppColors.textSecondary)),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              const Text('Meja',
                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              DropdownButtonFormField<String>(
                initialValue: _selectedTable,
                hint: const Text('Pilih meja'),
                items: const ['T01 (2 kursi)', 'T02 (4 kursi)', 'T04 (6 kursi)']
                    .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                    .toList(),
                onChanged: (v) => setState(() => _selectedTable = v),
              ),
              const SizedBox(height: 4),
              const Text('3 meja sesuai',
                  style:
                      TextStyle(fontSize: 12, color: AppColors.textSecondary)),
              const SizedBox(height: 16),
              const Text('Permintaan Khusus',
                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              const TextField(maxLines: 3),
              const SizedBox(height: 20),
              Row(
                children: [
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.maroon,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 20, vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                      elevation: 0,
                    ),
                    onPressed: widget.onSubmit,
                    child: const Text('Buat Reservasi',
                        style: TextStyle(fontWeight: FontWeight.w600)),
                  ),
                  const SizedBox(width: 10),
                  OutlinedButton(
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 20, vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                    ),
                    onPressed: widget.onCancel,
                    child: const Text('Batalkan'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}
