<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Dashboard</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body class="min-h-screen bg-base-200">
    <div class="navbar bg-base-100 shadow-sm px-6">
        <div class="flex-1">
            <a href="{{ route('dashboard') }}" class="btn btn-ghost text-xl">FancyDining</a>
        </div>
        <div class="flex-none">
            <form action="{{ route('logout') }}" method="POST">
                @csrf
                <button type="submit" class="btn btn-outline btn-sm">Logout</button>
            </form>
        </div>
    </div>

    <main class="container mx-auto max-w-3xl px-4 py-10">
        <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
                <div class="flex items-center justify-between gap-4">
                    <h1 class="card-title text-2xl">Dashboard</h1>
                    @if (!empty($user['emailVerified']))
                        <span class="badge badge-success">Email Verified</span>
                    @else
                        <span class="badge badge-warning">Pending Verification</span>
                    @endif
                </div>

                <p class="mt-2">
                    Welcome, <span class="font-semibold">{{ $user['name'] ?? 'Guest' }}</span>!
                </p>

                <div class="stats stats-vertical sm:stats-horizontal shadow bg-base-200 mt-4">
                    <div class="stat">
                        <div class="stat-title">Name</div>
                        <div class="stat-value text-lg">{{ $user['name'] ?? '-' }}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-title">Email</div>
                        <div class="stat-value text-lg">{{ $user['email'] ?? '-' }}</div>
                    </div>
                </div>
            </div>
        </div>
    </main>
</body>
</html>
