@props(['theme'])

@php
    $themeId = $theme['id_kategori'] ?? null;
    $themeName = $theme['nama_kategori'] ?? 'Tema';
    $themeDesc = $theme['deskripsi'] ?? '';
    $themePrice = (int) round((float) ($theme['harga_paket'] ?? 0));
    $themeMenus = $theme['menus'] ?? [];
    $searchText = strtolower($themeName . ' ' . $themeDesc . ' ' . implode(' ', array_map(
        fn (array $m): string => (string) ($m['nama_menu'] ?? ''),
        $themeMenus
    )));
@endphp

<article
    {{ $attributes->merge(['class' => 'card flex w-[85vw] max-w-md shrink-0 snap-start flex-col justify-between rounded-lg border border-base-300 bg-base-100 p-5 sm:w-[26rem] sm:p-6']) }}
    data-dish-card
    data-category-id="{{ $themeId }}"
    data-search-text="{{ $searchText }}"
>
    <div>
        <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
                <h3 class="text-subheading font-extrabold">{{ $themeName }}</h3>
                @if ($themeDesc !== '')
                    <p class="mt-1 text-sm text-muted">{{ $themeDesc }}</p>
                @endif
            </div>
            <span class="badge badge-md bg-accent px-3 py-2 font-extrabold text-primary">
                {{ \App\Support\MockRestaurantData::rupiah($themePrice) }} / tamu
            </span>
        </div>

        @if (!empty($themeMenus))
            <ul class="mt-4 grid gap-2 border-t border-base-300 pt-3 sm:grid-cols-2">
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
                    <li class="rounded-md bg-base-200 px-3 py-2 text-xs">
                        <span class="font-bold text-primary">{{ $courseLabel }}:</span>
                        <span class="font-medium text-base-content">{{ $menu['nama_menu'] ?? '' }}</span>
                    </li>
                @endforeach
            </ul>
        @endif
    </div>

    <div class="mt-4 flex flex-wrap gap-2 pt-2">
        <a
            href="{{ route('customer.reserve') }}"
            class="btn btn-outline btn-primary min-h-10 rounded-md bg-base-100 px-4 py-2 text-xs font-bold"
        >
            Reservasi Tema Ini →
        </a>
        @if ($themeId !== null)
            <a
                href="{{ route('tema.show', ['id' => $themeId]) }}"
                class="btn btn-ghost min-h-10 rounded-md px-3 py-2 text-xs font-bold text-primary"
            >
                Rincian Tema ↗
            </a>
        @endif
    </div>
</article>
