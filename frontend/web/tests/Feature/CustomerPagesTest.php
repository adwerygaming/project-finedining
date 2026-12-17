<?php

namespace Tests\Feature;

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
}
