@props([
    'value' => '',
    'label' => 'Barcode Kode Reservasi',
    'helper' => 'Tunjukkan barcode ini kepada tim penyambutan kami saat kedatangan untuk pemindaian cepat.',
])

@php
    $code = trim((string) $value);
    $svg = $code !== '' ? \App\Support\Code128Barcode::renderSvg($code) : '';
@endphp

@if ($svg !== '')
    <div {{ $attributes->merge(['class' => 'flex flex-col items-center rounded-lg border border-base-300 bg-white px-5 py-5 text-center']) }}>
        <p class="text-xs font-extrabold tracking-widest text-primary uppercase">
            {{ $label }}
        </p>
        <div
            class="mt-3 w-full max-w-md overflow-x-auto rounded bg-white px-6 py-3 [&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-w-full"
            role="img"
            aria-label="Barcode kode reservasi {{ $code }}"
        >
            {!! $svg !!}
        </div>
        <p class="mt-2 font-mono text-base font-extrabold tracking-[0.2em] text-base-content">
            {{ $code }}
        </p>
        @if ($helper !== '')
            <p class="mt-1.5 max-w-md text-xs text-muted">
                {{ $helper }}
            </p>
        @endif
    </div>
@endif
