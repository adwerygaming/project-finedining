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
            'restaurantName' => 'Ruang Rasa Restaurant',
            'timeZone' => 'Asia/Jakarta',
            'opensAt' => '11:00',
            'closesAt' => '22:00',
            'durationMinutes' => 120,
            'cancellationMinutes' => 180,
            'reservationPolicy' => 'Reservasi mengikuti ketersediaan meja.',
            'cancellationPolicy' => 'Batalkan setidaknya tiga jam sebelum waktu reservasi.',
        ];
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
                'title' => 'Ruang makan',
                'alt' => 'Ruang makan bernuansa kayu dengan lampu gantung yang hangat',
            ],
            [
                'image' => 'rendang',
                'title' => 'Dari dapur kami',
                'alt' => 'Rendang sapi dan nasi di piring keramik',
            ],
            [
                'image' => 'chicken',
                'title' => 'Dari panggangan',
                'alt' => 'Ayam panggang disajikan dengan nasi dan sambal',
            ],
            [
                'image' => 'tea',
                'title' => 'Segar untuk menemani hidangan',
                'alt' => 'Es teh lemon dengan irisan lemon',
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
                'answer' => 'Tidak. Permintaan berstatus Menunggu hingga staf restoran menyetujuinya.',
            ],
            [
                'question' => 'Berapa lama durasi reservasi?',
                'answer' => "{$settings['durationMinutes']} menit. {$settings['reservationPolicy']}",
            ],
            [
                'question' => 'Kapan batas waktu pembatalan?',
                'answer' => "Pembatalan dapat dilakukan hingga {$settings['cancellationMinutes']} menit sebelum waktu reservasi. {$settings['cancellationPolicy']}",
            ],
            [
                'question' => 'Bisakah saya meminta kursi bayi atau memesan menu lebih awal?',
                'answer' => 'Bisa. Tambahkan permintaan tempat duduk dan pilihan menu pada langkah Data Pemesan. Tidak ada pembayaran yang dikenakan.',
            ],
            [
                'question' => 'Apakah saya akan menerima surel?',
                'answer' => 'Prototipe ini tidak mengirim surel. Anda dapat mencetak atau menyimpan e-tiket dari halaman konfirmasi.',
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
            'Indoor' => 'Dalam Ruangan',
            'Outdoor' => 'Luar Ruangan',
            'VIP' => 'VIP',
        ];
    }

    public static function rupiah(int $amount): string
    {
        return 'Rp' . number_format($amount, 0, ',', '.');
    }

    public static function statusLabel(string $status): string
    {
        return match ($status) {
            'Pending' => 'Menunggu',
            'Confirmed' => 'Dikonfirmasi',
            'Checked-In' => 'Sudah Check-In',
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
