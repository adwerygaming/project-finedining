<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class LoginController extends Controller {
    public function login(Request $request) {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $email = $request->input('email');
        $password = $request->input('password');

        $authService = new \App\Services\Api\AuthService();
        $loginResult = $authService->login($email, $password);

        if ($loginResult === true) {
            return response()->json(['message' => 'Login successful'], 200);
        } elseif ($loginResult === false) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        } else {
            return response()->json(['message' => 'An error occurred during login'], 500);
        }
    }
}
