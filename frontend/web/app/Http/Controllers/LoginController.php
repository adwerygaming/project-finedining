<?php

namespace App\Http\Controllers;

use App\Services\Api\AuthService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class LoginController extends Controller
{
    public function __construct(private readonly AuthService $authService)
    {
    }

    public function show(Request $request): View|RedirectResponse
    {
        if ($request->session()->has('auth_user') && $request->session()->has('auth_cookie')) {
            return redirect()->route('customer.dashboard');
        }

        return view('login');
    }

    public function login(Request $request): RedirectResponse {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Alamat surel wajib diisi.',
            'email.email' => 'Format alamat surel tidak valid.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.string' => 'Kata sandi tidak valid.',
        ]);

        $result = $this->authService->login(
            $validated['email'],
            $validated['password'],
        );

        if (! $result['ok']) {
            if ($result['status'] === 403) {
                $request->session()->put('pending_verification_email', $validated['email']);
            }

            return back()
                ->withInput($request->except('password'))
                ->withErrors(['login' => $result['message']]);
        }

        $request->session()->regenerate();
        $request->session()->forget('pending_verification_email');
        $request->session()->put([
            'auth_user' => $result['user'],
            'auth_cookie' => $result['cookie'],
        ]);

        return redirect()->route('customer.dashboard');
    }
}
