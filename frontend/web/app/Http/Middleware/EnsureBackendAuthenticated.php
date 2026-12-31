<?php

namespace App\Http\Middleware;

use App\Services\Api\AuthService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureBackendAuthenticated {
    public function __construct(private readonly AuthService $authService) {}

    /**
     * Ensure the request has a valid backend auth session.
     */
    public function handle(Request $request, Closure $next): Response {
        $cookie = $request->session()->get('auth_cookie');
        $user = $request->session()->get('auth_user');

        if (!is_string($cookie) || $cookie === '' || !is_array($user)) {
            return $this->redirectToLogin($request);
        }

        $sessionData = $this->authService->getSession($cookie);
        if (! $sessionData) {
            return $this->redirectToLogin($request);
        }

        $request->session()->put('auth_user', $sessionData['user']);

        return $next($request);
    }

    private function redirectToLogin(Request $request): Response
    {
        $request->session()->forget(['auth_user', 'auth_cookie']);

        return redirect('/login')->withErrors([
            'auth' => 'Silakan masuk terlebih dahulu untuk mengakses Portal Pelanggan.',
        ]);
    }
}
