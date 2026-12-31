@extends('layouts.customer')

@section('title', 'Galeri | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Sekilas Atmosfer</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Galeri
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Saksikan harmoni arsitektur ruang bersantap dan keelokan presentasi hidangan khas
                dapur {{ $settings['restaurantName'] }}.
            </p>
        </header>
        <div class="grid gap-4 sm:grid-cols-2">
            @foreach ($gallery as $item)
                <figure class="overflow-hidden rounded-lg border border-base-300 bg-base-100">
                    <img
                        src="{{ asset('ruang-rasa/' . $item['image'] . '.webp') }}"
                        alt="{{ $item['alt'] }}"
                        class="aspect-[3/2] w-full object-cover"
                    />
                    <figcaption class="p-4 font-bold">{{ $item['title'] }}</figcaption>
                </figure>
            @endforeach
        </div>
    </section>
@endsection
