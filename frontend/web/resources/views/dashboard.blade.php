<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Dasbor | Restoran Ruang Rasa</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body class="min-h-screen bg-base-200">
    <div class="navbar bg-base-100 shadow-sm px-6">
        <div class="flex-1">
            <a href="{{ route('customer.dashboard') }}" class="btn btn-ghost text-xl">Restoran Ruang Rasa</a>
        </div>
        <div class="flex-none">
            <form action="{{ route('logout') }}" method="POST">
                @csrf
                <button type="submit" class="btn btn-outline btn-sm">Keluar</button>
            </form>
        </div>
    </div>

    <main class="container mx-auto max-w-3xl px-4 py-10">
        <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
                <div class="flex items-center justify-between gap-4">
                    <h1 class="card-title text-2xl">Dasbor Pelanggan</h1>
                    @if (!empty($user['emailVerified']))
                        <span class="badge badge-success">Surel Terverifikasi</span>
                    @else
                        <span class="badge badge-warning">Menunggu Verifikasi</span>
                    @endif
                </div>

                <p class="mt-2">
                    Selamat datang, <span class="font-semibold">{{ $user['name'] ?? 'Tamu' }}</span>.
                </p>

                <div class="stats stats-vertical sm:stats-horizontal shadow bg-base-200 mt-4">
                    <div class="stat">
                        <div class="stat-title">Nama Lengkap</div>
                        <div class="stat-value text-lg">{{ $user['name'] ?? '-' }}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-title">Alamat Surel</div>
                        <div class="stat-value text-lg">{{ $user['email'] ?? '-' }}</div>
                    </div>
                </div>
            </div>
        </div>
    </main>
</body>
</html>
