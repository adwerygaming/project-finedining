<?php

namespace App\Http\Controllers;

use App\Services\Api\AuthService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function __construct(private readonly AuthService $authService)
    {
    }

    public function index(Request $request): View
    {
        return view('dashboard', [
            'user' => $request->session()->get('auth_user'),
        ]);
    }

    public function logout(Request $request): RedirectResponse
    {
        $cookie = $request->session()->get('auth_cookie');
        if (is_string($cookie) && $cookie !== '') {
            $this->authService->logout($cookie);
        }

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}
