@extends('layouts.customer')

@section('title', 'Penawaran Istimewa | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Penawaran Eksklusif</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">Penawaran Istimewa</h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Temukan keistimewaan musiman dan penawaran terpilih yang kami hadirkan khusus bagi para tamu {{ $settings['restaurantName'] }}.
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
                <h3 class="font-extrabold">Belum Ada Penawaran Musiman</h3>
                <p class="text-muted">
                    Jelajahi koleksi tema sajian lengkap kami untuk merencanakan pengalaman bersantap Anda.
                </p>
                <a
                    href="{{ route('tema') }}"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Jelajahi Koleksi Tema
                </a>
            </div>
        @endif
    </section>
@endsection
