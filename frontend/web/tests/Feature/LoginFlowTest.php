<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class LoginFlowTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Config::set('services.backend.url', 'http://localhost:3000');
    }

    public function test_login_page_renders(): void
    {
        $response = $this->get('/login');

        $response->assertOk();
        $response->assertSee('Login');
        $response->assertSee('Register');
        $response->assertSee('Kembali ke Beranda');
        $response->assertDontSee('id="pwl-header"', false);
        $response->assertDontSee('<footer', false);
    }

    public function test_login_authenticates_with_better_auth_and_redirects_to_dashboard(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/sign-in/email' => Http::response([
                'token' => 'tok_123',
                'user' => [
                    'id' => 'usr_123',
                    'name' => 'Jane Doe',
                    'email' => 'jane@example.com',
                    'emailVerified' => true,
                ],
            ], 200, [
                'Set-Cookie' => 'better-auth.session_token=signed-session-token; Path=/; HttpOnly',
            ]),
        ]);

        $response = $this->post('/login', [
            'email' => 'jane@example.com',
            'password' => 'secret123',
        ]);

        $response->assertRedirect(route('customer.dashboard'));
        $response->assertSessionHas('auth_cookie', 'better-auth.session_token=signed-session-token');
        $response->assertSessionHas('auth_user.email', 'jane@example.com');

        Http::assertSent(function ($request) {
            return $request->url() === 'http://localhost:3000/api/auth/sign-in/email'
                && $request['email'] === 'jane@example.com'
                && $request['password'] === 'secret123';
        });
    }

    public function test_login_returns_error_on_invalid_credentials(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/sign-in/email' => Http::response([
                'message' => 'Invalid email or password',
            ], 401),
        ]);

        $response = $this->from('/login')->post('/login', [
            'email' => 'jane@example.com',
            'password' => 'wrongpass',
        ]);

        $response->assertRedirect('/login');
        $response->assertSessionHasErrors(['login' => 'Invalid email or password']);
        $response->assertSessionMissing('auth_cookie');
    }

    public function test_login_stores_pending_email_when_email_not_verified(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/sign-in/email' => Http::response([
                'message' => 'Email not verified',
            ], 403),
        ]);

        $response = $this->from('/login')->post('/login', [
            'email' => 'jane@example.com',
            'password' => 'secret123',
        ]);

        $response->assertRedirect('/login');
        $response->assertSessionHasErrors(['login' => 'Email not verified']);
        $response->assertSessionHas('pending_verification_email', 'jane@example.com');
    }
}
