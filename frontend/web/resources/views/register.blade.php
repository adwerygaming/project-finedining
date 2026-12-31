@extends('layouts.auth')

@section('title', 'Daftar | ' . ($settings['restaurantName'] ?? 'Restoran Ruang Rasa'))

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
                Daftar Akun
            </h1>
            <p class="mt-2 text-muted">
                Buat akun untuk memesan meja pilihan dan memantau status reservasi Anda.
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
                </div>
            @endif

            <form id="register-form" action="{{ route('register.submit') }}" method="POST" class="grid gap-4">
                @csrf
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="name">Nama Lengkap</label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        placeholder="Masukkan nama lengkap Anda"
                        value="{{ old('name') }}"
                        required
                    />
                </div>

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
                        placeholder="Minimal 8 karakter"
                        minlength="8"
                        required
                    />
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="password_confirmation">Konfirmasi Kata Sandi</label>
                    <input
                        id="password_confirmation"
                        name="password_confirmation"
                        type="password"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        placeholder="Ulangi kata sandi Anda"
                        minlength="8"
                        required
                    />
                </div>

                <button type="submit" class="btn btn-primary mt-2 min-h-11 w-full rounded-md px-5 py-2 text-sm font-bold">
                    Daftar
                </button>
            </form>

            <p class="mt-5 border-t border-base-300 pt-4 text-center text-sm text-muted">
                Sudah memiliki akun?
                <a href="{{ url('/login') }}" class="font-bold text-primary hover:underline">Masuk</a>
            </p>
        </div>
    </section>
@endsection
