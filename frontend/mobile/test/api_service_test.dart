import 'package:flutter_test/flutter_test.dart';

import 'package:flutter_application_2/models/reservation_model.dart';
import 'package:flutter_application_2/models/table_model.dart';
import 'package:flutter_application_2/services/api_service.dart';

void main() {
  test('reservation JSON serialization preserves API fields', () {
    const reservation = ReservationItem(
      guest: 'Maya Putri',
      dateTime: '23 Desember 2026 pukul 12:56',
      timeOnly: '12:56',
      guestCount: 2,
      tableCode: 'T01',
      status: 'Menunggu',
    );

    expect(
      ReservationItem.fromJson(reservation.toJson()).toJson(),
      reservation.toJson(),
    );
  });

  test('table JSON serialization preserves API fields', () {
    const table = TableItem(
      code: 'T06',
      area: 'VIP',
      capacity: 6,
      status: 'Tersedia',
    );

    expect(TableItem.fromJson(table.toJson()).toJson(), table.toJson());
  });

  test(
    'ApiService supports reservation and table CRUD with dummy data',
    () async {
      final service = ApiService();
      const reservation = ReservationItem(
        id: 'R100',
        guest: 'Maya Putri',
        dateTime: '23 Desember 2026 pukul 12:56',
        timeOnly: '12:56',
        guestCount: 2,
        tableCode: 'T01',
        status: 'Menunggu',
      );
      const table = TableItem(
        code: 'T06',
        area: 'VIP',
        capacity: 6,
        status: 'Tersedia',
      );

      final createdReservation = await service.createReservation(reservation);
      final reservationId = createdReservation.id!;
      expect(reservationId, isNotEmpty);
      expect(
        (await service.getReservations()).any(
          (item) => item.id == reservationId,
        ),
        isTrue,
      );
      await service.updateReservation(
        ReservationItem(
          id: reservationId,
          guest: 'Maya Putri',
          dateTime: '23 Desember 2026 pukul 12:56',
          timeOnly: '12:56',
          guestCount: 2,
          tableCode: 'T01',
          status: 'Dikonfirmasi',
        ),
      );
      expect(
        (await service.getReservations())
            .singleWhere((item) => item.id == reservationId)
            .status,
        'Dikonfirmasi',
      );
      await service.deleteReservation(reservationId);
      expect(
        (await service.getReservations()).any(
          (item) => item.id == reservationId,
        ),
        isFalse,
      );

      await service.addTable(table);
      expect(
        (await service.getTables()).any((item) => item.code == 'T06'),
        isTrue,
      );
      await service.updateTable(
        const TableItem(
          code: 'T06',
          area: 'VIP',
          capacity: 8,
          status: 'Terisi',
        ),
      );
      expect(
        (await service.getTables())
            .singleWhere((item) => item.code == 'T06')
            .capacity,
        8,
      );
      await service.deleteTable('T06');
      expect(
        (await service.getTables()).any((item) => item.code == 'T06'),
        isFalse,
      );
    },
  );
}
