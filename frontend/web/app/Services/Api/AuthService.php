<?php

namespace App\Services\Api;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class AuthService
{
    public function login(string $email, string $password): bool|null
    {
        $res = Http::post($this->backendUrl('/login'), [
            'email' => $email,
            'password' => $password,
        ]);

        if ($res->failed()) {
            return false;
        }

        if ($res->successful()) {
            $data = $res->json();
            print("DEBUG API LOGIN");
            print($data);
            return true;
        }

        return null;
    }

    /**
     * Register a new user via Better Auth email sign-up.
     *
     * @return array{ok: bool, status: int, data: array, message: ?string}
     */
    public function register(string $name, string $email, string $password): array
    {
        $res = Http::acceptJson()->post($this->backendUrl('/api/auth/sign-up/email'), [
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ]);

        return [
            'ok' => $res->successful(),
            'status' => $res->status(),
            'data' => $res->json() ?? [],
            'message' => $this->extractErrorMessage($res, 'Registration failed. Please try again.'),
        ];
    }

    /**
     * Verify a user's email token via Better Auth and capture the session cookie.
     *
     * @return array{ok: bool, user: ?array, cookie: ?string, message: ?string}
     */
    public function verifyEmail(string $token): array
    {
        $res = Http::acceptJson()
            ->withOptions(['allow_redirects' => false])
            ->get($this->backendUrl('/api/auth/verify-email'), [
                'token' => $token,
            ]);

        if ($res->failed() && ! $res->redirect()) {
            return [
                'ok' => false,
                'user' => null,
                'cookie' => null,
                'message' => $this->extractErrorMessage($res, 'Invalid or expired verification link.'),
            ];
        }

        $data = $res->json() ?? [];
        $cookie = $this->extractCookieHeader($res);
        $user = $data['user'] ?? null;

        if (! $user && $cookie) {
            $session = $this->getSession($cookie);
            $user = $session['user'] ?? null;
        }

        if (! $cookie || ! $user) {
            return [
                'ok' => false,
                'user' => null,
                'cookie' => null,
                'message' => 'Email verified, but no active session was returned. Please sign in.',
            ];
        }

        return [
            'ok' => true,
            'user' => $user,
            'cookie' => $cookie,
            'message' => null,
        ];
    }

    /**
     * Resend the verification email via Better Auth.
     *
     * @return array{ok: bool, message: ?string}
     */
    public function resendVerificationEmail(string $email): array
    {
        $res = Http::acceptJson()->post($this->backendUrl('/api/auth/send-verification-email'), [
            'email' => $email,
        ]);

        return [
            'ok' => $res->successful(),
            'message' => $res->successful()
                ? null
                : $this->extractErrorMessage($res, 'Could not resend verification email.'),
        ];
    }

    /**
     * Fetch the current Better Auth session using the stored Cookie header.
     */
    public function getSession(string $cookie): ?array
    {
        $res = Http::acceptJson()
            ->withHeaders(['Cookie' => $cookie])
            ->get($this->backendUrl('/api/auth/get-session'));

        if ($res->failed()) {
            return null;
        }

        $data = $res->json();
        if (! is_array($data) || empty($data['session']) || empty($data['user'])) {
            return null;
        }

        return $data;
    }

    /**
     * Sign out the current Better Auth session.
     */
    public function logout(string $cookie): bool
    {
        $res = Http::acceptJson()
            ->withHeaders(['Cookie' => $cookie])
            ->post($this->backendUrl('/api/auth/sign-out'), []);

        return $res->successful();
    }

    private function backendUrl(string $path): string
    {
        $base = rtrim((string) config('services.backend.url'), '/');

        return $base . $path;
    }

    private function extractErrorMessage(Response $res, string $fallback): ?string
    {
        if ($res->successful()) {
            return null;
        }

        $data = $res->json();
        if (is_array($data) && ! empty($data['message'])) {
            return (string) $data['message'];
        }

        return $fallback;
    }

    private function extractCookieHeader(Response $res): ?string
    {
        $setCookies = $res->toPsrResponse()->getHeader('Set-Cookie');
        if (empty($setCookies)) {
            return null;
        }

        $pairs = [];
        foreach ($setCookies as $headerLine) {
            $pair = trim(explode(';', $headerLine, 2)[0]);
            if ($pair !== '') {
                $pairs[] = $pair;
            }
        }

        return empty($pairs) ? null : implode('; ', $pairs);
    }
}
