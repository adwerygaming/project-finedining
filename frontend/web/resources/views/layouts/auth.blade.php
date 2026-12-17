@php
    $restaurantName = $settings['restaurantName'] ?? 'Ruang Rasa Restaurant';
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>@yield('title', $restaurantName)</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}" />
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body class="bg-cream text-charcoal">
    <div
        data-theme="ruang-rasa"
        class="pwl flex min-h-screen flex-col justify-center bg-base-200 text-base-content"
    >
        <main id="pwl-main" tabindex="-1" class="focus:outline-none">
            <div class="demo-enter">
                @yield('content')
            </div>
        </main>
    </div>
</body>
</html>
