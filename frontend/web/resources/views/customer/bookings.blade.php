@extends('layouts.customer')

@section('title', 'Reservasi Saya | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-4xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Portal Pelanggan</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Reservasi Saya
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Pantau seluruh riwayat kunjungan dan status konfirmasi reservasi meja Anda di {{ $settings['restaurantName'] }}.
            </p>
        </header>

        @if (count($bookings) === 0)
            <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-7 text-center">
                <h3 class="font-extrabold">Belum Ada Reservasi</h3>
                <p class="text-muted">
                    Mulai jadwalkan sesi bersantap Anda bersama kurasi hidangan terbaik kami.
                </p>
                <a
                    href="{{ route('customer.reserve') }}"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Reservasi Meja →
                </a>
            </div>
        @else
            <div class="grid gap-4">
                @foreach ($bookings as $booking)
                    <x-booking-card :booking="$booking" />
                @endforeach
            </div>
        @endif
    </section>
@endsection
