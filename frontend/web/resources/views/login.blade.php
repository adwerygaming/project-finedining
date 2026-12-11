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

                    <div id="login-alert" role="alert" class="alert alert-success hidden">
                        <span id="login-alert-message"></span>
                    </div>

                    <form id="login-form">
                        <fieldset class="fieldset">
                            <label class="label" for="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                class="input w-full"
                                placeholder="you@example.com"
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
                </div>
            </div>
        </div>
    </div>

    <script>
        document.getElementById('login-form').addEventListener('submit', function (event) {
            event.preventDefault();

            const email = document.getElementById('email').value.trim();
            const alertBox = document.getElementById('login-alert');
            const alertMessage = document.getElementById('login-alert-message');

            alertMessage.textContent = `Dummy login submitted for ${email}`;
            alertBox.classList.remove('hidden');
        });
    </script>
</body>
</html>