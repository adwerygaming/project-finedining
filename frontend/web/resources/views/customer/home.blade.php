@extends('layouts.customer')

@section('title', $settings['restaurantName'] . ' | Beranda')

@section('content')
    <section
        id="home-hero"
        class="hero relative isolate min-h-dvh overflow-hidden bg-neutral text-white"
    >
        <img
            src="{{ asset('ruang-rasa/hero.webp') }}"
            alt="Kurasi hidangan Nusantara tersaji elegan di meja kayu bernuansa hangat"
            class="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div class="hero-overlay absolute inset-0 -z-0 bg-black/50" aria-hidden="true"></div>
        <div class="hero-content relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col items-start justify-center px-5 pt-24 pb-12 sm:px-8">
            <p class="mb-4 font-extrabold tracking-widest text-white uppercase">
                Kuliner Nusantara · Jakarta
            </p>
            <h1 class="max-w-xl text-display leading-tight font-extrabold tracking-tight lg:text-6xl">
                Mahakarya Cita Rasa Nusantara.
                <br />
                Untuk Setiap Momen Istimewa.
            </h1>
            <p class="mt-4 max-w-md text-base">
                Nikmati rangkaian hidangan Nusantara yang diracik dengan dedikasi tinggi, rempah
                pilihan terbaik, serta atmosfer ruang bersantap yang hangat dan eksklusif di
                {{ $settings['restaurantName'] }}.
            </p>
            <div class="mt-6 flex flex-wrap gap-3">
                <a
                    href="{{ route('customer.reserve') }}"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Reservasi Meja →
                </a>
                <a
                    href="{{ route('tema') }}"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Jelajahi Tema Sajian
                </a>
            </div>
        </div>
    </section>

    <section class="border-b border-base-300 bg-base-100">
        <div class="mx-auto grid max-w-6xl gap-3 px-5 py-4 sm:grid-cols-3 sm:px-8">
            @foreach ([
                ['Jam Layanan', "Setiap hari, {$settings['opensAt']}–{$settings['closesAt']} WIB"],
                ['Area Bersantap', 'Ruang Utama · Teras Terbuka · Ruang VIP'],
                ['Lokasi', 'Jl. Melati No. 12, Jakarta Selatan'],
            ] as [$label, $value])
                <div class="flex flex-wrap gap-x-2">
                    <strong class="text-primary">{{ $label }}</strong>
                    <span class="text-muted">{{ $value }}</span>
                </div>
            @endforeach
        </div>
    </section>

    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
                <p class="mb-2 font-extrabold tracking-widest text-primary uppercase">
                    Kurasi Dapur Kami
                </p>
                <h2 class="text-heading font-extrabold tracking-tight">Koleksi Tema Sajian</h2>
            </div>
            <a
                href="{{ route('tema') }}"
                class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
                Lihat Semua Tema
            </a>
        </div>

        @if (count($menuThemes) > 0)
            <div class="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
                @foreach ($menuThemes as $theme)
                    <x-theme-card :theme="$theme" />
                @endforeach
            </div>
        @else
            <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
                <span
                    aria-hidden="true"
                    class="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                >
                    –
                </span>
                <h3 class="font-extrabold">Kurasi Tema Segera Hadir</h3>
                <p class="text-muted">Rangkaian tema sajian terbaru kami sedang dipersiapkan oleh tim kuliner.</p>
            </div>
        @endif
    </section>

    <section class="mx-auto grid w-full max-w-6xl items-center gap-5 px-4 py-9 sm:grid-cols-2 sm:px-8 sm:py-12">
        <img
            src="{{ asset('ruang-rasa/' . $gallery[0]['image'] . '.webp') }}"
            alt="{{ $gallery[0]['alt'] }}"
            class="aspect-[3/2] w-full rounded-lg object-cover"
        />
        <div class="max-w-md sm:pl-5">
            <p class="font-bold tracking-widest text-primary uppercase">Atmosfer Ruang Bersantap</p>
            <h2 class="mt-2 text-section font-extrabold">Ruang Eksklusif untuk Setiap Kebersamaan</h2>
            <p class="my-4 text-base text-muted">
                Baik untuk jamuan bisnis yang berkelas maupun santap malam intim bersama orang
                terkasih, kami menghadirkan ruang yang tenang dan pelayanan yang penuh perhatian.
            </p>
            <a
                href="{{ route('about') }}"
                class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
                Selami Kisah Kami
            </a>
        </div>
    </section>
@endsection
