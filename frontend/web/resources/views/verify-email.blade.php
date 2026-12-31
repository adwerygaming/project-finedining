@extends('layouts.auth')

@section('title', 'Verifikasi Surel | ' . ($settings['restaurantName'] ?? 'Restoran Ruang Rasa'))

@section('content')
    <section class="mx-auto w-full max-w-md px-4 py-10 sm:px-8 sm:py-14">
        <header class="mb-6 text-center">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Portal Pelanggan
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight">
                Verifikasi Alamat Surel Anda
            </h1>
            <p class="mt-2 text-muted">
                Konfirmasikan alamat surel Anda untuk melanjutkan ke Dasbor Pelanggan.
            </p>
        </header>

        <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            @if (!empty($verificationError))
                <div role="alert" class="alert alert-error mb-4 block rounded-md border-0 bg-red-100 p-3 text-sm text-error">
                    <span>{{ $verificationError }}</span>
                </div>
            @endif

            @if (session('status'))
                <div role="alert" class="alert alert-success mb-4 block rounded-md border-0 bg-green-100 p-3 text-sm text-success">
                    <span>{{ session('status') }}</span>
                </div>
            @endif

            @if ($errors->any())
                <div role="alert" class="alert alert-error mb-4 block rounded-md border-0 bg-red-100 p-3 text-sm text-error">
                    <span>{{ $errors->first() }}</span>
                </div>
            @endif

            <p class="text-center text-sm leading-relaxed">
                Kami telah mengirimkan tautan verifikasi
                @if (!empty($email))
                    ke <span class="font-bold text-primary">{{ $email }}</span>.
                @else
                    ke alamat surel Anda.
                @endif
                Silakan buka kotak masuk Anda dan klik tautan tersebut untuk mengaktifkan akun serta melanjutkan ke Dasbor Pelanggan.
            </p>

            @if (!empty($email))
                <form action="{{ route('verification.resend') }}" method="POST" class="mt-5">
                    @csrf
                    <button type="submit" class="btn btn-outline btn-primary min-h-11 w-full rounded-md bg-base-100 px-5 py-2 text-sm font-bold">
                        Kirim Ulang Tautan Verifikasi
                    </button>
                </form>
            @else
                <p class="mt-4 rounded-md border border-dashed border-control bg-base-200 p-3 text-center text-sm text-muted">
                    Tidak ditemukan alamat surel yang menunggu verifikasi pada sesi ini. Silakan daftar atau masuk kembali.
                </p>
            @endif

            <p class="mt-5 border-t border-base-300 pt-4 text-center text-sm text-muted">
                <a href="{{ route('register') }}" class="font-bold text-primary hover:underline">Kembali ke Pendaftaran</a>
                <span class="mx-1.5">·</span>
                <a href="{{ url('/login') }}" class="font-bold text-primary hover:underline">Masuk</a>
            </p>
        </div>
    </section>
@endsection
