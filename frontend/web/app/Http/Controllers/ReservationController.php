<?php

namespace App\Http\Controllers;

use App\Services\Api\ReservationService as ApiReservationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function __construct(private readonly ApiReservationService $reservationService) {
    }

    public function store(Request $request): JsonResponse {
        $validated = $request->validate([
            'tanggal' => ['required', 'date_format:Y-m-d'],
            'jam' => ['required', 'date_format:H:i'],
            'jmlTamu' => ['required', 'integer', 'min:1', 'max:12'],
            'idMeja' => ['required', 'integer', 'min:1'],
            'idKategori' => ['required', 'integer', 'min:1'],
            'metodePembayaran' => ['required', 'in:cash,qris,card,transfer,e_wallet'],
        ]);

        $cookie = (string) $request->session()->get('auth_cookie', '');
        $result = $this->reservationService->createReservation($cookie, [
            'tanggal' => $validated['tanggal'],
            'jam' => $validated['jam'],
            'jmlTamu' => (int) $validated['jmlTamu'],
            'idMeja' => (int) $validated['idMeja'],
            'idKategori' => (int) $validated['idKategori'],
            'metodePembayaran' => $validated['metodePembayaran'],
        ]);

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['message'] ?? 'Gagal membuat reservasi.',
            ], $result['status'] >= 400 ? $result['status'] : 422);
        }

        return response()->json([
            'message' => $result['message'],
            'data' => $result['data'],
        ], $result['status'] >= 200 && $result['status'] < 300 ? $result['status'] : 201);
    }

    public function verifyTableAvailability(Request $request): array {
        $validated = $request->validate([
            'date' => ['required', 'date'],
            'time' => ['required', 'date_format:H:i'],
            'table_id' => ['required', 'integer', 'min:1'],
        ]);

        $date = $validated['date'];
        $time = $validated['time'];
        $tableId = $validated['table_id'];
        $cookie = (string) $request->session()->get('auth_cookie', '');

        $isAvailable = $this->reservationService->checkAvailability($date, $time, $tableId, $cookie);

        return [
            'available' => $isAvailable,
            'message' => $isAvailable ? 'Table is available.' : 'No tables available for the selected time.',
        ];
    }

    public function tables(Request $request): array {
        $cookie = (string) $request->session()->get('auth_cookie', '');

        return [
            'data' => $this->reservationService->getTables($cookie),
        ];
    }

    public function themes(Request $request): array {
        $cookie = (string) $request->session()->get('auth_cookie', '');

        return [
            'data' => $this->reservationService->getThemes($cookie),
        ];
    }
}
