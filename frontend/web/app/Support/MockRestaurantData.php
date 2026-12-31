<?php

namespace App\Support;

class MockRestaurantData
{
    /**
     * @return array{
     *     restaurantName: string,
     *     timeZone: string,
     *     opensAt: string,
     *     closesAt: string,
     *     durationMinutes: int,
     *     cancellationMinutes: int,
     *     reservationPolicy: string,
     *     cancellationPolicy: string
     * }
     */
    public static function settings(): array
    {
        return [
            'restaurantName' => 'Restoran Ruang Rasa',
            'timeZone' => 'Asia/Jakarta',
            'opensAt' => '11:00',
            'closesAt' => '22:00',
            'durationMinutes' => 120,
            'cancellationMinutes' => 180,
            'reservationPolicy' => 'Setiap reservasi disesuaikan dengan ketersediaan meja pilihan Anda.',
            'cancellationPolicy' => 'Pembatalan dapat diajukan paling lambat tiga jam sebelum waktu kedatangan.',
        ];
    }

    /**
     * Generate continuous booking time slots covering operational hours (opensAt..closesAt).
     *
     * @return array<int, string>
     */
    public static function timeSlots(int $intervalMinutes = 30): array
    {
        $settings = self::settings();
        [$openHour, $openMin] = array_map('intval', explode(':', $settings['opensAt']));
        [$closeHour, $closeMin] = array_map('intval', explode(':', $settings['closesAt']));

        $current = ($openHour * 60) + $openMin;
        $end = ($closeHour * 60) + $closeMin;
        $slots = [];

        while ($current <= $end) {
            $slots[] = sprintf('%02d:%02d', intdiv($current, 60), $current % 60);
            $current += $intervalMinutes;
        }

        return $slots;
    }

    /**
     * @return array<int, array{id: string, area: string, capacity: int, maintenance: bool}>
     */
    public static function tables(): array
    {
        return [
            ['id' => 'T01', 'area' => 'Indoor', 'capacity' => 2, 'maintenance' => false],
            ['id' => 'T02', 'area' => 'Indoor', 'capacity' => 4, 'maintenance' => false],
            ['id' => 'T03', 'area' => 'Outdoor', 'capacity' => 4, 'maintenance' => false],
            ['id' => 'T04', 'area' => 'VIP', 'capacity' => 6, 'maintenance' => false],
            ['id' => 'T05', 'area' => 'Outdoor', 'capacity' => 2, 'maintenance' => true],
        ];
    }

    /**
     * @return array<int, array{
     *     id: string,
     *     tableId: string,
     *     guests: int,
     *     dateLabel: string,
     *     deadlineLabel: string,
     *     canCancel: bool,
     *     status: string
     * }>
     */
    public static function guestBookings(): array
    {
        return [];
    }

    /**
     * @return array<int, array{image: string, title: string, alt: string}>
     */
    public static function gallery(): array
    {
        return [
            [
                'image' => 'dining',
                'title' => 'Atmosfer Ruang Bersantap',
                'alt' => 'Ruang bersantap bernuansa kayu hangat dengan pencahayaan elegan',
            ],
            [
                'image' => 'rendang',
                'title' => 'Kurasi Dapur Nusantara',
                'alt' => 'Rendang daging pilihan disajikan dengan nasi hangat di piring keramik',
            ],
            [
                'image' => 'chicken',
                'title' => 'Sajian Panggang Pilihan',
                'alt' => 'Ayam panggang bumbu rempah disajikan bersama nasi dan sambal segar',
            ],
            [
                'image' => 'tea',
                'title' => 'Peracikan Minuman Segar',
                'alt' => 'Minuman teh lemon segar dengan irisan lemon pilihan',
            ],
        ];
    }

    /**
     * @return array<int, array{question: string, answer: string}>
     */
    public static function faqs(): array
    {
        $settings = self::settings();

        return [
            [
                'question' => 'Apakah reservasi saya langsung dikonfirmasi?',
                'answer' => 'Setelah pengajuan dan pembayaran uang muka diterima, reservasi akan berstatus Menunggu Konfirmasi hingga tim penyambutan kami memverifikasi dan mengonfirmasinya.',
            ],
            [
                'question' => 'Berapa lama durasi sesi bersantap?',
                'answer' => "Setiap sesi bersantap berlangsung selama {$settings['durationMinutes']} menit agar Anda dapat menikmati rangkaian hidangan dengan tenang. {$settings['reservationPolicy']}",
            ],
            [
                'question' => 'Kapan batas waktu pembatalan reservasi?',
                'answer' => "Pembatalan dapat dilakukan hingga {$settings['cancellationMinutes']} menit sebelum jadwal kedatangan. {$settings['cancellationPolicy']} Uang muka (DP) yang telah dibayarkan tidak dapat dikembalikan.",
            ],
            [
                'question' => 'Bagaimana ketentuan uang muka (DP) dan permintaan khusus?',
                'answer' => 'Untuk mengamankan meja dan kurasi tema sajian pilihan Anda, diperlukan uang muka sebesar 50% dari total paket. Anda dapat menambahkan catatan khusus seperti alergi makanan atau kursi bayi pada langkah pembayaran.',
            ],
            [
                'question' => 'Di mana saya dapat melihat bukti reservasi dan status konfirmasi?',
                'answer' => 'Bukti reservasi dapat langsung dicetak dari halaman konfirmasi dan dipantau kapan saja melalui Portal Pelanggan. Untuk pendaftaran akun baru, tautan verifikasi akan dikirimkan ke alamat surel terdaftar Anda.',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function bookingOptions(): array
    {
        return [
            'Baby chair' => 'Kursi Bayi',
            'Birthday' => 'Permintaan Ulang Tahun',
            'Special occasion' => 'Acara Khusus',
            'Smoke-free' => 'Area Bebas Rokok',
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function areaLabels(): array
    {
        return [
            'Indoor' => 'Ruang Utama',
            'Outdoor' => 'Teras Terbuka',
            'VIP' => 'Ruang VIP',
        ];
    }

    public static function rupiah(int $amount): string
    {
        return 'Rp' . number_format($amount, 0, ',', '.');
    }

    public static function statusLabel(string $status): string
    {
        return match ($status) {
            'Pending' => 'Menunggu Konfirmasi',
            'Confirmed' => 'Dikonfirmasi',
            'Checked-In' => 'Telah Hadir',
            'Completed' => 'Selesai',
            'Cancelled' => 'Dibatalkan',
            'Rejected' => 'Ditolak',
            'No-Show' => 'Tidak Hadir',
            default => $status,
        };
    }

    public static function statusTone(string $status): string
    {
        return match ($status) {
            'Pending' => 'badge-warning bg-amber-100 text-warning',
            'Confirmed' => 'badge-success bg-green-100 text-success',
            'Checked-In' => 'badge-info bg-blue-100 text-info',
            'Completed' => 'badge-neutral bg-stone-100 text-muted',
            'Cancelled', 'Rejected' => 'badge-error bg-red-100 text-error',
            'No-Show' => 'badge-neutral bg-stone-200 text-base-content',
            default => 'badge-neutral bg-stone-100 text-muted',
        };
    }
}
