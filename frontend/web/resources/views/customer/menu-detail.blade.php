@extends('layouts.customer')

@section('title', ($item['name'] ?? 'Hidangan tidak ditemukan') . ' | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <nav class="breadcrumbs" aria-label="Jejak navigasi">
            <a
                href="{{ route('menu') }}"
                class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
                ← Kembali ke Menu
            </a>
        </nav>

        @if ($item)
            <div class="mt-6 grid items-start gap-6 sm:grid-cols-2">
                @if (!empty($item['image']))
                    <img
                        src="{{ asset('ruang-rasa/' . $item['image'] . '.webp') }}"
                        alt="{{ $item['name'] }}"
                        class="aspect-[4/3] w-full rounded-lg object-cover"
                    />
                @else
                    <div
                        class="grid aspect-[4/3] w-full place-items-center rounded-lg bg-accent text-primary"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 80 80"
                            class="size-24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1"
                        >
                            <circle cx="40" cy="40" r="31" />
                            <circle cx="40" cy="40" r="23" />
                            <path d="M33 49c0-12 3-21 16-18 0 12-5 18-16 18Zm0 0 10-10" />
                        </svg>
                    </div>
                @endif

                <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                    <header class="mb-7">
                        <p class="font-extrabold tracking-widest text-primary uppercase">
                            {{ $categoryName }}
                        </p>
                        <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                            {{ $item['name'] }}
                        </h1>
                        <p class="mt-3 max-w-2xl text-base text-muted">
                            {{ $item['description'] }}
                        </p>
                    </header>

                    <div class="flex flex-wrap items-center gap-2 font-bold text-primary">
                        @if (($item['promotionalPrice'] ?? null) !== null)
                            <del class="text-muted">{{ \App\Support\MockRestaurantData::rupiah($item['price']) }}</del>
                        @endif
                        {{ \App\Support\MockRestaurantData::rupiah($item['promotionalPrice'] ?? $item['price']) }}
                    </div>

                    <p class="mt-3 font-bold {{ $item['available'] ? 'text-success' : 'text-muted' }}">
                        {{ $item['available'] ? 'Tersedia' : 'Sedang Tidak Tersedia' }}
                    </p>

                    <div class="mt-6">
                        <a
                            href="{{ route('customer.reserve') }}"
                            class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                        >
                            Reservasi Meja
                        </a>
                    </div>
                </div>
            </div>
        @else
            <div class="mt-6">
                <div class="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
                    <span
                        aria-hidden="true"
                        class="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                    >
                        –
                    </span>
                    <h3 class="font-extrabold">Hidangan tidak ditemukan</h3>
                    <p class="text-muted">Hidangan ini mungkin sudah tidak tercantum di menu.</p>
                </div>
            </div>
        @endif
    </section>
@endsection
