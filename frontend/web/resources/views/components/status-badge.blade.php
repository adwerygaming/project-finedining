@props(['status'])

@php
    $tone = \App\Support\MockRestaurantData::statusTone($status);
    $label = \App\Support\MockRestaurantData::statusLabel($status);
@endphp

<span class="badge badge-sm gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold {{ $tone }}">
    <span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-current"></span>
    {{ $label }}
</span>
