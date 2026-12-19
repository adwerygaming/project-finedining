@extends('layouts.customer')

@section('title', 'Promo | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Penawaran Saat Ini</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">Promo</h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Lihat pilihan promo saat ini. Harga mengikuti menu restoran.
            </p>
        </header>

        @if (count($items))
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                @foreach ($items as $item)
                    <x-dish-card :item="$item" />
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
                <h3 class="font-extrabold">Belum ada promo</h3>
                <p class="text-muted">
                    Lihat tema lengkap untuk mengetahui hidangan yang tersedia.
                </p>
                <a
                    href="{{ route('tema') }}"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Lihat Tema
                </a>
            </div>
        @endif
    </section>
@endsection
