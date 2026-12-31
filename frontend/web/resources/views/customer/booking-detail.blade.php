@extends('layouts.customer')

@section('title', ($booking ? 'Detail Reservasi ' . $booking['id'] : 'Reservasi Tidak Ditemukan') . ' | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-4xl px-4 py-9 sm:px-8 sm:py-12">
        <nav class="breadcrumbs mb-4 text-sm text-muted print:hidden" aria-label="Jejak navigasi">
            <ul>
                <li>
                    <a href="{{ route('home') }}" class="hover:underline">Beranda</a>
                </li>
                <li>
                    <a href="{{ route('customer.bookings') }}" class="hover:underline">Reservasi Saya</a>
                </li>
                <li class="font-bold text-primary">{{ $booking['id'] ?? $requestedCode }}</li>
            </ul>
        </nav>

        <div class="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <a
                href="{{ route('customer.bookings') }}"
                class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
                ← Kembali ke Reservasi Saya
            </a>
            @if ($booking)
                <button
                    type="button"
                    onclick="window.print()"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Cetak Bukti Reservasi
                </button>
            @endif
        </div>

        @if ($booking)
            <article
                class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-8"
                data-booking-card="{{ $booking['id'] }}"
            >
                <header class="flex flex-wrap items-start justify-between gap-3 border-b border-base-300 pb-5">
                    <div>
                        <p class="font-extrabold tracking-widest text-primary uppercase">
                            Detail Reservasi · {{ $settings['restaurantName'] }}
                        </p>
                        <h1 class="mt-2 text-heading font-extrabold tracking-tight">
                            {{ $booking['dateLabel'] }}
                        </h1>
                        <p class="mt-1 text-sm text-muted">
                            Jam Layanan: {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }} WIB · Sesi bersantap {{ $settings['durationMinutes'] }} menit
                        </p>
                    </div>
                    <span aria-live="polite" data-booking-badge>
                        <x-status-badge :status="$booking['status']" />
                    </span>
                </header>

                {{-- 1D Linear Barcode (Code 128B) for check-in scanning --}}
                <div class="mt-6">
                    <x-barcode :value="$booking['id']" />
                </div>

                <div class="mt-6 grid gap-6">
                    {{-- Section 1: Reservation Proof --}}
                    <section class="grid gap-3">
                        <div class="flex flex-row items-center gap-3">
                            <h2 class="text-xs font-extrabold tracking-wider text-primary uppercase">
                                Bukti Reservasi
                            </h2>
                            <hr class="flex-1 border-base-300" />
                        </div>
                        <dl class="grid gap-3 sm:grid-cols-3">
                            <div class="min-w-0 rounded-md border border-primary/30 bg-accent p-3">
                                <dt class="text-xs font-bold text-primary">Kode Reservasi</dt>
                                <dd class="mt-1 font-mono font-extrabold text-primary break-words">
                                    {{ $booking['id'] }}
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="text-xs font-bold text-muted">Metode Pembayaran</dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['paymentMethodLabel'] }}
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="text-xs font-bold text-muted">Status Reservasi</dt>
                                <dd class="mt-1 font-semibold break-words" data-booking-status-text>
                                    {{ \App\Support\MockRestaurantData::statusLabel($booking['status']) }}
                                </dd>
                            </div>
                            @if (!empty($booking['orderNo']))
                                <div class="min-w-0 rounded-md bg-base-200 p-3 sm:col-span-full">
                                    <dt class="text-xs font-bold text-muted">Nomor Pesanan</dt>
                                    <dd class="mt-1 font-mono font-semibold break-words">
                                        {{ $booking['orderNo'] }}
                                    </dd>
                                </div>
                            @endif
                        </dl>
                    </section>

                    {{-- Section 2: Guest Information --}}
                    <section class="grid gap-3">
                        <div class="flex flex-row items-center gap-3">
                            <h2 class="text-xs font-extrabold tracking-wider text-primary uppercase">
                                Data Tamu
                            </h2>
                            <hr class="flex-1 border-base-300" />
                        </div>
                        <dl class="grid gap-3 sm:grid-cols-2">
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-user class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Nama Lengkap</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['customerName'] }}
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-mail class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Alamat Surel</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['customerEmail'] }}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {{-- Section 3: Reservation Details --}}
                    <section class="grid gap-3">
                        <div class="flex flex-row items-center gap-3">
                            <h2 class="text-xs font-extrabold tracking-wider text-primary uppercase">
                                Detail Reservasi
                            </h2>
                            <hr class="flex-1 border-base-300" />
                        </div>
                        <dl class="grid gap-3 sm:grid-cols-3">
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-calendar class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Jadwal Reservasi</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['scheduleText'] }}
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-users class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Jumlah Tamu</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['guests'] }} orang
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-armchair class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Meja &amp; Area</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['tableLabel'] }}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {{-- Section 4: Theme & Course Breakdown --}}
                    <section class="grid gap-3">
                        <div class="flex flex-row items-center gap-3">
                            <h2 class="text-xs font-extrabold tracking-wider text-primary uppercase">
                                Tema &amp; Rangkaian Hidangan
                            </h2>
                            <hr class="flex-1 border-base-300" />
                        </div>
                        <dl class="grid gap-3">
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-utensils class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Tema Sajian</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    @if (!empty($booking['themeName']))
                                        {{ $booking['themeName'] }}
                                        @if ($booking['pricePerGuest'] !== null)
                                            ({{ \App\Support\MockRestaurantData::rupiah($booking['pricePerGuest']) }} / tamu)
                                        @endif
                                    @else
                                        -
                                    @endif
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="text-xs font-bold text-muted">Rangkaian Hidangan</dt>
                                <dd class="mt-1.5 font-semibold break-words">
                                    @if (!empty($booking['courseItems']))
                                        <ul class="space-y-1">
                                            @foreach ($booking['courseItems'] as $item)
                                                <li>
                                                    - <span class="font-bold text-primary">{{ $item['category'] }}:</span>
                                                    {{ $item['name'] }}
                                                </li>
                                            @endforeach
                                        </ul>
                                    @else
                                        <span class="text-muted">Detail rangkaian hidangan belum tersedia.</span>
                                    @endif
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {{-- Section 5: Payment Summary --}}
                    <section class="grid gap-3">
                        <div class="flex flex-row items-center gap-3">
                            <h2 class="text-xs font-extrabold tracking-wider text-primary uppercase">
                                Rincian Pembayaran
                            </h2>
                            <hr class="flex-1 border-base-300" />
                        </div>
                        <dl class="grid gap-3 sm:grid-cols-3">
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-muted">
                                    <x-lucide-wallet class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Total Paket</span>
                                </dt>
                                <dd class="mt-1 font-semibold break-words">
                                    {{ $booking['totalAmount'] !== null ? \App\Support\MockRestaurantData::rupiah($booking['totalAmount']) : '-' }}
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md border border-primary/30 bg-accent p-3">
                                <dt class="flex items-center gap-1.5 text-xs font-bold text-primary">
                                    <x-lucide-credit-card class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Uang Muka (50%)</span>
                                </dt>
                                <dd class="mt-1 font-extrabold text-primary break-words">
                                    {{ $booking['dpAmount'] !== null ? \App\Support\MockRestaurantData::rupiah($booking['dpAmount']) : '-' }}
                                </dd>
                            </div>
                            <div class="min-w-0 rounded-md bg-base-200 p-3">
                                <dt class="text-xs font-bold text-muted">Status Pembayaran</dt>
                                <dd class="mt-1.5">
                                    <span class="badge badge-sm rounded-full px-2.5 py-1 text-xs font-bold {{ $booking['paymentStatusTone'] }}">
                                        {{ $booking['paymentStatusLabel'] }}
                                    </span>
                                </dd>
                            </div>
                        </dl>
                        @if (!empty($booking['qrCodeUrl']))
                            <div
                                class="flex flex-col items-center justify-center rounded-lg border border-base-300 bg-base-200 p-5 text-center"
                                data-booking-qr
                            >
                                <p class="flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-primary uppercase">
                                    <x-lucide-qr-code class="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>Kode QR Pembayaran Uang Muka</span>
                                </p>
                                <img
                                    src="{{ $booking['qrCodeUrl'] }}"
                                    alt="Kode QR Pembayaran Uang Muka {{ $booking['id'] }}"
                                    loading="lazy"
                                    class="mt-3 h-56 w-56 rounded-md border border-base-300 bg-white object-contain p-2"
                                />
                                <p class="mt-3 max-w-md text-xs text-muted">
                                    Pindai kode QR di atas melalui aplikasi dompet digital atau perbankan seluler Anda untuk menyelesaikan pembayaran uang muka.
                                </p>
                                <a
                                    href="{{ $booking['qrCodeUrl'] }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="btn btn-outline btn-primary mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-md bg-base-100 px-4 py-2 text-xs font-bold print:hidden"
                                >
                                    <span>Buka Tautan QR</span>
                                    <x-lucide-external-link class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                </a>
                            </div>
                        @endif
                    </section>
                </div>

                @if (in_array($booking['status'], ['Pending', 'Confirmed'], true))
                    <div class="mt-6 border-t border-base-300 pt-5 print:hidden" data-booking-footer>
                        <p class="text-sm text-muted" data-booking-deadline>
                            {{ $booking['canCancel'] ? 'Batalkan sebelum ' . $booking['deadlineLabel'] . '.' : 'Batas waktu pembatalan telah lewat.' }}
                        </p>
                        @if ($booking['canCancel'])
                            <div class="mt-3 flex flex-wrap gap-2" data-booking-actions>
                                <button
                                    type="button"
                                    data-cancel-start="{{ $booking['id'] }}"
                                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-4 py-2 text-sm font-bold"
                                >
                                    Batalkan Reservasi
                                </button>
                                <div class="hidden flex-col gap-2" data-cancel-confirm="{{ $booking['id'] }}">
                                    <p class="text-xs font-medium text-muted">
                                        Uang muka (DP) yang telah dibayarkan tidak dapat dikembalikan.
                                    </p>
                                    <div class="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            data-cancel-submit="{{ $booking['id'] }}"
                                            data-cancel-url="{{ route('customer.bookings.cancel', ['code' => $booking['id']], false) }}"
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
                            </div>
                        @endif
                    </div>
                @endif
            </article>
        @else
            <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-9 text-center">
                <span
                    aria-hidden="true"
                    class="grid size-10 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                >
                    –
                </span>
                <h1 class="text-subheading font-extrabold">Reservasi Tidak Ditemukan</h1>
                <p class="max-w-md text-muted">
                    Kode reservasi <span class="font-mono font-bold text-base-content">{{ $requestedCode }}</span> tidak ditemukan atau tidak terdaftar pada akun Anda.
                </p>
                <a
                    href="{{ route('customer.bookings') }}"
                    class="btn btn-primary mt-2 min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lihat Semua Reservasi
                </a>
            </div>
        @endif
    </section>
@endsection
