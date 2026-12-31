<?php

namespace App\Http\Controllers;

use App\Services\Api\ReservationService as ApiReservationService;
use App\Support\Code128Barcode;
use App\Support\MockRestaurantData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReservationController extends Controller
{
    public function __construct(private readonly ApiReservationService $reservationService) {
    }

    public function store(Request $request): JsonResponse {
        $settings = MockRestaurantData::settings();
        $allowedSlots = MockRestaurantData::timeSlots();
        $hoursLabel = "{$settings['opensAt']}–{$settings['closesAt']} WIB";

        $validated = $request->validate([
            'tanggal' => ['required', 'date_format:Y-m-d'],
            'jam' => ['required', 'date_format:H:i', Rule::in($allowedSlots)],
            'jmlTamu' => ['required', 'integer', 'min:1', 'max:12'],
            'idMeja' => ['required', 'integer', 'min:1'],
            'idKategori' => ['required', 'integer', 'min:1'],
            'metodePembayaran' => ['required', 'in:cash,qris,card,transfer,e_wallet'],
        ], [
            'tanggal.required' => 'Tanggal reservasi wajib diisi.',
            'tanggal.date_format' => 'Format tanggal reservasi tidak valid.',
            'jam.required' => 'Jam kedatangan wajib dipilih.',
            'jam.date_format' => 'Format jam kedatangan tidak valid.',
            'jam.in' => "Jam kedatangan harus berada dalam Jam Layanan {$hoursLabel}.",
            'jmlTamu.required' => 'Jumlah tamu wajib diisi.',
            'jmlTamu.integer' => 'Jumlah tamu harus berupa angka bulat.',
            'jmlTamu.min' => 'Jumlah tamu minimal 1 orang.',
            'jmlTamu.max' => 'Jumlah tamu maksimal 12 orang.',
            'idMeja.required' => 'Silakan pilih meja terlebih dahulu.',
            'idKategori.required' => 'Silakan pilih tema sajian terlebih dahulu.',
            'metodePembayaran.required' => 'Silakan pilih metode pembayaran terlebih dahulu.',
            'metodePembayaran.in' => 'Metode pembayaran yang dipilih tidak valid.',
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

        $data = is_array($result['data'] ?? null) ? $result['data'] : [];
        $bookingCode = (string) ($data['kodeBooking'] ?? $data['reservation']['kode_booking'] ?? '');
        if ($bookingCode !== '') {
            $data['barcodeSvg'] = Code128Barcode::renderSvg($bookingCode);
        }

        return response()->json([
            'message' => $result['message'],
            'data' => $data,
        ], $result['status'] >= 200 && $result['status'] < 300 ? $result['status'] : 201);
    }

    public function verifyTableAvailability(Request $request): array {
        $settings = MockRestaurantData::settings();
        $allowedSlots = MockRestaurantData::timeSlots();
        $hoursLabel = "{$settings['opensAt']}–{$settings['closesAt']} WIB";

        $validated = $request->validate([
            'date' => ['required', 'date'],
            'time' => ['required', 'date_format:H:i', Rule::in($allowedSlots)],
            'table_id' => ['required', 'integer', 'min:1'],
        ], [
            'date.required' => 'Tanggal reservasi wajib diisi.',
            'date.date' => 'Tanggal reservasi tidak valid.',
            'time.required' => 'Jam kedatangan wajib dipilih.',
            'time.date_format' => 'Format jam kedatangan tidak valid.',
            'time.in' => "Jam kedatangan harus berada dalam Jam Layanan {$hoursLabel}.",
            'table_id.required' => 'Silakan pilih meja terlebih dahulu.',
        ]);

        $date = $validated['date'];
        $time = $validated['time'];
        $tableId = $validated['table_id'];
        $cookie = (string) $request->session()->get('auth_cookie', '');

        $isAvailable = $this->reservationService->checkAvailability($date, $time, $tableId, $cookie);

        return [
            'available' => $isAvailable,
            'message' => $isAvailable
                ? 'Meja tersedia untuk jadwal yang dipilih.'
                : 'Mohon maaf, meja tidak tersedia pada jadwal yang dipilih.',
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

    public function cancel(Request $request, string $code): JsonResponse {
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $result = $this->reservationService->cancelReservation($cookie, $code);

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['message'],
            ], $result['status'] >= 400 ? $result['status'] : 422);
        }

        return response()->json([
            'message' => $result['message'],
            'data' => $result['data'],
        ], 200);
    }
}
