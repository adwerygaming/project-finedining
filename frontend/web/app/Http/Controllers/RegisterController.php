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

    public function show(Request $request): View|RedirectResponse
    {
        if ($request->session()->has('auth_user') && $request->session()->has('auth_cookie')) {
            return redirect()->route('dashboard');
        }

        return view('register');
    }

    public function register(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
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
            ->with('status', 'Account created! Please check your email for the verification link.');
    }

    public function notice(Request $request): View
    {
        return view('verify-email', [
            'email' => $request->session()->get('pending_verification_email'),
        ]);
    }

    public function verify(Request $request): View|RedirectResponse
    {
        $token = (string) $request->query('token', '');
        if ($token === '') {
            return view('verify-email', [
                'email' => $request->session()->get('pending_verification_email'),
                'verificationError' => 'Verification token is missing.',
            ]);
        }

        $result = $this->authService->verifyEmail($token);
        if (! $result['ok']) {
            return view('verify-email', [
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

        return redirect()->route('dashboard');
    }

    public function resend(Request $request): RedirectResponse
    {
        $email = (string) ($request->input('email') ?: $request->session()->get('pending_verification_email', ''));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return back()->withErrors(['email' => 'Please provide a valid email address.']);
        }

        $request->session()->put('pending_verification_email', $email);

        $result = $this->authService->resendVerificationEmail($email);
        if (! $result['ok']) {
            return back()->withErrors(['resend' => $result['message']]);
        }

        return back()->with('status', 'A new verification email has been sent to ' . $email . '.');
    }
}
