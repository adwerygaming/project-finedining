@extends('layouts.customer')

@section('title', 'Dasbor Pelanggan | ' . $settings['restaurantName'])

@section('content')
    <div class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <nav class="breadcrumbs mb-4 text-sm text-muted" aria-label="Jejak navigasi">
            <ul>
                <li>
                    <a href="{{ route('home') }}" class="hover:underline">Beranda</a>
                </li>
                <li class="font-bold text-primary">Portal Pelanggan</li>
            </ul>
        </nav>

        <header class="card mb-8 rounded-lg border border-base-300 bg-base-100 p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p class="font-extrabold tracking-widest text-primary uppercase">
                        Portal Pelanggan
                    </p>
                    <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                        Dasbor Pelanggan
                    </h1>
                    <p class="mt-2 max-w-2xl text-base text-muted">
                        @if (!empty($user['name']))
                            Selamat datang, <span class="font-bold text-base-content">{{ $user['name'] }}</span>
                            @if (!empty($user['email']))
                                ({{ $user['email'] }})
                            @endif
                            ·
                        @endif
                        Kelola reservasi meja Anda, pantau status konfirmasi, dan lihat rekomendasi hidangan
                        dari {{ $settings['restaurantName'] }}.
                    </p>
                    <div class="mt-3 flex flex-wrap items-center gap-2">
                        @if (!empty($user))
                            @if (!empty($user['emailVerified']))
                                <span class="badge badge-sm badge-success bg-green-100 font-bold text-success">
                                    Email Verified
                                </span>
                            @else
                                <span class="badge badge-sm badge-warning bg-amber-100 font-bold text-warning">
                                    Pending Verification
                                </span>
                            @endif
                        @endif
                        <span class="badge badge-sm gap-1.5 bg-base-200 px-2.5 py-1 font-bold text-base-content">
                            <x-lucide-clock class="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            <span>Jam Layanan {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }}</span>
                        </span>
                    </div>
                </div>
                <div class="flex flex-wrap gap-3">
                    <a
                        href="{{ route('customer.reserve') }}"
                        class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                    >
                        Reservasi Meja →
                    </a>
                    <a
                        href="{{ route('customer.bookings') }}"
                        class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                    >
                        Semua Reservasi
                    </a>
                    <form action="{{ route('logout') }}" method="POST">
                        @csrf
                        <button
                            type="submit"
                            class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                        >
                            Logout
                        </button>
                    </form>
                </div>
            </div>
        </header>

        <section aria-labelledby="customer-reservations-heading" class="mb-10">
            <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p class="mb-1 font-extrabold tracking-widest text-primary uppercase">
                        Status Pemesanan
                    </p>
                    <div class="flex flex-wrap items-center gap-2.5">
                        <h2
                            id="customer-reservations-heading"
                            class="text-section font-extrabold tracking-tight"
                        >
                            Reservasi Saya
                        </h2>
                        <span class="badge badge-md bg-accent px-3 py-2 font-extrabold text-primary">
                            {{ $activeCount }} Aktif
                        </span>
                    </div>
                </div>
                @if (count($bookings) > 0)
                    <a
                        href="{{ route('customer.bookings') }}"
                        class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                    >
                        Kelola Semua Reservasi
                    </a>
                @endif
            </div>

            @if (count($recentBookings) === 0)
                <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-7 text-center">
                    <span
                        aria-hidden="true"
                        class="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                    >
                        –
                    </span>
                    <h3 class="font-extrabold">Belum ada reservasi tersimpan</h3>
                    <p class="text-muted">
                        Ajukan reservasi meja pertama Anda untuk memantau status konfirmasinya di sini.
                    </p>
                    <a
                        href="{{ route('customer.reserve') }}"
                        class="btn btn-primary mt-2 min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                    >
                        Reservasi Meja →
                    </a>
                </div>
            @else
                <div class="grid gap-4">
                    @foreach ($recentBookings as $booking)
                        <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6" data-booking-card="{{ $booking['id'] }}">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <h3 class="text-subheading font-extrabold">{{ $booking['dateLabel'] }}</h3>
                                <span aria-live="polite" data-booking-badge>
                                    <x-status-badge :status="$booking['status']" />
                                </span>
                            </div>
                            <p class="mt-2 font-semibold">Meja {{ $booking['tableId'] }} · {{ $booking['guests'] }} tamu</p>
                            <p class="mt-1 break-all text-muted">{{ $booking['id'] }}</p>

                            @if (in_array($booking['status'], ['Pending', 'Confirmed'], true))
                                <p class="mt-3 text-muted" data-booking-deadline>
                                    {{ $booking['canCancel'] ? 'Batalkan sebelum ' . $booking['deadlineLabel'] . '.' : 'Batas waktu pembatalan telah lewat.' }}
                                </p>
                                @if ($booking['canCancel'])
                                    <div class="mt-3 flex flex-wrap gap-2 print:hidden" data-booking-actions>
                                        <button
                                            type="button"
                                            data-cancel-start="{{ $booking['id'] }}"
                                            class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-4 py-2 text-sm font-bold"
                                        >
                                            Batalkan Reservasi
                                        </button>
                                        <div class="hidden flex-wrap gap-2" data-cancel-confirm="{{ $booking['id'] }}">
                                            <button
                                                type="button"
                                                data-cancel-submit="{{ $booking['id'] }}"
                                                class="btn btn-primary min-h-11 rounded-md px-4 py-2 text-sm font-bold"
                                            >
                                                Konfirmasi Pembatalan
                                            </button>
                                            <button
                                                type="button"
                                                data-cancel-abort="{{ $booking['id'] }}"
                                                class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-4 py-2 text-sm font-bold"
                                            >
                                                Pertahankan Reservasi
                                            </button>
                                        </div>
                                    </div>
                                @endif
                            @endif
                        </div>
                    @endforeach
                </div>
            @endif
        </section>

        <section aria-labelledby="customer-recommendations-heading" class="mb-10">
            <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p class="mb-1 font-extrabold tracking-widest text-primary uppercase">
                        Pilihan Koki
                    </p>
                    <h2
                        id="customer-recommendations-heading"
                        class="text-section font-extrabold tracking-tight"
                    >
                        Rekomendasi Tema untuk Anda
                    </h2>
                </div>
                <a
                    href="{{ route('tema') }}"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Jelajahi Semua Tema
                </a>
            </div>
            @if (count($menuThemes) > 0)
                <div class="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
                    @foreach ($menuThemes as $theme)
                        <x-theme-card :theme="$theme" />
                    @endforeach
                </div>
            @else
                <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-7 text-center">
                    <span
                        aria-hidden="true"
                        class="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                    >
                        –
                    </span>
                    <h3 class="font-extrabold">Tema segera hadir</h3>
                    <p class="text-muted">Saat ini belum ada tema hidangan yang tersedia.</p>
                </div>
            @endif
        </section>

        <section class="card rounded-lg border border-base-300 bg-accent p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div class="max-w-xl">
                    <h2 class="text-subheading font-extrabold text-primary">
                        Siap menjadwalkan kunjungan berikutnya?
                    </h2>
                    <p class="mt-2 text-base text-base-content">
                        Pilih tanggal, area tempat duduk favorit Anda, dan tambahkan pilihan menu lebih awal
                        tanpa biaya di muka.
                    </p>
                </div>
                <a
                    href="{{ route('customer.reserve') }}"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Reservasi Meja →
                </a>
            </div>
        </section>
    </div>
@endsection
