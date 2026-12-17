<?php

namespace App\Services\Api;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class ReservationService {
    private function backendUrl(string $path): string {
        $base = rtrim((string) config('services.backend.url'), '/');

        return $base . $path;
    }

    public function checkAvailability(string $date, string $time, int $tableId): bool {
        $res = Http::acceptJson()->post($this->backendUrl('/api/tables/availability'), [
            'date' => $date,
            'time' => $time,
            'table_id' => $tableId,
        ]);

        if ($res->failed()) {
            return false;
        }

        if ($res->json('isTaken') === false) {
            return false;
        }

        return true;
    }
}
