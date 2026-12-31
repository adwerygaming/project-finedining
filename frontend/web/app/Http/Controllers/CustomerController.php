<?php

namespace App\Http\Controllers;

use App\Services\Api\ReservationService;
use App\Support\MockRestaurantData;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\View\View;

class CustomerController extends Controller
{
    public function home(Request $request, ReservationService $reservationService): View
    {
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $menuThemes = array_slice($reservationService->getThemes($cookie), 0, 2);

        return view('customer.home', [
            'settings' => MockRestaurantData::settings(),
            'menuThemes' => $menuThemes,
            'gallery' => MockRestaurantData::gallery(),
        ]);
    }

    public function about(): View
    {
        return view('customer.about', [
            'settings' => MockRestaurantData::settings(),
            'gallery' => MockRestaurantData::gallery(),
        ]);
    }

    public function tema(Request $request, ReservationService $reservationService): View
    {
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $menuThemes = $reservationService->getThemes($cookie);

        return view('customer.tema', [
            'settings' => MockRestaurantData::settings(),
            'menuThemes' => $menuThemes,
        ]);
    }

    public function temaDetail(Request $request, ReservationService $reservationService, string $id): View
    {
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $menuThemes = $reservationService->getThemes($cookie);
        $theme = collect($menuThemes)->first(
            fn (array $t): bool => (string) ($t['id_kategori'] ?? '') === $id
        );

        return view('customer.tema-detail', [
            'settings' => MockRestaurantData::settings(),
            'theme' => $theme,
        ]);
    }

    public function promotions(): View
    {
        return view('customer.promotions', [
            'settings' => MockRestaurantData::settings(),
            'items' => [],
        ]);
    }

    public function gallery(): View
    {
        return view('customer.gallery', [
            'settings' => MockRestaurantData::settings(),
            'gallery' => MockRestaurantData::gallery(),
        ]);
    }

    public function contact(): View
    {
        return view('customer.contact', [
            'settings' => MockRestaurantData::settings(),
        ]);
    }

    public function faq(): View
    {
        return view('customer.faq', [
            'settings' => MockRestaurantData::settings(),
            'faqs' => MockRestaurantData::faqs(),
        ]);
    }

    public function dashboard(Request $request, ReservationService $reservationService): View
    {
        $settings = MockRestaurantData::settings();
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $user = $request->session()->get('auth_user');

        $bookings = $this->mapUserReservations(
            $reservationService->getUserReservations($cookie),
            $settings,
            is_array($user) ? $user : null
        );

        $activeBookings = array_values(array_filter(
            $bookings,
            fn (array $b): bool => in_array($b['status'], ['Pending', 'Confirmed', 'Checked-In'], true)
        ));

        $menuThemes = $reservationService->getThemes($cookie);

        return view('customer.dashboard', [
            'settings' => $settings,
            'user' => $user,
            'bookings' => $bookings,
            'recentBookings' => array_slice($bookings, 0, 3),
            'activeCount' => count($activeBookings),
            'menuThemes' => $menuThemes,
        ]);
    }

    public function reserve(Request $request, ReservationService $reservationService): View
    {
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $availableTables = $reservationService->getTables($cookie);
        $menuThemes = $reservationService->getThemes($cookie);

        return view('customer.reserve', [
            'settings' => MockRestaurantData::settings(),
            'user' => $request->session()->get('auth_user'),
            'tables' => $availableTables,
            'timeSlots' => MockRestaurantData::timeSlots(),
            'areaLabels' => MockRestaurantData::areaLabels(),
            'bookingOptions' => MockRestaurantData::bookingOptions(),
            'menuThemes' => $menuThemes,
        ]);
    }

    public function bookings(Request $request, ReservationService $reservationService): View
    {
        $settings = MockRestaurantData::settings();
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $user = $request->session()->get('auth_user');

        $bookings = $this->mapUserReservations(
            $reservationService->getUserReservations($cookie),
            $settings,
            is_array($user) ? $user : null
        );

        return view('customer.bookings', [
            'settings' => $settings,
            'bookings' => $bookings,
        ]);
    }

