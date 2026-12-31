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

    public function checkAvailability(string $date, string $time, int $tableId, string $cookie = ''): bool {
        try {
            $isoDate = Carbon::parse($date)->utc()->format('Y-m-d\TH:i:s\Z');

            $request = Http::acceptJson();
            if ($cookie !== '') {
                $request = $request->withHeaders(['Cookie' => $cookie]);
            }

            $res = $request->post($this->backendUrl('/api/tables/available'), [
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

    public function getTables(string $cookie = ''): array {
        try {
            $request = Http::acceptJson();
            if ($cookie !== '') {
                $request = $request->withHeaders(['Cookie' => $cookie]);
            }

            $res = $request->get($this->backendUrl('/api/tables/available'));

            if ($res->failed()) {
                return [];
            }

            $data = $res->json('data', []);

            return is_array($data) ? $data : [];
        } catch (\Throwable) {
            return [];
        }
    }

    public function getThemes(string $cookie = ''): array {
        try {
            $request = Http::acceptJson();
            if ($cookie !== '') {
                $request = $request->withHeaders(['Cookie' => $cookie]);
            }

            $res = $request->get($this->backendUrl('/api/menus/themes'));

            if ($res->failed()) {
                return [];
            }

            $data = $res->json('data', []);

            return is_array($data) ? $data : [];
        } catch (\Throwable) {
            return [];
        }
    }

    public function getUserReservations(string $cookie): array {
        if ($cookie === '') {
            return [];
        }

        try {
            $res = Http::acceptJson()
                ->withHeaders(['Cookie' => $cookie])
                ->get($this->backendUrl('/api/reservations/me'));

            if ($res->failed()) {
                return [];
            }

            $data = $res->json('data', []);

            return is_array($data) ? $data : [];
        } catch (\Throwable) {
            return [];
        }
    }

    public function getReservationByCode(string $cookie, string $code): ?array {
        if ($cookie === '' || trim($code) === '') {
            return null;
        }

        try {
            $res = Http::acceptJson()
                ->withHeaders(['Cookie' => $cookie])
                ->get($this->backendUrl('/api/reservations/' . rawurlencode($code)));

            if ($res->failed()) {
                return null;
            }

            $data = $res->json('data');

            return is_array($data) ? $data : null;
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * Create a reservation and charge DP via backend POST /api/reservations.
     *
     * @param  array{tanggal: string, jam: string, jmlTamu: int, idMeja: int, idKategori: int, metodePembayaran: string}  $payload
     * @return array{ok: bool, status: int, data: ?array, message: ?string}
     */
    public function createReservation(string $cookie, array $payload): array {
        try {
            $res = Http::acceptJson()
                ->withHeaders(['Cookie' => $cookie])
                ->post($this->backendUrl('/api/reservations'), $payload);

            $json = $res->json();

            if ($res->failed()) {
                return [
                    'ok' => false,
                    'status' => $res->status(),
                    'data' => null,
                    'message' => is_array($json) && isset($json['message'])
                        ? (string) $json['message']
                        : 'Gagal membuat reservasi.',
                ];
            }

            return [
                'ok' => true,
                'status' => $res->status(),
                'data' => is_array($json['data'] ?? null) ? $json['data'] : [],
                'message' => is_array($json) && isset($json['message'])
                    ? (string) $json['message']
                    : 'Reservasi Anda berhasil dibuat.',
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 502,
                'data' => null,
                'message' => 'Gagal menghubungi layanan reservasi.',
            ];
        }
    }

    /**
     * Cancel an existing reservation via backend POST /api/reservations/{code}/cancel.
     *
     * @return array{ok: bool, status: int, data: ?array, message: string}
     */
    public function cancelReservation(string $cookie, string $code): array {
        if ($cookie === '' || trim($code) === '') {
            return [
                'ok' => false,
                'status' => 400,
                'data' => null,
                'message' => 'Kode reservasi tidak valid.',
            ];
        }

        try {
            $res = Http::acceptJson()
                ->withHeaders(['Cookie' => $cookie])
                ->post($this->backendUrl('/api/reservations/' . rawurlencode($code) . '/cancel'), []);

            $json = $res->json();
            $rawMessage = is_array($json) && isset($json['message']) ? (string) $json['message'] : '';

            if ($res->failed()) {
                return [
                    'ok' => false,
                    'status' => $res->status(),
                    'data' => null,
                    'message' => $this->localizeCancelError($res->status(), $rawMessage),
                ];
            }

            return [
                'ok' => true,
                'status' => $res->status(),
                'data' => is_array($json['data'] ?? null) ? $json['data'] : [],
                'message' => 'Reservasi Anda berhasil dibatalkan.',
            ];
        } catch (\Throwable) {
            return [
                'ok' => false,
                'status' => 502,
                'data' => null,
                'message' => 'Gagal menghubungi layanan reservasi.',
            ];
        }
    }

    private function localizeCancelError(int $status, string $message): string {
        $normalized = strtolower(trim($message));

        return match (true) {
            str_contains($normalized, 'deadline') => 'Batas waktu pembatalan telah lewat (minimal 3 jam sebelum jadwal kedatangan).',
            str_contains($normalized, 'already cancelled') => 'Reservasi ini sudah dibatalkan sebelumnya.',
            str_contains($normalized, 'cannot be cancelled') => 'Reservasi ini tidak dapat dibatalkan pada status saat ini.',
            $status === 404 => 'Reservasi tidak ditemukan.',
            $status === 403 => 'Anda tidak memiliki izin untuk membatalkan reservasi ini.',
            $status === 401 => 'Sesi Anda telah berakhir. Silakan masuk kembali.',
            default => $message !== '' ? $message : 'Gagal membatalkan reservasi. Silakan coba kembali.',
        };
    }
}
