@extends('layouts.customer')

@section('title', 'Jelajahi Tema | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12" data-tema-page>
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Dari dapur kami</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Jelajahi Tema
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Pilih tema sajian lengkap dengan hidangan pembuka, utama, minuman, dan pencuci mulut.
            </p>
        </header>

        @if (count($menuThemes) > 0)
            <div class="mb-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <div role="group" aria-label="Kategori Tema" class="flex flex-wrap gap-2">
                    @foreach (array_merge([['id_kategori' => '', 'nama_kategori' => 'Semua Tema']], $menuThemes) as $index => $category)
                        <button
                            type="button"
                            data-tema-category="{{ $category['id_kategori'] }}"
                            aria-pressed="{{ $index === 0 ? 'true' : 'false' }}"
                            class="btn min-h-11 rounded-md border px-4 font-bold {{ $index === 0 ? 'btn-primary border-primary bg-primary text-primary-content' : 'btn-outline btn-primary border-control bg-base-100 text-primary hover:bg-accent' }}"
                        >
                            {{ $category['nama_kategori'] }}
                        </button>
                    @endforeach
                </div>
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="tema-search">Cari Tema</label>
                    <input
                        id="tema-search"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        type="search"
                        placeholder="Cari nama tema atau hidangan"
                    />
                </div>
            </div>

            <div id="tema-grid" class="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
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
                <h3 class="font-extrabold">Tema segera hadir</h3>
                <p class="text-muted">Saat ini belum ada tema hidangan yang tersedia.</p>
            </div>
        @endif
    </section>
@endsection