    public function bookingDetail(Request $request, ReservationService $reservationService, string $code): View
    {
        $settings = MockRestaurantData::settings();
        $cookie = (string) $request->session()->get('auth_cookie', '');
        $user = $request->session()->get('auth_user');

        $raw = $reservationService->getReservationByCode($cookie, $code);
        $booking = is_array($raw)
            ? $this->mapReservation($raw, $settings, is_array($user) ? $user : null)
            : null;

        return view('customer.booking-detail', [
            'settings' => $settings,
            'booking' => $booking,
            'requestedCode' => $code,
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $rawReservations
     * @param  array<string, mixed>  $settings
     * @param  array<string, mixed>|null  $fallbackUser
     * @return array<int, array<string, mixed>>
     */
    private function mapUserReservations(array $rawReservations, array $settings, ?array $fallbackUser = null): array
    {
        return array_map(
            fn (array $row): array => $this->mapReservation($row, $settings, $fallbackUser),
            $rawReservations
        );
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, mixed>  $settings
     * @param  array<string, mixed>|null  $fallbackUser
     * @return array<string, mixed>
     */
    private function mapReservation(array $row, array $settings, ?array $fallbackUser = null): array
    {
        $timeZone = $settings['timeZone'] ?? 'Asia/Jakarta';
        $cancellationMinutes = (int) ($settings['cancellationMinutes'] ?? 180);
        $areaLabels = MockRestaurantData::areaLabels();

        $rawStatus = strtolower((string) ($row['status'] ?? 'pending'));
        $status = match ($rawStatus) {
            'pending' => 'Pending',
            'confirmed' => 'Confirmed',
            'seated' => 'Checked-In',
            'completed' => 'Completed',
            'cancelled' => 'Cancelled',
            'rejected' => 'Rejected',
            'no_show' => 'No-Show',
            default => ucfirst($rawStatus),
        };

        $dateLabel = '-';
        $scheduleText = '-';
        $deadlineLabel = '-';
        $canCancel = false;

        if (!empty($row['tgl_jam'])) {
            try {
                $startAt = Carbon::parse($row['tgl_jam'])->setTimezone($timeZone)->locale('id');
                $formattedDay = ucfirst($startAt->translatedFormat('l, j F Y'));
                $dateLabel = $formattedDay . ' · ' . $startAt->format('H:i') . ' WIB';
                $scheduleText = $formattedDay . ' pukul ' . $startAt->format('H:i') . ' WIB';

                $deadlineAt = $startAt->copy()->subMinutes($cancellationMinutes);
                $deadlineLabel = ucfirst($deadlineAt->translatedFormat('j M Y')) . ' pukul ' . $deadlineAt->format('H:i') . ' WIB';
                $canCancel = in_array($status, ['Pending', 'Confirmed'], true)
                    && Carbon::now($timeZone)->lt($deadlineAt);
            } catch (\Throwable) {
                $dateLabel = (string) $row['tgl_jam'];
                $scheduleText = $dateLabel;
            }
        }

        $table = is_array($row['table'] ?? null) ? $row['table'] : null;
        $tableNumber = (string) ($table['no_meja'] ?? $row['id_meja'] ?? '-');
        $rawZone = strtolower((string) ($table['zona'] ?? ''));
        $zoneKey = match ($rawZone) {
            'indoor' => 'Indoor',
            'outdoor' => 'Outdoor',
            'vip' => 'VIP',
            default => $rawZone !== '' ? ucfirst($rawZone) : '',
        };
        $tableAreaLabel = $zoneKey !== '' ? ($areaLabels[$zoneKey] ?? $zoneKey) : '';
        $tableCapacity = isset($table['kapasitas']) ? (int) $table['kapasitas'] : null;

        $tableMeta = array_values(array_filter([
            $tableAreaLabel !== '' ? $tableAreaLabel : null,
            $tableCapacity !== null ? "{$tableCapacity} kursi" : null,
        ]));
        $tableLabel = $tableMeta !== []
            ? "{$tableNumber} (" . implode(' · ', $tableMeta) . ')'
            : "Meja {$tableNumber}";

        $guestUser = is_array($row['user'] ?? null) ? $row['user'] : ($fallbackUser ?? []);
        $customerName = (string) ($guestUser['name'] ?? '-');
        $customerEmail = (string) ($guestUser['email'] ?? '-');

        $guests = (int) ($row['jml_tamu'] ?? 0);
        $preOrder = is_array($row['preOrder'] ?? null) ? $row['preOrder'] : null;
        $orderNo = is_string($preOrder['no_order'] ?? null) ? $preOrder['no_order'] : null;

        $rawOrderItems = is_array($preOrder['orderItems'] ?? null) ? $preOrder['orderItems'] : [];
        $themeName = null;
        $pricePerGuest = null;
        $courseOrder = ['pembuka' => 1, 'utama' => 2, 'minuman' => 3, 'penutup' => 4];
        $courseItems = [];

        foreach ($rawOrderItems as $item) {
            $menu = is_array($item['menu'] ?? null) ? $item['menu'] : null;
            if (! $menu) {
                continue;
            }

            $category = is_array($menu['category'] ?? null) ? $menu['category'] : null;
            if ($themeName === null && !empty($category['nama_kategori'])) {
                $themeName = (string) $category['nama_kategori'];
            }
            if ($pricePerGuest === null && isset($category['harga_paket'])) {
                $pricePerGuest = (int) round((float) $category['harga_paket']);
            }

            $rawCourse = strtolower((string) ($menu['course'] ?? ''));
            $courseLabel = match ($rawCourse) {
                'pembuka' => 'Pembuka',
                'utama' => 'Utama',
                'minuman' => 'Minuman',
                'penutup' => 'Penutup',
                default => ucfirst($rawCourse),
            };

            $courseItems[] = [
                'order' => $courseOrder[$rawCourse] ?? 99,
                'category' => $courseLabel,
                'name' => (string) ($menu['nama_menu'] ?? ''),
                'qty' => (int) ($item['qty'] ?? $guests),
            ];
        }

        usort($courseItems, fn (array $a, array $b): int => $a['order'] <=> $b['order']);

        $totalAmount = isset($preOrder['total_harga'])
            ? (int) round((float) $preOrder['total_harga'])
            : ($pricePerGuest !== null ? $pricePerGuest * $guests : null);

        $rawPayments = is_array($preOrder['payments'] ?? null) ? $preOrder['payments'] : [];
        $dpPayment = null;
        foreach ($rawPayments as $payment) {
            if (strtolower((string) ($payment['jenis_bayar'] ?? '')) === 'dp') {
                $dpPayment = $payment;
                break;
            }
        }
        $dpPayment ??= $rawPayments[0] ?? null;

        $dpAmount = isset($dpPayment['jml_bayar'])
            ? (int) round((float) $dpPayment['jml_bayar'])
            : ($totalAmount !== null ? (int) round($totalAmount * 0.5) : null);

        $rawMethod = strtolower((string) ($dpPayment['metode'] ?? ''));
        $paymentMethodLabel = match ($rawMethod) {
            'qris' => 'QRIS',
            'transfer' => 'Transfer Bank (VA)',
            'card' => 'Kartu Kredit / Debit',
            'cash' => 'Tunai',
            'e_wallet' => 'Dompet Digital',
            default => $rawMethod !== '' ? strtoupper($rawMethod) : '-',
        };

        $rawPayStatus = strtolower((string) ($dpPayment['status_bayar'] ?? ''));
        [$paymentStatusLabel, $paymentStatusTone] = match ($rawPayStatus) {
            'paid' => ['Lunas', 'badge-success bg-green-100 text-success'],
            'pending' => ['Menunggu Pembayaran', 'badge-warning bg-amber-100 text-warning'],
            'failed' => ['Gagal', 'badge-error bg-red-100 text-error'],
            'refunded' => ['Dikembalikan', 'badge-neutral bg-stone-100 text-muted'],
            default => ['-', 'badge-neutral bg-stone-100 text-muted'],
        };

        $rawQrCodeUrl = $dpPayment['qr_code_url'] ?? null;
        $trimmedQrCodeUrl = is_string($rawQrCodeUrl) ? trim($rawQrCodeUrl) : '';
        $qrCodeUrl = $trimmedQrCodeUrl !== '' && preg_match('#^https?://#i', $trimmedQrCodeUrl) === 1
            ? $trimmedQrCodeUrl
            : null;

        return [
            'id' => (string) ($row['kode_booking'] ?? $row['id_reservasi'] ?? ''),
            'dateLabel' => $dateLabel,
            'scheduleText' => $scheduleText,
            'tableId' => $tableNumber,
            'tableAreaLabel' => $tableAreaLabel,
            'tableCapacity' => $tableCapacity,
            'tableLabel' => $tableLabel,
            'guests' => $guests,
            'status' => $status,
            'canCancel' => $canCancel,
            'deadlineLabel' => $deadlineLabel,
            'customerName' => $customerName,
            'customerEmail' => $customerEmail,
            'themeName' => $themeName,
            'pricePerGuest' => $pricePerGuest,
            'courseItems' => $courseItems,
            'orderNo' => $orderNo,
            'totalAmount' => $totalAmount,
            'dpAmount' => $dpAmount,
            'paymentMethodLabel' => $paymentMethodLabel,
            'paymentStatusLabel' => $paymentStatusLabel,
            'paymentStatusTone' => $paymentStatusTone,
            'qrCodeUrl' => $qrCodeUrl,
        ];
    }
}
