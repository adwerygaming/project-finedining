<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Verify Email</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body>
    <div class="hero min-h-screen bg-base-200">
        <div class="hero-content w-full max-w-md">
            <div class="card bg-base-100 w-full shadow-xl">
                <div class="card-body">
                    <h1 class="card-title text-2xl justify-center">Verify Your Email</h1>

                    @if (!empty($verificationError))
                        <div role="alert" class="alert alert-error">
                            <span>{{ $verificationError }}</span>
                        </div>
                    @endif

                    @if (session('status'))
                        <div role="alert" class="alert alert-success">
                            <span>{{ session('status') }}</span>
                        </div>
                    @endif

                    @if ($errors->any())
                        <div role="alert" class="alert alert-error">
                            <span>{{ $errors->first() }}</span>
                        </div>
                    @endif

                    <p class="text-sm text-center">
                        We sent a verification link
                        @if (!empty($email))
                            to <span class="font-semibold">{{ $email }}</span>.
                        @else
                            to your email address.
                        @endif
                        Click the link in your inbox to verify your account and continue to your dashboard.
                    </p>

                    @if (!empty($email))
                        <form action="{{ route('verification.resend') }}" method="POST" class="mt-2">
                            @csrf
                            <button type="submit" class="btn btn-outline btn-primary w-full">
                                Resend Verification Email
                            </button>
                        </form>
                    @else
                        <p class="text-sm text-center text-base-content/70 mt-2">
                            No pending email found in your session. Please register or log in again.
                        </p>
                    @endif

                    <p class="text-center text-sm mt-2">
                        <a href="{{ route('register') }}" class="link link-primary">Back to Register</a>
                        <span class="mx-1">·</span>
                        <a href="{{ url('/login') }}" class="link link-primary">Login</a>
                    </p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
