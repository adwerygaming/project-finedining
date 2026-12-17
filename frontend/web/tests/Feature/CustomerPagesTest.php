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
            '/customer',
            '/customer/reserve',
            '/customer/bookings',
        ];

        foreach ($routes as $uri) {
            $response = $this->get($uri);
            $response->assertOk();
        }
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
}
