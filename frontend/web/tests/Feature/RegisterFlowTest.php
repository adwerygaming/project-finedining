<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class RegisterFlowTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Config::set('services.backend.url', 'http://localhost:3000');
    }

    public function test_register_page_renders(): void
    {
        $response = $this->get('/register');

        $response->assertOk();
        $response->assertSee('Register');
        $response->assertSee('Confirm Password');
        $response->assertSee('Kembali ke Beranda');
        $response->assertDontSee('id="pwl-header"', false);
        $response->assertDontSee('<footer', false);
    }

    public function test_register_validates_password_confirmation(): void
    {
        Http::fake();

        $response = $this->from('/register')->post('/register', [
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'mismatch123',
        ]);

        $response->assertRedirect('/register');
        $response->assertSessionHasErrors(['password']);
        Http::assertNothingSent();
    }

    public function test_register_submits_to_backend_and_redirects_to_verification_notice(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/sign-up/email' => Http::response([
                'token' => null,
                'user' => [
                    'id' => 'usr_123',
                    'name' => 'Jane Doe',
                    'email' => 'jane@example.com',
                    'emailVerified' => false,
                ],
            ], 200),
        ]);

        $response = $this->post('/register', [
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $response->assertRedirect(route('verification.notice'));
        $response->assertSessionHas('pending_verification_email', 'jane@example.com');

        Http::assertSent(function ($request) {
            return $request->url() === 'http://localhost:3000/api/auth/sign-up/email'
                && $request['name'] === 'Jane Doe'
                && $request['email'] === 'jane@example.com'
                && $request['password'] === 'secret123';
        });
    }

    public function test_verify_email_authenticates_user_and_shows_success_status_page(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/verify-email*' => Http::response([
                'status' => true,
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

        $response = $this->get('/verify-email?token=valid-token-123');

        $response->assertOk();
        $response->assertSee('Email Verified!');
        $response->assertSee('jane@example.com');
        $response->assertSee('Go to Dashboard');
        $response->assertSee(route('customer.dashboard'), false);
        $response->assertSessionHas('auth_cookie', 'better-auth.session_token=signed-session-token');
        $response->assertSessionHas('auth_user.email', 'jane@example.com');
    }

    public function test_verify_email_shows_failed_status_page_when_token_is_invalid_or_missing(): void
    {
        $missingResponse = $this->get('/verify-email');
        $missingResponse->assertOk();
        $missingResponse->assertSee('Verification Failed');
        $missingResponse->assertSee('Verification token is missing.');

        Http::fake([
            'http://localhost:3000/api/auth/verify-email*' => Http::response([
                'message' => 'Invalid or expired token.',
            ], 400),
        ]);

        $invalidResponse = $this->withSession([
            'pending_verification_email' => 'jane@example.com',
        ])->get('/verify-email?token=expired-token');

        $invalidResponse->assertOk();
        $invalidResponse->assertSee('Verification Failed');
        $invalidResponse->assertSee('Invalid or expired token.');
        $invalidResponse->assertSee('Resend Verification Email');
        $invalidResponse->assertSessionMissing('auth_cookie');
    }

    public function test_dashboard_redirects_unauthenticated_users_to_login(): void
    {
        $response = $this->get('/customer');

        $response->assertRedirect('/login');
    }

    public function test_dashboard_renders_for_authenticated_user(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess_123'],
                'user' => [
                    'id' => 'usr_123',
                    'name' => 'Jane Doe',
                    'email' => 'jane@example.com',
                    'emailVerified' => true,
                ],
            ], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=signed-session-token',
            'auth_user' => [
                'id' => 'usr_123',
                'name' => 'Jane Doe',
                'email' => 'jane@example.com',
                'emailVerified' => true,
            ],
        ])->get('/customer');

        $response->assertOk();
        $response->assertSee('Jane Doe');
        $response->assertSee('jane@example.com');
        $response->assertSee('Email Verified');
        $response->assertSee('Logout');
        $response->assertSee('Belum ada reservasi tersimpan');
    }

    public function test_logout_clears_session_and_redirects_to_login(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/get-session' => Http::response([
                'session' => ['id' => 'sess_123'],
                'user' => [
                    'id' => 'usr_123',
                    'name' => 'Jane Doe',
                    'email' => 'jane@example.com',
                    'emailVerified' => true,
                ],
            ], 200),
            'http://localhost:3000/api/auth/sign-out' => Http::response([
                'success' => true,
            ], 200),
        ]);

        $response = $this->withSession([
            'auth_cookie' => 'better-auth.session_token=signed-session-token',
            'auth_user' => [
                'id' => 'usr_123',
                'name' => 'Jane Doe',
                'email' => 'jane@example.com',
                'emailVerified' => true,
            ],
        ])->post('/logout');

        $response->assertRedirect('/login');
        $response->assertSessionMissing('auth_cookie');
        $response->assertSessionMissing('auth_user');
    }

    public function test_verification_notice_displays_resend_button_without_email_input(): void
    {
        $response = $this->withSession([
            'pending_verification_email' => 'jane@example.com',
        ])->get('/verify-email/notice');

        $response->assertOk();
        $response->assertSee('jane@example.com');
        $response->assertSee('Resend Verification Email');
        $response->assertDontSee('name="email"', false);
        $response->assertDontSee('id="pwl-header"', false);
        $response->assertDontSee('<footer', false);
        $response->assertDontSee('Kembali ke Beranda');
    }

    public function test_resend_verification_uses_session_email_without_form_input(): void
    {
        Http::fake([
            'http://localhost:3000/api/auth/send-verification-email' => Http::response([
                'status' => true,
            ], 200),
        ]);

        $response = $this->from('/verify-email/notice')
            ->withSession([
                'pending_verification_email' => 'jane@example.com',
            ])
            ->post('/verify-email/resend');

        $response->assertRedirect('/verify-email/notice');
        $response->assertSessionHas('status', 'A new verification email has been sent to jane@example.com.');

        Http::assertSent(function ($request) {
            return $request->url() === 'http://localhost:3000/api/auth/send-verification-email'
                && $request['email'] === 'jane@example.com';
        });
    }

    public function test_resend_verification_redirects_to_register_when_session_email_missing(): void
    {
        Http::fake();

        $response = $this->post('/verify-email/resend');

        $response->assertRedirect('/register');
        $response->assertSessionHasErrors(['register']);
        Http::assertNothingSent();
    }
}
