<?php

namespace App\Services\Api;

use Carbon\Carbon;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class ReservationService {
    private function backendUrl(string $path): string {
        $base = rtrim((string) config('services.backend.url'), '/');

        return $base . $path;
    }

    public function checkAvailability(string $date, string $time, int $tableId): bool {
        try {
            $isoDate = Carbon::parse($date)->utc()->format('Y-m-d\TH:i:s\Z');

            $res = Http::acceptJson()->post($this->backendUrl('/api/tables/available'), [
                'date' => $isoDate,
                'time' => $time,
                'tableId' => $tableId,
            ]);

            if ($res->failed()) {
                return false;
            }

            return $res->json('isTaken') === false;
        } catch (\Throwable) {
            return false;
        }
    }

    public function getTables(): array {
        try {
            $res = Http::acceptJson()->get($this->backendUrl('/api/tables/available'));

            if ($res->failed()) {
                return [];
            }

            $data = $res->json('data', []);

            return is_array($data) ? $data : [];
        } catch (\Throwable) {
            return [];
        }
    }
}
