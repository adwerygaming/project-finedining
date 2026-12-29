import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:flutter_application_2/main.dart';

void main() {
  void useDesktopViewport(WidgetTester tester) {
    tester.view.physicalSize = const Size(1440, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
  }

  testWidgets('Login opens dashboard', (WidgetTester tester) async {
    useDesktopViewport(tester);
    await tester.pumpWidget(const RuangRasaApp());

    expect(find.text('Masuk Staf'), findsOneWidget);

    await tester.tap(find.text('Masuk'));
    await tester.pumpAndSettle();

    expect(find.text('Dasbor'), findsWidgets);
  });

  testWidgets('Reservation tabs open calendar and history', (tester) async {
    useDesktopViewport(tester);
    await tester.pumpWidget(const RuangRasaApp());
    await tester.tap(find.text('Masuk'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Reservasi').first);
    await tester.pumpAndSettle();

    await tester.tap(find.text('Kalender'));
    await tester.pumpAndSettle();
    expect(find.text('23/12/2026'), findsOneWidget);

    await tester.tap(find.text('Riwayat'));
    await tester.pumpAndSettle();
    expect(find.text('Maya Putri'), findsWidgets);
  });
}
