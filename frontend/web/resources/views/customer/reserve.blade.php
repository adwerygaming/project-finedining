@extends('layouts.customer')

@section('title', 'Reservasi Meja | ' . $settings['restaurantName'])

@section('content')
    @php
        $wizardSteps = [
            'Data Tamu',
            'Jadwal',
            'Meja',
            'Tema',
            'Pembayaran',
            'Konfirmasi',
            'Deposit',
            'Data Reservasi',
        ];
        $timeSlots = $timeSlots ?? \App\Support\MockRestaurantData::timeSlots();
        $paymentMethods = [
            [
                'id' => 'qris',
                'label' => 'QRIS',
                'logos' => [
                    ['file' => 'QRIS.png', 'alt' => 'QRIS'],
                ],
            ],
            [
                'id' => 'transfer',
                'label' => 'Transfer Bank (VA)',
                'logos' => [
                    ['file' => 'BCA.png', 'alt' => 'BCA'],
                    ['file' => 'BNI.png', 'alt' => 'BNI'],
                    ['file' => 'BRI.png', 'alt' => 'BRI'],
                    ['file' => 'BSI.png', 'alt' => 'BSI'],
                ],
            ],
            [
                'id' => 'card',
                'label' => 'Kartu Kredit / Debit',
                'logos' => [
                    ['file' => 'VISA.png', 'alt' => 'Visa'],
                    ['file' => 'Master Card.png', 'alt' => 'Mastercard'],
                ],
            ],
        ];
    @endphp

    <section
        class="mx-auto w-full max-w-4xl px-4 py-9 sm:px-8 sm:py-12"
        data-reserve-wizard
        data-duration="{{ $settings['durationMinutes'] }}"
        data-check-availability-url="{{ route('customer.reserve.check-availability', [], false) }}"
        data-tables-url="{{ route('customer.reserve.tables', [], false) }}"
        data-create-reservation-url="{{ route('customer.reserve.store', [], false) }}"
        data-booking-detail-url-template="{{ route('customer.bookings.show', ['code' => '__CODE__'], false) }}"
        data-opens-at="{{ $settings['opensAt'] }}"
        data-closes-at="{{ $settings['closesAt'] }}"
        data-area-labels='@json($areaLabels)'
    >
        <header class="mb-7 print:hidden">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Reservasi Eksklusif · Uang Muka 50%
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Reservasi Meja
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Lengkapi data tamu, jadwal kedatangan, pilihan meja, kurasi tema sajian, serta
                pembayaran uang muka 50% untuk sesi bersantap {{ $settings['durationMinutes'] }} menit di {{ $settings['restaurantName'] }}.
            </p>
        </header>

        <ol
            aria-label="Langkah reservasi"
            class="steps mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8 print:hidden"
        >
            @foreach ($wizardSteps as $idx => $label)
                <li
                    data-wizard-step-pill="{{ $idx }}"
                    @if ($idx === 0) aria-current="step" @endif
                    class="step rounded-md border p-2.5 text-left text-xs font-bold {{ $idx === 0 ? 'border-primary bg-primary text-primary-content' : 'border-base-300 bg-base-100 text-muted' }}"
                >
                    {{ $label }}
                </li>
            @endforeach
        </ol>

        <p
            id="wizard-error"
            role="alert"
            hidden
            class="mb-4 hidden empty:hidden rounded-md bg-red-100 p-3 text-sm font-semibold text-error"
        ></p>

        {{-- Step 1: Customer details (Name, Email, Phone) --}}
        <div data-wizard-panel="0" class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Data Tamu</h2>
            <p class="mt-2 text-muted">
                Lengkapi identitas pemesan untuk keperluan konfirmasi dan penerbitan bukti reservasi.
            </p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="grid min-w-0 gap-1.5 sm:col-span-2">
                    <label class="font-bold" for="wizard-name">
                        Nama Lengkap <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <input
                        id="wizard-name"
                        type="text"
                        value="{{ $user['name'] ?? '' }}"
                        placeholder="Contoh: Budi Santoso"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-name"
                        required
                    />
                    <p id="error-wizard-name" data-field-error="wizard-name" class="hidden text-xs font-semibold text-error"></p>
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-email">
                        Alamat Surel <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <input
                        id="wizard-email"
                        type="email"
                        value="{{ $user['email'] ?? '' }}"
                        placeholder="nama@domain.com"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-email"
                        required
                    />
                    <p id="error-wizard-email" data-field-error="wizard-email" class="hidden text-xs font-semibold text-error"></p>
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-phone">
                        Nomor Telepon <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <input
                        id="wizard-phone"
                        type="tel"
                        placeholder="081234567890"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-phone"
                        required
                    />
                    <p id="error-wizard-phone" data-field-error="wizard-phone" class="hidden text-xs font-semibold text-error"></p>
                </div>
            </div>
            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-next="1"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lanjutkan ke Jadwal →
                </button>
            </div>
        </div>

        {{-- Step 2: Reservation schedule (Date, Time) --}}
        <div data-wizard-panel="1" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Jadwal Kedatangan</h2>
            <p class="mt-2 text-muted">
                Jam Layanan: {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }} WIB.
            </p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-date">
                        Tanggal <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <input
                        id="wizard-date"
                        type="date"
                        value="{{ now()->addDay()->format('Y-m-d') }}"
                        min="{{ now()->format('Y-m-d') }}"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-date"
                        required
                    />
                    <p id="error-wizard-date" data-field-error="wizard-date" class="hidden text-xs font-semibold text-error"></p>
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-time">
                        Jam (WIB) <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <select
                        id="wizard-time"
                        class="select min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-time"
                        required
                    >
                        @foreach ($timeSlots as $slot)
                            <option value="{{ $slot }}" @selected($slot === '19:00')>{{ $slot }} WIB</option>
                        @endforeach
                    </select>
                    <p id="error-wizard-time" data-field-error="wizard-time" class="hidden text-xs font-semibold text-error"></p>
                </div>
            </div>
            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-prev="0"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    data-wizard-next="2"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Pilih Meja →
                </button>
            </div>
        </div>

        {{-- Step 3: Table & seating area --}}
        <div data-wizard-panel="2" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Pilih Meja</h2>
            <p class="mt-2 text-muted">
                Pilih area tempat duduk dan nomor meja yang tersedia sesuai jumlah tamu Anda.
            </p>

            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="grid min-w-0 gap-1.5">
                    <span class="font-bold">
                        Jumlah Tamu <span class="text-error" aria-hidden="true">*</span>
                    </span>
                    <div class="flex min-h-11 items-center overflow-hidden rounded-md border border-control bg-base-100">
                        <button
                            type="button"
                            data-guests-decrement
                            aria-label="Kurangi jumlah tamu"
                            class="btn btn-ghost min-h-11 rounded-none border-0 border-r border-control px-4 text-base font-bold"
                        >
                            -
                        </button>
                        <span
                            id="wizard-guests-display"
                            aria-live="polite"
                            class="flex-1 text-center text-sm font-extrabold tabular-nums"
                        >
                            2
                        </span>
                        <button
                            type="button"
                            data-guests-increment
                            aria-label="Tambah jumlah tamu"
                            class="btn btn-ghost min-h-11 rounded-none border-0 border-l border-control px-4 text-base font-bold"
                        >
                            +
                        </button>
                    </div>
                    <input id="wizard-guests" type="hidden" value="2" />
                    <p id="error-wizard-guests" data-field-error="wizard-guests" class="hidden text-xs font-semibold text-error"></p>
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-area">Area Tempat Duduk</label>
                    <select
                        id="wizard-area"
                        class="select min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                    >
                        <option value="Any">Semua Area</option>
                        @foreach ($areaLabels as $key => $label)
                            <option value="{{ $key }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </div>
            </div>

            @php
                $groupedTables = [];
                foreach ($tables as $table) {
                    $rawZone = (string) ($table['zona'] ?? '');
                    $areaKey = match (strtolower($rawZone)) {
                        'indoor' => 'Indoor',
                        'outdoor' => 'Outdoor',
                        'vip' => 'VIP',
                        default => $rawZone,
                    };
                    $groupedTables[$areaKey][] = $table;
                }

                $orderedZoneKeys = array_values(array_unique(array_merge(
                    array_keys($areaLabels),
                    array_keys($groupedTables)
                )));
                $isFirstTable = true;
            @endphp

            <div id="wizard-tables-list" class="mt-5 grid gap-5">
                @foreach ($orderedZoneKeys as $areaKey)
                    @if (!empty($groupedTables[$areaKey]))
                        @php
                            $areaLabel = $areaLabels[$areaKey] ?? $areaKey;
                        @endphp
                        <div data-table-group="{{ $areaKey }}" class="grid gap-3">
                            <div class="flex flex-row items-center gap-3">
                                <h3 class="text-sm font-extrabold tracking-wide text-primary uppercase">
                                    {{ $areaLabel }}
                                </h3>
                                <hr class="flex-1 border-base-300" />
                            </div>
                            <div class="grid gap-3 sm:grid-cols-2">
                                @foreach ($groupedTables[$areaKey] as $table)
                                    @php
                                        $tableId = $table['id_meja'];
                                        $tableNumber = $table['no_meja'] ?? $tableId;
                                        $tableCapacity = $table['kapasitas'];
                                    @endphp
                                    <label
                                        data-table-option
                                        data-table-id="{{ $tableId }}"
                                        data-table-area="{{ $areaKey }}"
                                        data-table-area-label="{{ $areaLabel }}"
                                        data-table-capacity="{{ $tableCapacity }}"
                                        data-table-label="{{ $tableNumber }} ({{ $areaLabel }} · {{ $tableCapacity }} kursi)"
                                        class="flex cursor-pointer items-center gap-3 rounded-lg border border-base-300 bg-base-100 p-4 hover:border-primary"
                                    >
                                        <input
                                            type="radio"
                                            name="wizard_table"
                                            value="{{ $tableId }}"
                                            class="radio radio-primary"
                                            @checked($isFirstTable)
                                        />
                                        <div class="flex flex-row items-center justify-between w-full">
                                            <p class="font-extrabold">{{ $tableNumber }}</p>
                                            <p class="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                                                <x-lucide-users class="h-4 w-4 shrink-0" aria-hidden="true" />
                                                <span>{{ $tableCapacity }}</span>
                                            </p>
                                        </div>
                                    </label>
                                    @php
                                        $isFirstTable = false;
                                    @endphp
                                @endforeach
                            </div>
                        </div>
                    @endif
                @endforeach
            </div>

            <div
                id="wizard-tables-empty"
                class="mt-5 {{ empty($tables) ? '' : 'hidden' }} rounded-lg border border-dashed border-control bg-base-200 p-5 text-center text-sm text-muted"
            >
                Tidak ada meja tersedia untuk kombinasi jumlah tamu dan area ini. Silakan ubah pilihan area atau jumlah tamu.
            </div>
            <p id="error-wizard-table" data-field-error="wizard-table" class="mt-2 hidden text-xs font-semibold text-error"></p>

            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-prev="1"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    data-wizard-next="3"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Pilih Tema →
                </button>
            </div>
        </div>

        {{-- Step 4: Tema (Pemilihan Tema) --}}
        <div data-wizard-panel="3" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Pemilihan Tema</h2>
            <p class="mt-2 text-muted">
                Pilih satu tema sajian. Setiap tema sudah mencakup rangkaian hidangan pembuka, utama, minuman, dan pencuci mulut per tamu.
            </p>

            <div id="wizard-themes-list" class="mt-5 grid gap-4">
                @forelse ($menuThemes as $index => $theme)
                    @php
                        $themeId = $theme['id_kategori'];
                        $themeName = $theme['nama_kategori'];
                        $themeTagline = $theme['deskripsi'] ?? '';
                        $themePrice = (int) round((float) ($theme['harga_paket'] ?? 0));
                        $themeItems = array_map(function (array $menu): array {
                            $course = strtolower((string) ($menu['course'] ?? ''));
                            $categoryLabel = match ($course) {
                                'pembuka' => 'Pembuka',
                                'utama' => 'Utama',
                                'minuman' => 'Minuman',
                                'penutup' => 'Penutup',
                                default => ucfirst($course),
                            };

                            return [
                                'id' => $menu['id_menu'] ?? null,
                                'category' => $categoryLabel,
                                'name' => $menu['nama_menu'] ?? '',
                            ];
                        }, $theme['menus'] ?? []);
                    @endphp
                    <label
                        data-theme-option
                        data-theme-id="{{ $themeId }}"
                        data-theme-name="{{ $themeName }}"
                        data-theme-price="{{ $themePrice }}"
                        data-theme-items="{{ json_encode($themeItems) }}"
                        class="block cursor-pointer rounded-lg border border-base-300 bg-base-100 p-4 transition-colors hover:border-primary"
                    >
                        <div class="flex flex-wrap items-start justify-between gap-3">
                            <div class="flex items-start gap-3">
                                <input
                                    type="radio"
                                    name="wizard_theme"
                                    value="{{ $themeId }}"
                                    class="radio radio-primary mt-0.5"
                                    @checked($index === 0)
                                />
                                <div>
                                    <p class="text-subheading font-extrabold">{{ $themeName }}</p>
                                    @if ($themeTagline !== '')
                                        <p class="mt-1 text-sm text-muted max-w-md">{{ $themeTagline }}</p>
                                    @endif
                                </div>
                            </div>
                            <span class="badge badge-md bg-accent px-3 py-2 font-extrabold text-primary">
                                {{ \App\Support\MockRestaurantData::rupiah($themePrice) }} / tamu
                            </span>
                        </div>

                        @if (!empty($themeItems))
                            <ul class="mt-4 grid gap-2 border-t border-base-300 pt-3 sm:grid-cols-2">
                                @foreach ($themeItems as $item)
                                    <li class="rounded-md bg-base-200 px-3 py-2 text-xs">
                                        <span class="font-bold text-primary">{{ $item['category'] }}:</span>
                                        <span class="font-medium text-base-content">{{ $item['name'] }}</span>
                                    </li>
                                @endforeach
                            </ul>
                        @endif
                    </label>
                @empty
                    <div class="rounded-lg border border-dashed border-control bg-base-200 p-5 text-center text-sm text-muted">
                        Tema belum tersedia saat ini. Silakan coba beberapa saat lagi.
                    </div>
                @endforelse
            </div>
            <p id="error-wizard-theme" data-field-error="wizard-theme" class="mt-2 hidden text-xs font-semibold text-error"></p>

            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-prev="2"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    data-wizard-next="4"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lanjutkan ke Pembayaran (DP) →
                </button>
            </div>
        </div>

        {{-- Step 5: Payment method selection (50% DP) --}}
        <div data-wizard-panel="4" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Pilih Metode Pembayaran</h2>
            <p class="mt-2 text-muted">
                Pilih metode pembayaran uang muka (deposit) sebesar 50% dari total paket pilihan Anda.
            </p>

            <div class="mt-5 grid gap-1.5">
                <span class="font-bold">
                    Metode Pembayaran <span class="text-error" aria-hidden="true">*</span>
                </span>
                <div class="grid gap-3 sm:grid-cols-3">
                    @foreach ($paymentMethods as $index => $method)
                        <label class="flex cursor-pointer flex-col justify-between gap-3 rounded-lg border border-base-300 bg-base-100 p-4 transition-colors hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-accent/30">
                            <span class="flex items-center gap-2 font-extrabold">
                                <input
                                    type="radio"
                                    name="wizard_payment_method"
                                    value="{{ $method['id'] }}"
                                    class="radio radio-primary radio-sm"
                                    @checked($index === 0)
                                />
                                <span>{{ $method['label'] }}</span>
                            </span>
                            <span class="flex flex-wrap items-center gap-2 pt-1">
                                @foreach ($method['logos'] as $logo)
                                    <img
                                        src="{{ asset('payment_provider_logo/' . rawurlencode($logo['file'])) }}"
                                        alt="{{ $logo['alt'] }}"
                                        class="{{ count($method['logos']) === 1 ? 'h-9' : 'h-7' }} w-auto max-w-full rounded bg-white object-contain px-1.5 py-0.5"
                                        loading="lazy"
                                    />
                                @endforeach
                            </span>
                        </label>
                    @endforeach
                </div>
                <p id="error-wizard-payment" data-field-error="wizard-payment" class="hidden text-xs font-semibold text-error"></p>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-prev="3"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    data-wizard-next="5"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lanjutkan ke Konfirmasi →
                </button>
            </div>
        </div>

        {{-- Step 6: Pre-payment reservation confirmation --}}
        <div data-wizard-panel="5" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Konfirmasi Reservasi</h2>
            <p class="mt-2 text-muted">
                Mohon tinjau kembali seluruh rincian reservasi dan metode pembayaran Anda sebelum melanjutkan ke pembayaran deposit 50%.
            </p>

            <div id="wizard-payment-summary" class="mt-5 grid gap-5"></div>

            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-prev="4"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    data-wizard-create-reservation
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Bayar Deposit 50%
                </button>
            </div>
        </div>

        {{-- Step 7: QR payment completion --}}
        <div data-wizard-panel="6" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-4">
                <div>
                    <p class="font-extrabold tracking-widest text-primary uppercase">Uang Muka 50%</p>
                    <h2 class="mt-1 text-section font-extrabold">Selesaikan Pembayaran</h2>
                </div>
                <span id="wizard-qr-method" class="badge badge-md bg-accent px-3 py-2 font-extrabold text-primary uppercase">
                    QRIS
                </span>
            </div>

            <div class="mt-5 grid gap-5 sm:grid-cols-2 sm:items-center">
                <div class="flex flex-col items-center justify-center rounded-lg border border-base-300 bg-base-200 p-5 text-center">
                    <img
                        id="wizard-qr-image"
                        src=""
                        alt="Kode QR Pembayaran Uang Muka"
                        class="hidden h-56 w-56 rounded-md border border-base-300 bg-white object-contain p-2"
                    />
                    <p id="wizard-qr-fallback" class="hidden text-sm text-muted">
                        Kode QR belum tersedia. Silakan lanjutkan konfirmasi setelah menyelesaikan pembayaran.
                    </p>
                    <p class="mt-3 text-xs text-muted">
                        Pindai kode QR di atas melalui aplikasi dompet digital atau perbankan seluler Anda.
                    </p>
                </div>

                <dl class="grid gap-3">
                    <div class="rounded-md bg-base-200 p-3">
                        <dt class="text-xs font-bold text-muted">Kode Reservasi</dt>
                        <dd id="wizard-qr-code" class="mt-1 text-base font-extrabold text-primary">-</dd>
                    </div>
                    <div class="rounded-md border border-primary/30 bg-accent p-3">
                        <dt class="text-xs font-bold text-primary">Nominal Uang Muka (50%)</dt>
                        <dd id="wizard-qr-amount" class="mt-1 text-lg font-extrabold text-primary">-</dd>
                    </div>
                    <div class="rounded-md bg-base-200 p-3">
                        <dt class="text-xs font-bold text-muted">Status Pembayaran</dt>
                        <dd id="wizard-qr-status" class="mt-1 text-sm font-semibold">Menunggu Pembayaran</dd>
                    </div>
                </dl>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-prev="5"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    ← Kembali
                </button>
                <button
                    type="button"
                    data-wizard-confirm-paid
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Saya Sudah Membayar →
                </button>
            </div>
        </div>

        {{-- Step 8: Reservation receipt --}}
        <div data-wizard-panel="7" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-4">
                <div>
                    <p class="font-extrabold tracking-widest text-primary uppercase">Konfirmasi Reservasi</p>
                    <h2 class="mt-1 text-section font-extrabold">Bukti Reservasi Anda</h2>
                </div>
                <span class="badge badge-sm badge-success bg-green-100 font-bold text-success">
                    Uang Muka 50% Diterima
                </span>
            </div>
            <p class="mt-3 text-muted">
                Simpan atau cetak bukti reservasi di bawah ini dan tunjukkan kepada tim penyambutan kami saat kedatangan.
            </p>
            <div id="wizard-ticket" class="mt-5 grid gap-5"></div>
            <div class="mt-6 flex flex-wrap gap-3 print:hidden">
                <button
                    type="button"
                    onclick="window.print()"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Cetak Bukti Reservasi
                </button>
                <a
                    id="wizard-detail-link"
                    href="{{ route('customer.bookings') }}"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lihat Detail Reservasi →
                </a>
                <a
                    href="{{ route('customer.bookings') }}"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Semua Reservasi
                </a>
            </div>
        </div>
    </section>
@endsection
