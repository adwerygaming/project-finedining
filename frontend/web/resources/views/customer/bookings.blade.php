@extends('layouts.customer')

@section('title', 'Reservasi Saya | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-4xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Dasbor tamu</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Reservasi Saya
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Pantau reservasi demo yang dibuat di peramban ini. Tidak diperlukan akun atau autentikasi
                nyata.
            </p>
        </header>

        @if (count($bookings) === 0)
            <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-7 text-center">
                <span
                    aria-hidden="true"
                    class="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                >
                    –
                </span>
                <h3 class="font-extrabold">Belum ada reservasi tersimpan</h3>
                <p class="text-muted">Ajukan reservasi untuk memantau statusnya di sini.</p>
                <a
                    href="{{ route('customer.reserve') }}"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Reservasi Meja
                </a>
            </div>
        @else
            <div class="grid gap-4">
                @foreach ($bookings as $booking)
                    <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6" data-booking-card="{{ $booking['id'] }}">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <h2 class="text-subheading font-extrabold">{{ $booking['dateLabel'] }}</h2>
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
@endsection
