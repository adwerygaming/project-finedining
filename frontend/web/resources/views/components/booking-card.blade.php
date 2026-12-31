@props(['booking', 'showCancel' => true])

@php
    $detailUrl = route('customer.bookings.show', ['code' => $booking['id']]);
@endphp

<article
    class="card min-w-0 overflow-hidden rounded-lg border border-base-300 bg-base-100 transition-colors hover:border-primary"
    data-booking-card="{{ $booking['id'] }}"
>
    <a
        href="{{ $detailUrl }}"
        class="group block p-5 focus:outline-none sm:p-6"
        aria-label="Lihat detail reservasi {{ $booking['id'] }}"
    >
        <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-subheading font-extrabold transition-colors group-hover:text-primary">
                {{ $booking['dateLabel'] }}
            </h3>
            <span aria-live="polite" data-booking-badge>
                <x-status-badge :status="$booking['status']" />
            </span>
        </div>

        <p class="mt-2 font-semibold">
            {{ $booking['tableLabel'] }} · {{ $booking['guests'] }} tamu
        </p>

        @if (!empty($booking['themeName']))
            <p class="mt-1 text-sm text-muted">
                Tema Sajian: <span class="font-semibold text-base-content">{{ $booking['themeName'] }}</span>
            </p>
        @endif

        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-base-300/70 pt-3">
            <p class="font-mono text-xs font-bold tracking-wider text-muted break-all">
                {{ $booking['id'] }}
            </p>
            <span class="inline-flex items-center gap-1 text-sm font-bold text-primary group-hover:underline">
                Lihat Detail →
            </span>
        </div>
    </a>

    @if ($showCancel && in_array($booking['status'], ['Pending', 'Confirmed'], true))
        <div class="border-t border-base-300 bg-base-200/40 px-5 py-3.5 sm:px-6 print:hidden" data-booking-footer>
            <p class="text-xs text-muted" data-booking-deadline>
                {{ $booking['canCancel'] ? 'Batalkan sebelum ' . $booking['deadlineLabel'] . '.' : 'Batas waktu pembatalan telah lewat.' }}
            </p>
            @if ($booking['canCancel'])
                <div class="mt-2.5 flex flex-wrap gap-2" data-booking-actions>
                    <button
                        type="button"
                        data-cancel-start="{{ $booking['id'] }}"
                        class="btn btn-outline btn-primary min-h-10 rounded-md bg-base-100 px-4 py-1.5 text-xs font-bold"
                    >
                        Batalkan Reservasi
                    </button>
                    <div class="hidden flex-col gap-2" data-cancel-confirm="{{ $booking['id'] }}">
                        <p class="text-xs font-medium text-muted">
                            Uang muka (DP) yang telah dibayarkan tidak dapat dikembalikan.
                        </p>
                        <div class="flex flex-wrap gap-2">
                            <button
                                type="button"
                                data-cancel-submit="{{ $booking['id'] }}"
                                data-cancel-url="{{ route('customer.bookings.cancel', ['code' => $booking['id']], false) }}"
                                class="btn btn-primary min-h-10 rounded-md px-4 py-1.5 text-xs font-bold"
                            >
                                Konfirmasi Pembatalan
                            </button>
                            <button
                                type="button"
                                data-cancel-abort="{{ $booking['id'] }}"
                                class="btn btn-outline btn-primary min-h-10 rounded-md bg-base-100 px-4 py-1.5 text-xs font-bold"
                            >
                                Pertahankan Reservasi
                            </button>
                        </div>
                    </div>
                </div>
            @endif
        </div>
    @endif
</article>
