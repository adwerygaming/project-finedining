@extends('layouts.customer')

@section('title', 'Reservasi Meja | ' . $settings['restaurantName'])

@section('content')
    @php
        $wizardSteps = [
            'Customer',
            'Reservasi',
            'Meja',
            'Menu',
            'Pembayaran (DP)',
            'Hasil (Receipt)',
        ];
        $timeSlots = ['11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'];
        $paymentMethods = [
            ['id' => 'QRIS', 'label' => 'QRIS', 'desc' => 'Scan QR instan dari aplikasi e-wallet atau mobile banking.'],
            ['id' => 'Transfer Bank (VA)', 'label' => 'Transfer Bank (Virtual Account)', 'desc' => 'Pembayaran via Virtual Account BCA, Mandiri, BNI, atau BRI.'],
            ['id' => 'Kartu Kredit / Debit', 'label' => 'Kartu Kredit / Debit', 'desc' => 'Visa, Mastercard, atau kartu debit berlogo GPN/Visa.'],
        ];
    @endphp

    <section
        class="mx-auto w-full max-w-4xl px-4 py-9 sm:px-8 sm:py-12"
        data-reserve-wizard
        data-duration="{{ $settings['durationMinutes'] }}"
        data-check-availability-url="{{ route('customer.reserve.check-availability') }}"
        data-tables-url="{{ route('customer.reserve.tables') }}"
        data-area-labels='@json($areaLabels)'
    >
        <header class="mb-7 print:hidden">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Pemesanan meja · DP 50%
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Reservasi Meja
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Lengkapi data pelanggan, jadwal kedatangan, pilihan meja, tema menu, dan pembayaran DP 50% untuk
                durasi {{ $settings['durationMinutes'] }} menit di {{ $settings['restaurantName'] }}.
            </p>
        </header>

        <ol
            aria-label="Langkah reservasi"
            class="steps mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6 print:hidden"
        >
            @foreach ($wizardSteps as $idx => $label)
                <li
                    data-wizard-step-pill="{{ $idx }}"
                    @if ($idx === 0) aria-current="step" @endif
                    class="step rounded-md border p-2.5 text-left text-xs font-bold {{ $idx === 0 ? 'border-primary bg-primary text-primary-content' : 'border-base-300 bg-base-100 text-muted' }}"
                >
                    <span class="mr-1">{{ $idx + 1 }}.</span>
                    {{ $label }}
                </li>
            @endforeach
        </ol>

        <p
            id="wizard-error"
            role="alert"
            class="alert alert-error mb-4 hidden rounded-md border-0 bg-red-100 p-3 text-error"
        ></p>

        {{-- Step 1: Customer (Nama, Email, No HP) --}}
        <div data-wizard-panel="0" class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">1. Data Customer</h2>
            <p class="mt-2 text-muted">
                Masukkan identitas pemesan untuk keperluan konfirmasi dan receipt reservasi.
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
                        Email <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <input
                        id="wizard-email"
                        type="email"
                        value="{{ $user['email'] ?? '' }}"
                        placeholder="nama@contoh.com"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-email"
                        required
                    />
                    <p id="error-wizard-email" data-field-error="wizard-email" class="hidden text-xs font-semibold text-error"></p>
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-phone">
                        No HP <span class="text-error" aria-hidden="true">*</span>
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
                    Lanjutkan ke Reservasi →
                </button>
            </div>
        </div>

        {{-- Step 2: Reservasi (Tgl, Jam, Jumlah Orang) --}}
        <div data-wizard-panel="1" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">2. Detail Reservasi</h2>
            <p class="mt-2 text-muted">
                Jam operasional {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }} ({{ $settings['timeZone'] }}).
            </p>
            <div class="mt-5 grid gap-4 sm:grid-cols-3">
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
                        Jam <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <select
                        id="wizard-time"
                        class="select min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-time"
                        required
                    >
                        @foreach ($timeSlots as $slot)
                            <option value="{{ $slot }}" @selected($slot === '19:00')>{{ $slot }}</option>
                        @endforeach
                    </select>
                    <p id="error-wizard-time" data-field-error="wizard-time" class="hidden text-xs font-semibold text-error"></p>
                </div>

                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-guests">
                        Jumlah Orang <span class="text-error" aria-hidden="true">*</span>
                    </label>
                    <input
                        id="wizard-guests"
                        type="number"
                        min="1"
                        max="12"
                        value="2"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        aria-describedby="error-wizard-guests"
                        required
                    />
                    <p id="error-wizard-guests" data-field-error="wizard-guests" class="hidden text-xs font-semibold text-error"></p>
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

        {{-- Step 3: Meja (Nomor Meja, Tipe Meja/Section) --}}
        <div data-wizard-panel="2" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">3. Pilih Meja</h2>
            <p class="mt-2 text-muted">
                Pilih tipe meja / section dan nomor meja yang tersedia sesuai jumlah tamu Anda.
            </p>

            <div class="mt-5 grid min-w-0 gap-1.5 sm:max-w-xs">
                <label class="font-bold" for="wizard-area">Tipe Meja / Section</label>
                <select
                    id="wizard-area"
                    class="select min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                >
                    <option value="Any">Semua Section</option>
                    @foreach ($areaLabels as $key => $label)
                        <option value="{{ $key }}">{{ $label }}</option>
                    @endforeach
                </select>
            </div>

            <div id="wizard-tables-list" class="mt-5 grid gap-3 sm:grid-cols-2">
                @foreach ($tables as $index => $table)
                    @php
                        $tableId = $table['idMeja'];
                        $tableNumber = $table['noMeja'] ?? $tableId;
                        $tableCapacity = $table['kapasitas'];
                        $rawZone = (string) ($table['zona'] ?? '');
                        $areaKey = match (strtolower($rawZone)) {
                            'indoor' => 'Indoor',
                            'outdoor' => 'Outdoor',
                            'vip' => 'VIP',
                            default => $rawZone,
                        };
                        $areaLabel = $areaLabels[$areaKey] ?? $areaKey;
                    @endphp
                    <label
                        data-table-option
                        data-table-id="{{ $tableId }}"
                        data-table-area="{{ $areaKey }}"
                        data-table-area-label="{{ $areaLabel }}"
                        data-table-capacity="{{ $tableCapacity }}"
                        data-table-label="Meja {{ $tableNumber }} ({{ $areaLabel }} · {{ $tableCapacity }} kursi)"
                        class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-base-300 bg-base-100 p-4 hover:border-primary"
                    >
                        <div class="flex items-center gap-3">
                            <input
                                type="radio"
                                name="wizard_table"
                                value="{{ $tableId }}"
                                class="radio radio-primary"
                                @checked($index === 0)
                            />
                            <div>
                                <p class="font-extrabold">Meja {{ $tableNumber }}</p>
                                <p class="text-sm text-muted">
                                    {{ $areaLabel }} · Kapasitas {{ $tableCapacity }} tamu
                                </p>
                            </div>
                        </div>
                        <span class="badge badge-sm badge-success bg-green-100 font-bold text-success">
                            Tersedia
                        </span>
                    </label>
                @endforeach
            </div>

            <div
                id="wizard-tables-empty"
                class="mt-5 {{ empty($tables) ? '' : 'hidden' }} rounded-lg border border-dashed border-control bg-base-200 p-5 text-center text-sm text-muted"
            >
                Tidak ada meja tersedia untuk kombinasi jumlah tamu dan section ini. Silakan ubah section atau jumlah orang.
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
                    Pilih Tema Menu →
                </button>
            </div>
        </div>

        {{-- Step 4: Menu (Pemilihan Tema Makanan) --}}
        <div data-wizard-panel="3" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">4. Pemilihan Tema Makanan</h2>
            <p class="mt-2 text-muted">
                Pilih satu tema sajian. Setiap tema sudah mencakup rangkaian hidangan pembuka, utama, minuman, dan pencuci mulut per tamu.
            </p>

            <div id="wizard-themes-list" class="mt-5 grid gap-4">
                @foreach ($menuThemes as $index => $theme)
                    <label
                        data-theme-option
                        data-theme-id="{{ $theme['id'] }}"
                        data-theme-name="{{ $theme['name'] }}"
                        data-theme-price="{{ $theme['pricePerGuest'] }}"
                        data-theme-items="{{ json_encode($theme['items']) }}"
                        class="block cursor-pointer rounded-lg border border-base-300 bg-base-100 p-4 transition-colors hover:border-primary"
                    >
                        <div class="flex flex-wrap items-start justify-between gap-3">
                            <div class="flex items-start gap-3">
                                <input
                                    type="radio"
                                    name="wizard_theme"
                                    value="{{ $theme['id'] }}"
                                    class="radio radio-primary mt-0.5"
                                    @checked($index === 0)
                                />
                                <div>
                                    <p class="text-subheading font-extrabold">{{ $theme['name'] }}</p>
                                    <p class="mt-1 text-sm text-muted">{{ $theme['tagline'] }}</p>
                                </div>
                            </div>
                            <span class="badge badge-md bg-accent px-3 py-2 font-extrabold text-primary">
                                {{ \App\Support\MockRestaurantData::rupiah($theme['pricePerGuest']) }} / tamu
                            </span>
                        </div>

                        <ul class="mt-4 grid gap-2 border-t border-base-300 pt-3 sm:grid-cols-2">
                            @foreach ($theme['items'] as $item)
                                <li class="rounded-md bg-base-200 px-3 py-2 text-xs">
                                    <span class="font-bold text-primary">{{ $item['category'] }}:</span>
                                    <span class="font-medium text-base-content">{{ $item['name'] }}</span>
                                </li>
                            @endforeach
                        </ul>
                    </label>
                @endforeach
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

        {{-- Step 5: Pembayaran (DP 50%) --}}
        <div data-wizard-panel="4" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">5. Pembayaran (DP 50%)</h2>
            <p class="mt-2 text-muted">
                Periksa ringkasan reservasi dan selesaikan pembayaran uang muka (DP) sebesar 50% dari total paket.
            </p>

            <dl id="wizard-payment-summary" class="mt-5 grid gap-3 sm:grid-cols-2"></dl>

            <div class="mt-5 grid gap-1.5">
                <span class="font-bold">
                    Metode Pembayaran <span class="text-error" aria-hidden="true">*</span>
                </span>
                <div class="grid gap-3 sm:grid-cols-3">
                    @foreach ($paymentMethods as $index => $method)
                        <label class="flex cursor-pointer flex-col gap-1 rounded-lg border border-base-300 bg-base-100 p-3.5 hover:border-primary">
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
                            <span class="text-xs text-muted">{{ $method['desc'] }}</span>
                        </label>
                    @endforeach
                </div>
                <p id="error-wizard-payment" data-field-error="wizard-payment" class="hidden text-xs font-semibold text-error"></p>
            </div>

            <div class="mt-4 grid min-w-0 gap-1.5">
                <label class="font-bold" for="wizard-notes">Catatan Tambahan (Opsional)</label>
                <textarea
                    id="wizard-notes"
                    rows="2"
                    placeholder="Alergi makanan, kursi bayi, atau catatan khusus lainnya..."
                    class="textarea w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                ></textarea>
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
                    data-wizard-submit
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Bayar DP &amp; Konfirmasi →
                </button>
            </div>
        </div>

        {{-- Step 6: Hasil (Receipt) --}}
        <div data-wizard-panel="5" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-4">
                <div>
                    <p class="font-extrabold tracking-widest text-primary uppercase">Bukti Reservasi · Receipt</p>
                    <h2 class="mt-1 text-section font-extrabold">Pembayaran DP Berhasil</h2>
                </div>
                <span class="badge badge-sm badge-success bg-green-100 font-bold text-success">
                    DP 50% Dibayar
                </span>
            </div>
            <p class="mt-3 text-muted">
                Simpan atau cetak receipt di bawah ini sebagai bukti reservasi meja dan pembayaran DP Anda.
            </p>
            <dl id="wizard-ticket" class="mt-5 grid gap-3 sm:grid-cols-2"></dl>
            <div class="mt-6 flex flex-wrap gap-3 print:hidden">
                <button
                    type="button"
                    onclick="window.print()"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Cetak Receipt
                </button>
                <a
                    href="{{ route('customer.bookings') }}"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lihat Reservasi Saya →
                </a>
            </div>
        </div>
    </section>
@endsection
