<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CustomerPagesTest extends TestCase
{
    public function test_public_and_customer_pages_render_without_authentication(): void
    {
        $routes = [
            '/',
            '/about',
            '/tema',
            '/tema/M01',
            '/promotions',
            '/gallery',
            '/contact',
            '/faq',
            '/customer/reserve',
            '/customer/bookings',
        ];

        foreach ($routes as $uri) {
            $response = $this->get($uri);
            $response->assertOk();
        }
    }

    public function test_bookings_page_shows_empty_state_when_no_bookings(): void
    {
        $response = $this->get('/customer/bookings');

        $response->assertOk();
        $response->assertSee('Belum ada reservasi tersimpan');
        $response->assertSee('Reservasi Meja');
    }

    public function test_home_page_contains_hero_and_featured_themes(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/menus/themes' => Http::response([
                'data' => [
                    [
                        'id_kategori' => 1,
                        'nama_kategori' => 'Fine Dining Nusantara',
                        'deskripsi' => 'Sajian modern cita rasa Nusantara.',
                        'harga_paket' => '450000.00',
                        'menus' => [
                            [
                                'id_menu' => 10,
                                'nama_menu' => 'Sate Lilit Tuna',
                                'course' => 'pembuka',
                                'tersedia' => true,
                                'id_kategori' => 1,
                            ],
                        ],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('id="home-hero"', false);
        $response->assertSee('Hidangan istimewa.');
        $response->assertSee('Fine Dining Nusantara');
        $response->assertSee('Rp450.000 / tamu');
        $response->assertSee('Sate Lilit Tuna');
    }

    public function test_tema_detail_handles_unknown_theme(): void
    {
        $response = $this->get('/tema/UNKNOWN');

        $response->assertOk();
        $response->assertSee('Tema tidak ditemukan');
    }

    public function test_reserve_page_renders_new_six_step_flow_and_autofills_user(): void
    {
        $response = $this->withSession([
            'auth_user' => [
                'id' => 'usr_123',
                'name' => 'Budi Santoso',
                'email' => 'budi@example.com',
            ],
        ])->get('/customer/reserve');

        $response->assertOk();
        $response->assertSee('1. Data Customer');
        $response->assertSee('2. Detail Reservasi');
        $response->assertSee('3. Pilih Meja');
        $response->assertSee('4. Pemilihan Tema Makanan');
        $response->assertSee('5. Pembayaran (DP 50%)');
        $response->assertSee('Bukti Reservasi · Receipt');
        $response->assertSee('Tema Nusantara Klasik');
        $response->assertSee('value="Budi Santoso"', false);
        $response->assertSee('value="budi@example.com"', false);
        $response->assertSee('data-field-error="wizard-name"', false);
        $response->assertSee('data-field-error="wizard-email"', false);
        $response->assertSee('data-field-error="wizard-phone"', false);
        $response->assertDontSee('Pilihan Menu Awal');
    }

    public function test_reserve_page_renders_available_tables_from_backend_api(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/tables/available' => Http::response([
                'data' => [
                    [
                        'id_meja' => 12,
                        'no_meja' => 'V02',
                        'kapasitas' => 6,
                        'zona' => 'vip',
                        'status' => 'available',
                    ],
                    [
                        'id_meja' => 15,
                        'no_meja' => 'I04',
                        'kapasitas' => 4,
                        'zona' => 'indoor',
                        'status' => 'available',
                    ],
                ],
            ], 200),
        ]);

        $response = $this->get('/customer/reserve');

        $response->assertOk();
        $response->assertSee('data-table-group="VIP"', false);
        $response->assertSee('data-table-group="Indoor"', false);
        $response->assertSee('V02');
        $response->assertSee('6 tamu');
        $response->assertDontSee('Meja V02');
        $response->assertSee('data-table-id="12"', false);
        $response->assertSee('data-table-area="VIP"', false);
        $response->assertSee('data-table-capacity="6"', false);
        $response->assertSee('I04');
        $response->assertSee('4 tamu');
        $response->assertDontSee('Meja I04');
        $response->assertDontSee('Tersedia');
        $response->assertSee('<svg', false);
        $response->assertSee('data-table-id="15"', false);
        $response->assertSee('data-table-area="Indoor"', false);
    }

    public function test_check_availability_endpoint_returns_true_when_table_is_not_taken(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/tables/available' => Http::response([
                'isTaken' => false,
            ], 200),
        ]);

        $response = $this->postJson('/customer/reserve/check-availability', [
            'date' => '2026-12-20',
            'time' => '19:00',
            'table_id' => 12,
        ]);

        $response->assertOk()->assertJson([
            'available' => true,
        ]);

        Http::assertSent(function ($request) {
            return $request->url() === 'http://backend.test/api/tables/available'
                && $request['tableId'] === 12
                && $request['time'] === '19:00'
                && is_string($request['date'])
                && str_ends_with($request['date'], 'Z');
        });
    }

    public function test_check_availability_endpoint_returns_false_when_table_is_taken(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/tables/available' => Http::response([
                'isTaken' => true,
            ], 200),
        ]);

        $response = $this->postJson('/customer/reserve/check-availability', [
            'date' => '2026-12-20',
            'time' => '19:00',
            'table_id' => 12,
        ]);

        $response->assertOk()->assertJson([
            'available' => false,
        ]);
    }

    public function test_reserve_tables_endpoint_returns_available_tables(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/tables/available' => Http::response([
                'data' => [
                    [
                        'id_meja' => 3,
                        'no_meja' => 'O01',
                        'kapasitas' => 2,
                        'zona' => 'outdoor',
                        'status' => 'available',
                    ],
                ],
            ], 200),
        ]);

        $response = $this->getJson('/customer/reserve/tables');

        $response->assertOk()->assertJson([
            'data' => [
                [
                    'id_meja' => 3,
                    'no_meja' => 'O01',
                    'kapasitas' => 2,
                    'zona' => 'outdoor',
                    'status' => 'available',
                ],
            ],
        ]);
    }

    public function test_reserve_store_forwards_payload_and_cookie_to_backend_reservations_api(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
            ], 200),
            'http://backend.test/api/reservations' => Http::response([
                'message' => 'Reservation created',
                'data' => [
                    'reservation' => [
                        'id_reservasi' => 42,
                        'kode_booking' => 'RSV-20260323-001',
                        'jml_tamu' => 4,
                        'status' => 'pending',
                        'id_meja' => 12,
                    ],
                    'kodeBooking' => 'RSV-20260323-001',
                    'totalPaket' => 1800000,
                    'dpAmount' => 900000,
                    'metodePembayaran' => 'qris',
                    'qrCodeUrl' => 'https://api.sandbox.midtrans.com/v2/qris/test/qr-code',
                ],
            ], 201),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
        ])->postJson('/customer/reserve', [
            'tanggal' => '2026-03-23',
            'jam' => '19:00',
            'jmlTamu' => 4,
            'idMeja' => 12,
            'idKategori' => 2,
            'metodePembayaran' => 'qris',
        ]);

        $response->assertCreated()->assertJson([
            'message' => 'Reservation created',
            'data' => [
                'kodeBooking' => 'RSV-20260323-001',
                'totalPaket' => 1800000,
                'dpAmount' => 900000,
                'metodePembayaran' => 'qris',
                'qrCodeUrl' => 'https://api.sandbox.midtrans.com/v2/qris/test/qr-code',
            ],
        ]);

        Http::assertSent(function ($request) {
            return $request->url() === 'http://backend.test/api/reservations'
                && $request->hasHeader('Cookie', 'better-auth.session_token=abc123')
                && $request['tanggal'] === '2026-03-23'
                && $request['jam'] === '19:00'
                && $request['jmlTamu'] === 4
                && $request['idMeja'] === 12
                && $request['idKategori'] === 2
                && $request['metodePembayaran'] === 'qris';
        });
    }

    public function test_dashboard_renders_user_reservations_and_menu_themes_from_backend_api(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com', 'emailVerified' => true],
            ], 200),
            'http://backend.test/api/reservations/me' => Http::response([
                'data' => [
                    [
                        'id_reservasi' => 42,
                        'kode_booking' => 'RSV-20260323-001',
                        'tgl_jam' => '2026-12-25T12:00:00.000Z',
                        'jml_tamu' => 4,
                        'status' => 'confirmed',
                        'user_id' => 'user-1',
                        'id_meja' => 12,
                    ],
                ],
            ], 200),
            'http://backend.test/api/menus/themes' => Http::response([
                'data' => [
                    [
                        'id_kategori' => 1,
                        'nama_kategori' => 'Fine Dining Nusantara',
                        'deskripsi' => 'Sajian modern cita rasa Nusantara.',
                        'harga_paket' => '450000.00',
                        'menus' => [
                            [
                                'id_menu' => 10,
                                'nama_menu' => 'Sate Lilit Tuna',
                                'course' => 'pembuka',
                                'tersedia' => true,
                                'id_kategori' => 1,
                            ],
                        ],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com', 'emailVerified' => true],
        ])->get('/customer');

        $response->assertOk();
        $response->assertSee('Jam Layanan 11:00–22:00');
        $response->assertSee('1 Aktif');
        $response->assertSee('RSV-20260323-001');
        $response->assertSee('Meja 12 · 4 tamu');
        $response->assertSee('Dikonfirmasi');
        $response->assertSee('Fine Dining Nusantara');
        $response->assertSee('Rp450.000 / tamu');
        $response->assertSee('Sate Lilit Tuna');
        $response->assertDontSee('Total Riwayat Reservasi');

        Http::assertSent(function ($request) {
            return $request->url() === 'http://backend.test/api/reservations/me'
                && $request->hasHeader('Cookie', 'better-auth.session_token=abc123');
        });
        Http::assertSent(function ($request) {
            return $request->url() === 'http://backend.test/api/menus/themes'
                && $request->hasHeader('Cookie', 'better-auth.session_token=abc123');
        });
    }

    public function test_dashboard_renders_empty_states_when_backend_returns_empty_lists(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
            ], 200),
            'http://backend.test/api/reservations/me' => Http::response(['data' => []], 200),
            'http://backend.test/api/menus/themes' => Http::response(['data' => []], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
        ])->get('/customer');

        $response->assertOk();
        $response->assertSee('0 Aktif');
        $response->assertSee('Belum ada reservasi tersimpan');
        $response->assertSee('Tema segera hadir');
    }

    public function test_reserve_page_renders_relative_fetch_urls(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
            ], 200),
            'http://backend.test/api/tables/available' => Http::response(['data' => []], 200),
            'http://backend.test/api/menus/themes' => Http::response(['data' => []], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
        ])->get('/customer/reserve');

        $response->assertOk();
        $response->assertSee('data-check-availability-url="/customer/reserve/check-availability"', false);
        $response->assertSee('data-tables-url="/customer/reserve/tables"', false);
        $response->assertSee('data-create-reservation-url="/customer/reserve"', false);
    }

    public function test_bookings_page_renders_user_reservations_from_backend_api(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
            ], 200),
            'http://backend.test/api/reservations/me' => Http::response([
                'data' => [
                    [
                        'id_reservasi' => 42,
                        'kode_booking' => 'RSV-20260323-001',
                        'tgl_jam' => '2026-12-25T12:00:00.000Z',
                        'jml_tamu' => 4,
                        'status' => 'confirmed',
                        'user_id' => 'user-1',
                        'id_meja' => 12,
                    ],
                ],
            ], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
        ])->get('/customer/bookings');

        $response->assertOk();
        $response->assertSee('RSV-20260323-001');
        $response->assertSee('Meja 12 · 4 tamu');
        $response->assertSee('Dikonfirmasi');
    }

    public function test_booking_detail_shows_qr_code_when_qr_code_url_is_not_null(): void
    {
        config(['services.backend.url' => 'http://backend.test']);
        $qrUrl = 'https://api.sandbox.midtrans.com/v2/qris/test-123/qr-code';

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
            ], 200),
            'http://backend.test/api/reservations/BK-20261219-0001' => Http::response([
                'data' => [
                    'id_reservasi' => 42,
                    'kode_booking' => 'BK-20261219-0001',
                    'tgl_jam' => '2026-12-25T12:00:00.000Z',
                    'jml_tamu' => 4,
                    'status' => 'pending',
                    'user_id' => 'user-1',
                    'id_meja' => 12,
                    'preOrder' => [
                        'no_order' => 'ODR-20261219-0001',
                        'total_harga' => '1800000.00',
                        'payments' => [
                            [
                                'jenis_bayar' => 'dp',
                                'metode' => 'qris',
                                'status_bayar' => 'pending',
                                'jml_bayar' => '900000.00',
                                'qr_code_url' => $qrUrl,
                            ],
                        ],
                        'orderItems' => [],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
        ])->get('/customer/bookings/BK-20261219-0001');

        $response->assertOk();
        $response->assertSee('data-booking-qr', false);
        $response->assertSee('Kode QR Pembayaran Uang Muka');
        $response->assertSee('src="' . $qrUrl . '"', false);
        $response->assertSee('href="' . $qrUrl . '"', false);
    }

    public function test_booking_detail_hides_qr_code_when_qr_code_url_is_null(): void
    {
        config(['services.backend.url' => 'http://backend.test']);

        Http::fake([
            'http://backend.test/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess-1'],
                'user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
            ], 200),
            'http://backend.test/api/reservations/BK-20261219-0002' => Http::response([
                'data' => [
                    'id_reservasi' => 43,
                    'kode_booking' => 'BK-20261219-0002',
                    'tgl_jam' => '2026-12-25T12:00:00.000Z',
                    'jml_tamu' => 2,
                    'status' => 'confirmed',
                    'user_id' => 'user-1',
                    'id_meja' => 12,
                    'preOrder' => [
                        'no_order' => 'ODR-20261219-0002',
                        'total_harga' => '900000.00',
                        'payments' => [
                            [
                                'jenis_bayar' => 'dp',
                                'metode' => 'qris',
                                'status_bayar' => 'paid',
                                'jml_bayar' => '450000.00',
                                'qr_code_url' => null,
                            ],
                        ],
                        'orderItems' => [],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=abc123',
            'auth_user' => ['id' => 'user-1', 'name' => 'Budi', 'email' => 'budi@example.com'],
        ])->get('/customer/bookings/BK-20261219-0002');

        $response->assertOk();
        $response->assertDontSee('data-booking-qr', false);
        $response->assertDontSee('Kode QR Pembayaran Uang Muka');
    }
}
