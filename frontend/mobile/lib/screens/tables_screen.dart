import 'package:flutter/material.dart';

import '../core/app_colors.dart';
import '../models/table_model.dart';
import '../widgets/common_widgets.dart';
import '../widgets/status_badge.dart';

class TablesView extends StatefulWidget {
  final List<TableItem> tables;
  final Future<void> Function(TableItem) onAddTable;
  const TablesView({super.key, required this.tables, required this.onAddTable});

  @override
  State<TablesView> createState() => _TablesViewState();
}

class _TablesViewState extends State<TablesView> {
  String _selectedArea = 'Semua Area';
  bool _showList = true;

  void _openAddTableModal() {
    final codeCtrl = TextEditingController();
    final capCtrl = TextEditingController(text: '2');
    String area = 'Dalam Ruangan';
    bool isMaintenance = false;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Dialog(
          backgroundColor: AppColors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Text(
                        'Tambah Meja',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const Spacer(),
                      IconButton(
                        icon: const Icon(Icons.close, size: 18),
                        onPressed: () => Navigator.pop(ctx),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Kode Meja',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 6),
                  TextField(
                    controller: codeCtrl,
                    decoration: const InputDecoration(hintText: 'Mis. T06'),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Area',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 6),
                  DropdownButtonFormField<String>(
                    initialValue: area,
                    items: const ['Dalam Ruangan', 'Luar Ruangan', 'VIP']
                        .map((a) => DropdownMenuItem(value: a, child: Text(a)))
                        .toList(),
                    onChanged: (v) => setModalState(() => area = v!),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Kapasitas',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 6),
                  TextField(
                    controller: capCtrl,
                    keyboardType: TextInputType.number,
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Checkbox(
                        value: isMaintenance,
                        activeColor: AppColors.maroon,
                        onChanged: (v) =>
                            setModalState(() => isMaintenance = v ?? false),
                      ),
                      const Text(
                        'Tandai Sedang Dalam Perawatan',
                        style: TextStyle(fontSize: 13),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.maroon,
                          foregroundColor: Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                          elevation: 0,
                        ),
                        onPressed: () async {
                          final code = codeCtrl.text.trim();
                          if (code.isNotEmpty) {
                            await widget.onAddTable(
                              TableItem(
                                code: code,
                                area: area,
                                capacity: int.tryParse(capCtrl.text) ?? 2,
                                status: isMaintenance
                                    ? 'Perawatan'
                                    : 'Tersedia',
                              ),
                            );
                          }
                          if (!ctx.mounted) return;
                          Navigator.pop(ctx);
                        },
                        child: const Text('Simpan Meja'),
                      ),
                      const SizedBox(width: 10),
                      OutlinedButton(
                        onPressed: () => Navigator.pop(ctx),
                        child: const Text('Batalkan'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final available = widget.tables.where((t) => t.status == 'Tersedia').length;
    final booked = widget.tables.where((t) => t.status == 'Dipesan').length;
    final occupied = widget.tables.where((t) => t.status == 'Terisi').length;
    final maint = widget.tables.where((t) => t.status == 'Perawatan').length;

    final filtered = _selectedArea == 'Semua Area'
        ? widget.tables
        : widget.tables.where((t) => t.area == _selectedArea).toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        PageHeader(
          title: 'Meja',
          subtitle: 'Pantau ketersediaan meja dan kelola denah restoran.',
          buttonLabel: '+ Tambah Meja',
          onPressed: _openAddTableModal,
        ),
        const SizedBox(height: 22),
        Row(
          children: [
            Expanded(child: _tableStat('Tersedia', '$available')),
            const SizedBox(width: 16),
            Expanded(child: _tableStat('Dipesan', '$booked')),
            const SizedBox(width: 16),
            Expanded(child: _tableStat('Terisi', '$occupied')),
            const SizedBox(width: 16),
            Expanded(child: _tableStat('Perawatan', '$maint')),
          ],
        ),
        const SizedBox(height: 20),
        CardBox(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  TabPill(
                    'Denah',
                    !_showList,
                    () => setState(() => _showList = false),
                  ),
                  const SizedBox(width: 8),
                  TabPill(
                    'Daftar Meja',
                    _showList,
                    () => setState(() => _showList = true),
                  ),
                  const Spacer(),
                  SizedBox(
                    width: 190,
                    child: DropdownButtonFormField<String>(
                      initialValue: _selectedArea,
                      items:
                          const [
                                'Semua Area',
                                'Dalam Ruangan',
                                'Luar Ruangan',
                                'VIP',
                              ]
                              .map(
                                (a) =>
                                    DropdownMenuItem(value: a, child: Text(a)),
                              )
                              .toList(),
                      onChanged: (v) => setState(() => _selectedArea = v!),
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
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 12,
                      ),
                      decoration: const BoxDecoration(
                        color: AppColors.bgCream,
                        borderRadius: BorderRadius.vertical(
                          top: Radius.circular(10),
                        ),
                      ),
                      child: Row(
                        children: const [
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
                              'Area ↕',
                              style: TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 12,
                              ),
                            ),
                          ),
                          Expanded(
                            flex: 1,
                            child: Text(
                              'Kapasitas ↕',
                              style: TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 12,
                              ),
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Text(
                              'Status',
                              style: TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 12,
                              ),
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Text(
                              'Tindakan',
                              style: TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 12,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    ...filtered.map(
                      (t) => Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 12,
                        ),
                        decoration: const BoxDecoration(
                          border: Border(
                            top: BorderSide(color: AppColors.border),
                          ),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              flex: 1,
                              child: Text(
                                t.code,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w600,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                            Expanded(
                              flex: 2,
                              child: Text(
                                t.area,
                                style: const TextStyle(fontSize: 13),
                              ),
                            ),
                            Expanded(
                              flex: 1,
                              child: Text(
                                '${t.capacity}',
                                style: const TextStyle(fontSize: 13),
                              ),
                            ),
                            Expanded(
                              flex: 2,
                              child: Align(
                                alignment: Alignment.centerLeft,
                                child: StatusBadge(label: t.status),
                              ),
                            ),
                            Expanded(
                              flex: 2,
                              child: Row(
                                children: [
                                  OutlinedButton(
                                    onPressed: () {},
                                    child: const Text('Ubah'),
                                  ),
                                  const SizedBox(width: 8),
                                  TextButton(
                                    onPressed: () {},
                                    child: const Text(
                                      'Hapus',
                                      style: TextStyle(color: AppColors.maroon),
                                    ),
                                  ),
                                ],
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
                    '1–${filtered.length} dari ${filtered.length}',
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const Spacer(),
                  OutlinedButton(
                    onPressed: () {},
                    child: const Text('Sebelumnya'),
                  ),
                  const SizedBox(width: 8),
                  OutlinedButton(
                    onPressed: () {},
                    child: const Text('Berikutnya'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _tableStat(String status, String count) {
    return CardBox(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          StatusBadge(label: status),
          const SizedBox(height: 12),
          Text(
            count,
            style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700),
          ),
        ],
      ),
    );
  }
}
