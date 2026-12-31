@extends('layouts.customer')

@section('title', 'Pertanyaan Umum | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Panduan Tamu
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Pertanyaan Umum
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Informasi mengenai reservasi, sesi bersantap, dan layanan tamu di {{ $settings['restaurantName'] }}.
            </p>
        </header>
        <div class="grid max-w-3xl gap-3">
            @foreach ($faqs as $faq)
                <details class="collapse rounded-md border border-base-300 bg-base-100 px-4">
                    <summary class="collapse-title min-h-11 cursor-pointer px-0 py-3 font-bold">
                        {{ $faq['question'] }}
                    </summary>
                    <p class="collapse-content pb-4 text-muted">{{ $faq['answer'] }}</p>
                </details>
            @endforeach
        </div>
    </section>
@endsection
