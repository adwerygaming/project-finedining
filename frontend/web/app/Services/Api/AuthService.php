<?php

namespace App\Services\Api;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class AuthService {
    /**
     * Sign in an existing user via Better Auth email sign-in.
     *
     * @return array{ok: bool, status: int, user: ?array, cookie: ?string, message: ?string}
     */
    public function login(string $email, string $password): array {
        $res = Http::acceptJson()->post($this->backendUrl('/api/auth/sign-in/email'), [
            'email' => $email,
            'password' => $password,
        ]);

        if ($res->failed()) {
            return [
                'ok' => false,
                'status' => $res->status(),
                'user' => null,
                'cookie' => null,
                'message' => $this->extractErrorMessage($res, 'Alamat surel atau kata sandi yang Anda masukkan tidak sesuai.'),
            ];
        }

        return $this->extractAuthenticatedSession($res, 'Proses masuk berhasil, namun sesi aktif tidak ditemukan. Silakan coba kembali.');
    }

    /**
     * Register a new user via Better Auth email sign-up.
     *
     * @return array{ok: bool, status: int, data: array, message: ?string}
     */
    public function register(string $name, string $email, string $password): array {
        $res = Http::acceptJson()->post($this->backendUrl('/api/auth/sign-up/email'), [
            'name' => $name,
            'email' => $email,
            'password' => $password,
        ]);

        return [
            'ok' => $res->successful(),
            'status' => $res->status(),
            'data' => $res->json() ?? [],
            'message' => $this->extractErrorMessage($res, 'Pendaftaran belum dapat diproses. Silakan coba kembali.'),
        ];
    }

    /**
     * Verify a user's email token via Better Auth and capture the session cookie.
     *
     * @return array{ok: bool, user: ?array, cookie: ?string, message: ?string}
     */
    public function verifyEmail(string $token): array {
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
                'message' => $this->extractErrorMessage($res, 'Tautan verifikasi tidak valid atau telah kedaluwarsa.'),
            ];
        }

        $result = $this->extractAuthenticatedSession($res, 'Alamat surel Anda telah terverifikasi, namun sesi belum aktif. Silakan masuk kembali.');

        return [
            'ok' => $result['ok'],
            'user' => $result['user'],
            'cookie' => $result['cookie'],
            'message' => $result['message'],
        ];
    }

    /**
     * Resend the verification email via Better Auth.
     *
     * @return array{ok: bool, message: ?string}
     */
    public function resendVerificationEmail(string $email): array {
        $res = Http::acceptJson()->post($this->backendUrl('/api/auth/send-verification-email'), [
            'email' => $email,
        ]);

        return [
            'ok' => $res->successful(),
            'message' => $res->successful()
                ? null
                : $this->extractErrorMessage($res, 'Tautan verifikasi belum dapat dikirim ulang saat ini.'),
        ];
    }

    /**
     * Fetch the current Better Auth session using the stored Cookie header.
     */
    public function getSession(string $cookie): ?array {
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
    public function logout(string $cookie): bool {
        $res = Http::acceptJson()
            ->withHeaders(['Cookie' => $cookie])
            ->post($this->backendUrl('/api/auth/sign-out'), []);

        return $res->successful();
    }

    /**
     * Extract user and session cookie from a Better Auth response.
     *
     * @return array{ok: bool, status: int, user: ?array, cookie: ?string, message: ?string}
     */
    private function extractAuthenticatedSession(Response $res, string $missingSessionMessage): array {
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
                'status' => $res->status(),
                'user' => null,
                'cookie' => null,
                'message' => $missingSessionMessage,
            ];
        }

        return [
            'ok' => true,
            'status' => $res->status(),
            'user' => $user,
            'cookie' => $cookie,
            'message' => null,
        ];
    }

    private function backendUrl(string $path): string {
        $base = rtrim((string) config('services.backend.url'), '/');

        return $base . $path;
    }

    private function extractErrorMessage(Response $res, string $fallback): ?string {
        if ($res->successful()) {
            return null;
        }

        $data = $res->json();
        if (is_array($data) && ! empty($data['message'])) {
            return $this->localizeBackendMessage((string) $data['message']);
        }

        return $fallback;
    }

    public function localizeBackendMessage(string $message): string {
        $normalized = strtolower(trim($message));

        return match (true) {
            str_contains($normalized, 'invalid email or password'),
            str_contains($normalized, 'invalid credentials') => 'Alamat surel atau kata sandi yang Anda masukkan tidak sesuai.',
            str_contains($normalized, 'email not verified') => 'Alamat surel Anda belum diverifikasi. Silakan periksa kotak masuk Anda.',
            str_contains($normalized, 'user already exists') => 'Alamat surel ini sudah terdaftar. Silakan masuk atau gunakan alamat surel lain.',
            str_contains($normalized, 'password is too short') => 'Kata sandi terlalu pendek. Gunakan minimal 8 karakter.',
            str_contains($normalized, 'invalid token'),
            str_contains($normalized, 'token expired'),
            str_contains($normalized, 'expired') => 'Tautan verifikasi tidak valid atau telah kedaluwarsa.',
            str_contains($normalized, 'too many requests') => 'Terlalu banyak percobaan. Silakan tunggu beberapa saat sebelum mencoba kembali.',
            default => $message,
        };
    }

    private function extractCookieHeader(Response $res): ?string {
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
