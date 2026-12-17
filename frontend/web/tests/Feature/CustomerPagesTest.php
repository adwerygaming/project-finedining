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
            '/menu',
            '/menu/M01',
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

    public function test_home_page_contains_hero_and_featured_dishes(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('id="home-hero"', false);
        $response->assertSee('Hidangan istimewa.');
        $response->assertSee('Nasi Rendang Sapi');
    }

    public function test_menu_detail_handles_unknown_dish(): void
    {
        $response = $this->get('/menu/UNKNOWN');

        $response->assertOk();
        $response->assertSee('Hidangan tidak ditemukan');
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
                        'idMeja' => 12,
                        'noMeja' => 'V02',
                        'kapasitas' => 6,
                        'zona' => 'vip',
                        'status' => 'available',
                    ],
                    [
                        'idMeja' => 15,
                        'noMeja' => 'I04',
                        'kapasitas' => 4,
                        'zona' => 'indoor',
                        'status' => 'available',
                    ],
                ],
            ], 200),
        ]);

        $response = $this->get('/customer/reserve');

        $response->assertOk();
        $response->assertSee('Meja V02');
        $response->assertSee('VIP · Kapasitas 6 tamu');
        $response->assertSee('data-table-id="12"', false);
        $response->assertSee('data-table-area="VIP"', false);
        $response->assertSee('data-table-capacity="6"', false);
        $response->assertSee('Meja I04');
        $response->assertSee('Dalam Ruangan · Kapasitas 4 tamu');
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
                        'idMeja' => 3,
                        'noMeja' => 'O01',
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
                    'idMeja' => 3,
                    'noMeja' => 'O01',
                    'kapasitas' => 2,
                    'zona' => 'outdoor',
                    'status' => 'available',
                ],
            ],
        ]);
    }
}
