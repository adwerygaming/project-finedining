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

        $bookings = $this->mapUserReservations(
            $reservationService->getUserReservations($cookie),
            $settings
        );

        $activeBookings = array_values(array_filter(
            $bookings,
            fn (array $b): bool => in_array($b['status'], ['Pending', 'Confirmed', 'Checked-In'], true)
        ));

        $menuThemes = $reservationService->getThemes($cookie);

        return view('customer.dashboard', [
            'settings' => $settings,
            'user' => $request->session()->get('auth_user'),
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
            'areaLabels' => MockRestaurantData::areaLabels(),
            'bookingOptions' => MockRestaurantData::bookingOptions(),
            'menuThemes' => $menuThemes,
        ]);
    }

    public function bookings(Request $request, ReservationService $reservationService): View
    {
        $settings = MockRestaurantData::settings();
        $cookie = (string) $request->session()->get('auth_cookie', '');

        $bookings = $this->mapUserReservations(
            $reservationService->getUserReservations($cookie),
            $settings
        );

        return view('customer.bookings', [
            'settings' => $settings,
            'bookings' => $bookings,
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $rawReservations
     * @param  array<string, mixed>  $settings
     * @return array<int, array<string, mixed>>
     */
    private function mapUserReservations(array $rawReservations, array $settings): array
    {
        $timeZone = $settings['timeZone'] ?? 'Asia/Jakarta';
        $cancellationMinutes = (int) ($settings['cancellationMinutes'] ?? 120);

        return array_map(function (array $row) use ($timeZone, $cancellationMinutes): array {
            $rawStatus = strtolower((string) ($row['status'] ?? 'pending'));
            $status = match ($rawStatus) {
                'pending' => 'Pending',
                'confirmed' => 'Confirmed',
                'seated' => 'Checked-In',
                'completed' => 'Completed',
                'cancelled' => 'Cancelled',
                'no_show' => 'No-Show',
                default => ucfirst($rawStatus),
            };

            $dateLabel = '-';
            $deadlineLabel = '-';
            $canCancel = false;

            if (!empty($row['tgl_jam'])) {
                try {
                    $startAt = Carbon::parse($row['tgl_jam'])->setTimezone($timeZone)->locale('id');
                    $dateLabel = ucfirst($startAt->translatedFormat('l, j F Y')) . ' · ' . $startAt->format('H:i');

                    $deadlineAt = $startAt->copy()->subMinutes($cancellationMinutes);
                    $deadlineLabel = ucfirst($deadlineAt->translatedFormat('j M Y')) . ' pukul ' . $deadlineAt->format('H:i');
                    $canCancel = in_array($status, ['Pending', 'Confirmed'], true)
                        && Carbon::now($timeZone)->lt($deadlineAt);
                } catch (\Throwable) {
                    $dateLabel = (string) $row['tgl_jam'];
                }
            }

            return [
                'id' => (string) ($row['kode_booking'] ?? $row['id_reservasi'] ?? ''),
                'dateLabel' => $dateLabel,
                'tableId' => $row['id_meja'] ?? '-',
                'guests' => (int) ($row['jml_tamu'] ?? 0),
                'status' => $status,
                'canCancel' => $canCancel,
                'deadlineLabel' => $deadlineLabel,
            ];
        }, $rawReservations);
    }
}
