<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Login</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body>
    <div class="hero min-h-screen bg-base-200">
        <div class="hero-content w-full max-w-md">
            <div class="card bg-base-100 w-full shadow-xl">
                <div class="card-body">
                    <h1 class="card-title text-2xl justify-center">Login</h1>

                    @if ($errors->any())
                        <div role="alert" class="alert alert-error">
                            <div class="text-sm">
                                <ul class="list-disc list-inside">
                                    @foreach ($errors->all() as $error)
                                        <li>{{ $error }}</li>
                                    @endforeach
                                </ul>
                                @if (session('pending_verification_email'))
                                    <p class="mt-1">
                                        <a href="{{ route('verification.notice') }}" class="link">
                                            Resend verification email
                                        </a>
                                    </p>
                                @endif
                            </div>
                        </div>
                    @endif

                    <form id="login-form" action="{{ route('login') }}" method="POST">
                        @csrf
                        <fieldset class="fieldset">
                            <label class="label" for="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                class="input w-full"
                                placeholder="you@example.com"
                                value="{{ old('email') }}"
                                required
                            />

                            <label class="label mt-2" for="password">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                class="input w-full"
                                placeholder="Enter your password"
                                required
                            />

                            <button type="submit" class="btn btn-primary mt-4 w-full">Login</button>
                        </fieldset>
                    </form>

                    <p class="text-center text-sm mt-2">
                        Don't have an account?
                        <a href="{{ route('register') }}" class="link link-primary">Register</a>
                    </p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
