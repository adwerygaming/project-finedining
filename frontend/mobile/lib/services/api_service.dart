import '../models/reservation_model.dart';
import '../models/table_model.dart';

class ApiService {
  final List<ReservationItem> _reservations = [
    const ReservationItem(
      id: 'R001',
      guest: 'Maya Putri',
      dateTime: '23 Desember 2026 pukul 12:56',
      timeOnly: '12:56',
      guestCount: 2,
      tableCode: 'T01',
      status: 'Menunggu',
    ),
    const ReservationItem(
      id: 'R002',
      guest: 'Dimas Rahman',
      dateTime: '23 Desember 2026 pukul 06:26',
      timeOnly: '06:26',
      guestCount: 3,
      tableCode: 'T03',
      status: 'Sudah Check-In',
    ),
    const ReservationItem(
      id: 'R003',
      guest: 'Andi Pratama',
      dateTime: '21 Desember 2026 pukul 06:56',
      timeOnly: '06:56',
      guestCount: 5,
      tableCode: 'T04',
      status: 'Selesai',
    ),
    const ReservationItem(
      id: 'R004',
      guest: 'Maya Putri',
      dateTime: '21 Desember 2026 pukul 06:56',
      timeOnly: '06:56',
      guestCount: 2,
      tableCode: 'T01',
      status: 'Dibatalkan',
    ),
    const ReservationItem(
      id: 'R005',
      guest: 'Dimas Rahman',
      dateTime: '21 Desember 2026 pukul 06:56',
      timeOnly: '06:56',
      guestCount: 3,
      tableCode: 'T03',
      status: 'Ditolak',
    ),
    const ReservationItem(
      id: 'R006',
      guest: 'Maya Putri',
      dateTime: '21 Desember 2026 pukul 05:56',
      timeOnly: '05:56',
      guestCount: 4,
      tableCode: 'T02',
      status: 'Tidak Hadir',
    ),
  ];

  final List<TableItem> _tables = [
    const TableItem(
      code: 'T01',
      area: 'Dalam Ruangan',
      capacity: 2,
      status: 'Tersedia',
    ),
    const TableItem(
      code: 'T02',
      area: 'Dalam Ruangan',
      capacity: 4,
      status: 'Tersedia',
    ),
    const TableItem(
      code: 'T03',
      area: 'Luar Ruangan',
      capacity: 4,
      status: 'Terisi',
    ),
    const TableItem(
      code: 'T04',
      area: 'VIP',
      capacity: 6,
      status: 'Tersedia',
    ),
    const TableItem(
      code: 'T05',
      area: 'Luar Ruangan',
      capacity: 2,
      status: 'Perawatan',
    ),
  ];
  var _nextReservationId = 7;

  Future<bool> login({
    required String username,
    required String password,
  }) async {
    // TODO: Hubungkan autentikasi ke endpoint API eksternal.
    return true;
  }

  Future<List<ReservationItem>> getReservations() async {
    // TODO: Ambil daftar reservasi dari endpoint API eksternal.
    return List.unmodifiable(_reservations);
  }

  Future<ReservationItem> createReservation(ReservationItem reservation) async {
    // TODO: Kirim reservasi baru ke endpoint API eksternal.
    final reservationId = reservation.id ??
        'R${(_nextReservationId++).toString().padLeft(3, '0')}';
    if (_reservations.any((item) => item.id == reservationId)) {
      throw StateError('Reservasi $reservationId sudah ada.');
    }

    final createdReservation = ReservationItem(
      id: reservationId,
      guest: reservation.guest,
      dateTime: reservation.dateTime,
      timeOnly: reservation.timeOnly,
      guestCount: reservation.guestCount,
      tableCode: reservation.tableCode,
      status: reservation.status,
    );
    _reservations.add(createdReservation);
    return createdReservation;
  }

  Future<ReservationItem> updateReservation(
    ReservationItem reservation,
  ) async {
    // TODO: Perbarui reservasi melalui endpoint API eksternal.
    final id = reservation.id;
    if (id == null) {
      throw ArgumentError('Reservasi harus memiliki ID untuk diperbarui.');
    }
    final index = _reservations.indexWhere((item) => item.id == id);
    if (index == -1) {
      throw StateError('Reservasi $id tidak ditemukan.');
    }
    _reservations[index] = reservation;
    return reservation;
  }

  Future<void> deleteReservation(String id) async {
    // TODO: Hapus reservasi melalui endpoint API eksternal.
    final index = _reservations.indexWhere((item) => item.id == id);
    if (index == -1) {
      throw StateError('Reservasi $id tidak ditemukan.');
    }
    _reservations.removeAt(index);
  }

  Future<List<TableItem>> getTables() async {
    // TODO: Ambil daftar meja dari endpoint API eksternal.
    return List.unmodifiable(_tables);
  }

  Future<TableItem> addTable(TableItem table) async {
    // TODO: Tambahkan meja melalui endpoint API eksternal.
    if (_tables.any((item) => item.code == table.code)) {
      throw StateError('Meja ${table.code} sudah ada.');
    }
    _tables.add(table);
    return table;
  }

  Future<TableItem> updateTable(TableItem table) async {
    // TODO: Perbarui meja melalui endpoint API eksternal.
    final index = _tables.indexWhere((item) => item.code == table.code);
    if (index == -1) {
      throw StateError('Meja ${table.code} tidak ditemukan.');
    }
    _tables[index] = table;
    return table;
  }

  Future<void> deleteTable(String code) async {
    // TODO: Hapus meja melalui endpoint API eksternal.
    final index = _tables.indexWhere((item) => item.code == code);
    if (index == -1) {
      throw StateError('Meja $code tidak ditemukan.');
    }
    _tables.removeAt(index);
  }
}
