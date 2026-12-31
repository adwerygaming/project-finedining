@extends('layouts.customer')

@section('title', 'Kontak & Jam Layanan | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Rencanakan Kunjungan Anda
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Kontak &amp; Jam Layanan
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Seluruh informasi penting untuk menyambut kehadiran Anda di {{ $settings['restaurantName'] }}.
            </p>
        </header>
        <div class="grid gap-4 sm:grid-cols-2">
            <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h2 class="text-subheading font-extrabold">Jam Layanan</h2>
                <p class="mt-2 text-base">
                    Setiap hari, {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }} WIB
                </p>
                <p class="mt-2 text-muted">Zona waktu: Waktu Indonesia Barat ({{ $settings['timeZone'] }})</p>
            </div>
            <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h2 class="text-subheading font-extrabold">Lokasi &amp; Layanan Tamu</h2>
                <p class="mt-2">Jl. Melati No. 12, Jakarta Selatan, Indonesia</p>
                <p class="mt-2">
                    <a
                        href="mailto:fancydining@devanaditiya.my.id"
                        class="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
                    >
                        <x-lucide-mail class="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>fancydining@devanaditiya.my.id</span>
                    </a>
                </p>
                <p class="mt-2 text-muted">
                    Reservasi meja dapat dilakukan langsung melalui Portal Pelanggan. Untuk jamuan
                    privat dan kebutuhan Ruang VIP, tim layanan tamu kami siap membantu melalui surel.
                </p>
            </div>
        </div>
    </section>
@endsection
