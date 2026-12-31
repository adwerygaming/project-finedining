<?php

namespace App\Http\Controllers;

use App\Services\Api\AuthService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class RegisterController extends Controller
{
    public function __construct(private readonly AuthService $authService)
    {
    }

    public function show(Request $request): View|RedirectResponse {
        if ($request->session()->has('auth_user') && $request->session()->has('auth_cookie')) {
            return redirect()->route('customer.dashboard');
        }

        return view('register');
    }

    public function register(Request $request): RedirectResponse {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.max' => 'Nama lengkap maksimal 255 karakter.',
            'email.required' => 'Alamat surel wajib diisi.',
            'email.email' => 'Format alamat surel tidak valid.',
            'email.max' => 'Alamat surel maksimal 255 karakter.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal terdiri dari 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak sesuai.',
        ]);

        $result = $this->authService->register(
            $validated['name'],
            $validated['email'],
            $validated['password'],
        );

        if (! $result['ok']) {
            return back()
                ->withInput($request->except(['password', 'password_confirmation']))
                ->withErrors(['register' => $result['message']]);
        }

        $request->session()->put('pending_verification_email', $validated['email']);

        return redirect()
            ->route('verification.notice')
            ->with('status', 'Silakan periksa kotak masuk surel Anda untuk tautan verifikasi.');
    }

    public function notice(Request $request): View
    {
        return view('verify-email', [
            'email' => $request->session()->get('pending_verification_email'),
        ]);
    }

    public function verify(Request $request): View
    {
        $token = (string) $request->query('token', '');
        if ($token === '') {
            return view('verify-email-status', [
                'verified' => false,
                'email' => $request->session()->get('pending_verification_email'),
                'verificationError' => 'Tautan verifikasi tidak lengkap atau token tidak ditemukan.',
            ]);
        }

        $result = $this->authService->verifyEmail($token);
        if (! $result['ok']) {
            return view('verify-email-status', [
                'verified' => false,
                'email' => $request->session()->get('pending_verification_email'),
                'verificationError' => $result['message'],
            ]);
        }

        $request->session()->regenerate();
        $request->session()->forget('pending_verification_email');
        $request->session()->put([
            'auth_user' => $result['user'],
            'auth_cookie' => $result['cookie'],
        ]);

        return view('verify-email-status', [
            'verified' => true,
            'email' => $result['user']['email'] ?? null,
            'user' => $result['user'],
        ]);
    }

    public function resend(Request $request): RedirectResponse
    {
        $email = $request->session()->get('pending_verification_email');
        if (! is_string($email) || $email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return redirect()
                ->route('register')
                ->withErrors(['register' => 'Tidak ditemukan alamat surel pendaftaran yang menunggu verifikasi. Silakan daftar kembali.']);
        }

        $result = $this->authService->resendVerificationEmail($email);
        if (! $result['ok']) {
            return back()->withErrors(['resend' => $result['message']]);
        }

        return back()->with('status', 'Tautan verifikasi baru telah dikirimkan ke ' . $email . '.');
    }
}
