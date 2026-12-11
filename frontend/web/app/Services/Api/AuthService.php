<?php

namespace App\Services\Api;

use Illuminate\Support\Facades\Http;

class AuthService {
    public function login(string $email, string $password): bool|null {
        $res = Http::post(config('services.backend.url') . '/login', [
            'email' => $email,
            'password' => $password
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
}

?>