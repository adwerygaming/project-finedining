@props(['item'])

@php
    $hasPromo = ($item['promotionalPrice'] ?? null) !== null;
    $displayPrice = $item['promotionalPrice'] ?? $item['price'];
@endphp

<article
    class="card min-w-0 overflow-hidden rounded-lg border border-base-300 bg-base-100"
    data-dish-card
    data-category-id="{{ $item['categoryId'] }}"
    data-search-text="{{ strtolower($item['name'] . ' ' . $item['description']) }}"
>
    @if (!empty($item['image']))
        <img
            src="{{ asset('ruang-rasa/' . $item['image'] . '.webp') }}"
            alt="{{ $item['name'] }}"
            class="aspect-[4/3] w-full object-cover"
        />
    @else
        <div
            class="grid aspect-[4/3] w-full place-items-center bg-accent text-primary"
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

    <div class="p-5">
        <div class="flex flex-wrap items-start justify-between gap-2">
            <h3 class="text-subheading font-extrabold tracking-tight">
                {{ $item['name'] }}
            </h3>
            <div class="flex flex-wrap items-center gap-2 font-bold text-primary">
                @if ($hasPromo)
                    <del class="text-muted">{{ \App\Support\MockRestaurantData::rupiah($item['price']) }}</del>
                @endif
                {{ \App\Support\MockRestaurantData::rupiah($displayPrice) }}
            </div>
        </div>
        <p class="mt-2 text-muted">{{ $item['description'] }}</p>
        <a
            href="{{ route('tema.show', ['id' => $item['id']]) }}"
            class="mt-2 inline-flex min-h-11 items-center font-bold text-primary hover:underline"
        >
            Lihat Detail Sajian
            <span aria-hidden="true" class="ml-2">↗</span>
        </a>
    </div>
</article>
