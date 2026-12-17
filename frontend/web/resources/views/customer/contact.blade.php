@extends('layouts.customer')

@section('title', 'Kontak & Jam Buka | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Rencanakan Kunjungan Anda
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Kontak &amp; Jam Buka
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Informasi yang perlu Anda ketahui sebelum melakukan reservasi.
            </p>
        </header>
        <div class="grid gap-4 sm:grid-cols-2">
            <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h2 class="text-subheading font-extrabold">Jam Buka</h2>
                <p class="mt-2 text-base">
                    {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }} setiap hari
                </p>
                <p class="mt-2 text-muted">Zona waktu restoran: {{ $settings['timeZone'] }}</p>
            </div>
            <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h2 class="text-subheading font-extrabold">Lokasi &amp; Kontak</h2>
                <p class="mt-2">Jl. Melati No. 12, Jakarta, Indonesia</p>
                <p class="mt-2 text-muted">
                    Alamat di atas hanya contoh. Prototipe ini tidak menyediakan layanan telepon atau
                    kanal pesan aktif.
                </p>
            </div>
        </div>
    </section>
@endsection
