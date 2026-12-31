@extends('layouts.auth')

@section('title', 'Masuk | ' . ($settings['restaurantName'] ?? 'Restoran Ruang Rasa'))

@section('content')
    <section class="mx-auto w-full max-w-md px-4 py-10 sm:px-8 sm:py-14">
        <div class="mb-6">
            <a
                href="{{ route('home') }}"
                class="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted hover:text-primary hover:underline"
            >
                ← Kembali ke Beranda
            </a>
        </div>

        <header class="mb-6 text-center">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Portal Pelanggan
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight">
                Masuk
            </h1>
            <p class="mt-2 text-muted">
                Masuk ke akun Anda untuk mengelola reservasi dan pengalaman bersantap di {{ $settings['restaurantName'] ?? 'Restoran Ruang Rasa' }}.
            </p>
        </header>

        <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            @if ($errors->any())
                <div role="alert" class="alert alert-error mb-5 block rounded-md border-0 bg-red-100 p-3 text-sm text-error">
                    <ul class="list-disc list-inside space-y-1">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                    @if (session('pending_verification_email'))
                        <p class="mt-2">
                            <a href="{{ route('verification.notice') }}" class="font-bold text-primary underline">
                                Kirim ulang tautan verifikasi
                            </a>
                        </p>
                    @endif
                </div>
            @endif

            <form id="login-form" action="{{ route('login') }}" method="POST" class="grid gap-4">
                @csrf
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="email">Alamat Surel</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        placeholder="nama@domain.com"
                        value="{{ old('email') }}"
                        required
                    />
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="password">Kata Sandi</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        placeholder="Masukkan kata sandi Anda"
                        required
                    />
                </div>

                <button type="submit" class="btn btn-primary mt-2 min-h-11 w-full rounded-md px-5 py-2 text-sm font-bold">
                    Masuk
                </button>
            </form>

            <p class="mt-5 border-t border-base-300 pt-4 text-center text-sm text-muted">
                Belum memiliki akun?
                <a href="{{ route('register') }}" class="font-bold text-primary hover:underline">Daftar</a>
            </p>
        </div>
    </section>
@endsection
