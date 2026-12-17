<?php

namespace App\Http\Controllers;

use App\Services\Api\ReservationService as ApiReservationService;
use App\Services\ReservationService;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function __construct(private readonly ApiReservationService $reservationService) {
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

        $isAvailable = $this->reservationService->checkAvailability($date, $time, $tableId);

        return [
            'available' => $isAvailable,
            'message' => $isAvailable ? 'Table is available.' : 'No tables available for the selected time.',
        ];
    }

    public function tables(): array {
        return [
            'data' => $this->reservationService->getTables(),
        ];
    }
}
