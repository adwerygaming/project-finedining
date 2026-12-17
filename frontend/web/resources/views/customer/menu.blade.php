@extends('layouts.customer')

@section('title', 'Jelajahi Menu | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12" data-menu-page>
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Dari dapur kami</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Jelajahi Menu
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Nikmati hidangan khas Indonesia, minuman segar, dan pilihan pencuci mulut.
            </p>
        </header>

        <div class="mb-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div role="group" aria-label="Kategori Menu" class="flex flex-wrap gap-2">
                @foreach (array_merge([['id' => '', 'name' => 'Semua Hidangan']], $categories) as $index => $category)
                    <button
                        type="button"
                        data-menu-category="{{ $category['id'] }}"
                        aria-pressed="{{ $index === 0 ? 'true' : 'false' }}"
                        class="btn min-h-11 rounded-md border px-4 font-bold {{ $index === 0 ? 'btn-primary border-primary bg-primary text-primary-content' : 'btn-outline btn-primary border-control bg-base-100 text-primary hover:bg-accent' }}"
                    >
                        {{ $category['name'] }}
                    </button>
                @endforeach
            </div>
            <div class="grid min-w-0 gap-1.5">
                <label class="font-bold" for="menu-search">Cari Menu</label>
                <input
                    id="menu-search"
                    class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                    type="search"
                    placeholder="Cari nama hidangan"
                />
            </div>
        </div>

        <div id="menu-grid" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @foreach ($items as $item)
                <x-dish-card :item="$item" />
            @endforeach
        </div>

        <div
            id="menu-empty"
            class="alert hidden justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center"
        >
            <span
                aria-hidden="true"
                class="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
                –
            </span>
            <h3 class="font-extrabold">Hidangan tidak ditemukan</h3>
            <p class="text-muted">Coba kategori atau kata kunci lain.</p>
        </div>
    </section>
@endsection
