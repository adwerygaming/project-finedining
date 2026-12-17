<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Register</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body>
    <div class="hero min-h-screen bg-base-200">
        <div class="hero-content w-full max-w-md">
            <div class="card bg-base-100 w-full shadow-xl">
                <div class="card-body">
                    <h1 class="card-title text-2xl justify-center">Register</h1>

                    @if ($errors->any())
                        <div role="alert" class="alert alert-error">
                            <ul class="list-disc list-inside text-sm">
                                @foreach ($errors->all() as $error)
                                    <li>{{ $error }}</li>
                                @endforeach
                            </ul>
                        </div>
                    @endif

                    <form id="register-form" action="{{ route('register.submit') }}" method="POST">
                        @csrf
                        <fieldset class="fieldset">
                            <label class="label" for="name">Name</label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                class="input w-full"
                                placeholder="Your full name"
                                value="{{ old('name') }}"
                                required
                            />

                            <label class="label mt-2" for="email">Email</label>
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
                                minlength="8"
                                required
                            />

                            <label class="label mt-2" for="password_confirmation">Confirm Password</label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                class="input w-full"
                                placeholder="Confirm your password"
                                minlength="8"
                                required
                            />

                            <button type="submit" class="btn btn-primary mt-4 w-full">Register</button>
                        </fieldset>
                    </form>

                    <p class="text-center text-sm mt-2">
                        Already have an account?
                        <a href="{{ url('/login') }}" class="link link-primary">Login</a>
                    </p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
