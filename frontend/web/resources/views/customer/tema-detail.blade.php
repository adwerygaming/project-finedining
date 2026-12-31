@extends('layouts.customer')

@section('title', ($theme['nama_kategori'] ?? 'Tema Sajian Tidak Ditemukan') . ' | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <nav class="breadcrumbs" aria-label="Jejak navigasi">
            <a
                href="{{ route('tema') }}"
                class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
                ← Kembali ke Koleksi Tema
            </a>
        </nav>

        @if ($theme)
            @php
                $themeName = $theme['nama_kategori'] ?? 'Tema Sajian';
                $themeDesc = $theme['deskripsi'] ?? '';
                $themePrice = (int) round((float) ($theme['harga_paket'] ?? 0));
                $themeMenus = $theme['menus'] ?? [];
            @endphp
            <div class="card mt-6 min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-8">
                <div class="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p class="font-extrabold tracking-widest text-primary uppercase">
                            Kurasi Tema Sajian
                        </p>
                        <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                            {{ $themeName }}
                        </h1>
                        @if ($themeDesc !== '')
                            <p class="mt-3 max-w-2xl text-base text-muted">
                                {{ $themeDesc }}
                            </p>
                        @endif
                    </div>
                    <span class="badge badge-lg bg-accent px-4 py-3 font-extrabold text-primary">
                        {{ \App\Support\MockRestaurantData::rupiah($themePrice) }} / tamu
                    </span>
                </div>

                @if (!empty($themeMenus))
                    <div class="mt-6 border-t border-base-300 pt-5">
                        <h2 class="text-subheading font-extrabold">Rangkaian Hidangan</h2>
                        <ul class="mt-3 grid gap-3 sm:grid-cols-2">
                            @foreach ($themeMenus as $menu)
                                @php
                                    $course = strtolower((string) ($menu['course'] ?? ''));
                                    $courseLabel = match ($course) {
                                        'pembuka' => 'Pembuka',
                                        'utama' => 'Utama',
                                        'minuman' => 'Minuman',
                                        'penutup' => 'Penutup',
                                        default => ucfirst($course),
                                    };
                                @endphp
                                <li class="rounded-md bg-base-200 px-4 py-3 text-sm">
                                    <span class="font-bold text-primary">{{ $courseLabel }}:</span>
                                    <span class="font-medium text-base-content">{{ $menu['nama_menu'] ?? '' }}</span>
                                </li>
                            @endforeach
                        </ul>
                    </div>
                @endif

                <div class="mt-6">
                    <a
                        href="{{ route('customer.reserve') }}"
                        class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                    >
                        Reservasi Tema Ini →
                    </a>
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
                    <h3 class="font-extrabold">Tema Sajian Tidak Ditemukan</h3>
                    <p class="text-muted">Tema sajian yang Anda cari saat ini belum tersedia.</p>
                </div>
            </div>
        @endif
    </section>
@endsection
