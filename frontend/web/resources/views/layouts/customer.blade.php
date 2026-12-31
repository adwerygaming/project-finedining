@php
    $isHome = request()->routeIs('home');
    $activeKey = match (true) {
        request()->routeIs('home') => '',
        request()->routeIs('about') => 'about',
        request()->routeIs('tema', 'tema.show', 'promotions') => 'tema',
        request()->routeIs('gallery') => 'gallery',
        request()->routeIs('contact') => 'contact',
        request()->routeIs('faq') => 'faq',
        request()->routeIs('customer.*') => 'customer',
        default => '',
    };
    $navLinks = [
        [route('home'), 'Beranda', ''],
        [route('about'), 'Tentang Kami', 'about'],
        [route('tema'), 'Tema', 'tema'],
        [route('gallery'), 'Galeri', 'gallery'],
        [route('contact'), 'Kontak', 'contact'],
        [route('faq'), 'Pertanyaan Umum', 'faq'],
    ];
    $restaurantName = $settings['restaurantName'] ?? 'Restoran Ruang Rasa';
    $brandShort = preg_replace('/^Restoran\s+/', '', $restaurantName);
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <title>@yield('title', $restaurantName . ' | Pengalaman Bersantap & Reservasi Eksklusif')</title>
    <meta name="description" content="Nikmati kurasi hidangan Nusantara yang elegan, lakukan reservasi meja, dan kelola kunjungan Anda di Restoran Ruang Rasa." />
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}" />
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    @endif
</head>
<body class="bg-cream text-charcoal">
    <div
        data-theme="ruang-rasa"
        data-pwl-shell
        data-is-home="{{ $isHome ? '1' : '0' }}"
        class="pwl flex min-h-screen flex-col bg-base-200 text-base-content"
    >
        <div class="{{ $isHome ? 'fixed inset-x-0 top-0 z-30' : 'sticky top-0 z-30' }} print:hidden">
            <header
                id="pwl-header"
                data-transparent="{{ $isHome ? '1' : '0' }}"
                class="transition-colors duration-300 {{ $isHome ? 'border-b border-transparent bg-transparent text-white' : 'border-b border-base-300 bg-base-100 text-base-content shadow-xs' }}"
            >
                <div class="navbar mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
                    <a
                        href="{{ route('home') }}"
                        aria-label="Beranda {{ $restaurantName }}"
                        class="pwl-brand inline-flex min-h-11 items-center gap-2.5 font-extrabold {{ $isHome ? 'text-white' : 'text-primary' }}"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 36 36"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.3"
                            class="size-9 shrink-0 rounded-full bg-primary text-white"
                        >
                            <circle cx="18" cy="18" r="12" />
                            <path d="M13 22c1-9 8-11 11-10 0 7-3 10-11 10Zm0 0 7-6" />
                        </svg>
                        <span class="text-subheading tracking-tight">{{ $brandShort }}</span>
                    </a>

                    <button
                        type="button"
                        id="pwl-menu-toggle"
                        class="btn min-h-11 rounded-md px-4 py-2 text-sm font-bold lg:hidden {{ $isHome ? 'border border-white/60 bg-transparent text-white hover:bg-white/15' : 'btn-outline btn-primary bg-base-100' }}"
                        aria-expanded="false"
                        aria-controls="customer-navigation"
                    >
                        Menu
                    </button>

                    <nav
                        id="customer-navigation"
                        aria-label="Restoran"
                        class="hidden order-last w-full flex-col gap-1 border-t border-base-300 pt-3 lg:order-none lg:flex lg:w-auto lg:flex-row lg:flex-wrap lg:border-0 lg:pt-0"
                    >
                        @foreach ($navLinks as [$href, $label, $key])
                            @php $isActive = $activeKey === $key; @endphp
                            <a
                                href="{{ $href }}"
                                @if ($isActive) aria-current="page" @endif
                                data-nav-link
                                data-active="{{ $isActive ? '1' : '0' }}"
                                class="inline-flex min-h-11 items-center rounded-md px-3 font-bold {{ $isHome ? ($isActive ? 'bg-white/20 text-white' : 'text-white/90 hover:bg-white/15 hover:text-white') : ($isActive ? 'bg-accent text-primary' : 'text-muted hover:bg-base-200') }}"
                            >
                                {{ $label }}
                            </a>
                        @endforeach
                        <a
                            href="{{ route('customer.dashboard') }}"
                            data-portal-mobile-link
                            class="inline-flex min-h-11 items-center rounded-md px-3 font-bold lg:hidden {{ $isHome ? 'text-white' : 'text-primary' }}"
                        >
                            Portal Pelanggan →
                        </a>
                    </nav>

                    <div class="hidden lg:block">
                        <a
                            href="{{ route('customer.dashboard') }}"
                            class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                        >
                            Portal Pelanggan
                        </a>
                    </div>
                </div>
            </header>
        </div>

        <main id="pwl-main" tabindex="-1" class="grow focus:outline-none">
            <div class="demo-enter">
                @yield('content')
            </div>
        </main>

        <footer class="border-t border-base-300 bg-base-100 print:hidden">
            <div class="mx-auto grid max-w-6xl items-start gap-8 px-4 py-10 sm:grid-cols-3 sm:px-8">
                <div class="flex flex-col items-start gap-3">
                    <a
                        href="{{ route('home') }}"
                        class="inline-flex items-center gap-2.5 font-extrabold text-primary"
                    >
                        <svg
                            aria-hidden="true"
                            width="36"
                            height="36"
                            viewBox="0 0 36 36"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.3"
                            class="size-9 shrink-0 rounded-full bg-primary text-white"
                        >
                            <circle cx="18" cy="18" r="12" />
                            <path d="M13 22c1-9 8-11 11-10 0 7-3 10-11 10Zm0 0 7-6" />
                        </svg>
                        <span class="text-base tracking-tight whitespace-nowrap">{{ $restaurantName }}</span>
                    </a>
                    <a
                        href="mailto:fancydining@devanaditiya.my.id"
                        class="inline-flex items-center gap-2 text-sm text-muted hover:text-primary hover:underline"
                    >
                        <x-lucide-mail class="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>fancydining@devanaditiya.my.id</span>
                    </a>
                </div>

                <nav aria-label="Halaman publik">
                    <p class="text-xs font-extrabold tracking-widest text-primary uppercase">
                        Halaman
                    </p>
                    <ul class="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                        @foreach ($navLinks as [$href, $label])
                            <li>
                                <a class="text-muted hover:text-primary hover:underline" href="{{ $href }}">
                                    {{ $label }}
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </nav>

                <nav aria-label="Sosial media">
                    <p class="text-xs font-extrabold tracking-widest text-primary uppercase">
                        Sosial Media
                    </p>
                    <ul class="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                        @foreach ([
                            ['Facebook', 'https://facebook.com'],
                            ['Instagram', 'https://instagram.com'],
                            ['YouTube', 'https://youtube.com'],
                            ['TikTok', 'https://tiktok.com'],
                        ] as [$socialLabel, $socialUrl])
                            <li>
                                <a
                                    href="{{ $socialUrl }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="text-muted hover:text-primary hover:underline"
                                >
                                    {{ $socialLabel }}
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </nav>
            </div>
        </footer>

        <div id="pwl-toast" class="toast pointer-events-none fixed inset-x-4 bottom-4 z-20 flex items-end p-0">
            <div id="pwl-toast-box" class="sr-only">
                <p id="pwl-toast-message" role="status" class="px-2 font-semibold"></p>
                <button
                    type="button"
                    id="pwl-toast-close"
                    class="btn btn-ghost min-h-11 px-4"
                    aria-label="Tutup notifikasi"
                >
                    ×
                </button>
            </div>
        </div>
    </div>
</body>
</html>
