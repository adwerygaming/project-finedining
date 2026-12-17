@extends('layouts.customer')

@section('title', 'Reservasi Meja | ' . $settings['restaurantName'])

@section('content')
    @php
        $wizardSteps = [
            'Tanggal & Waktu',
            'Jumlah Tamu',
            'Pilih Meja',
            'Data Pemesan',
            'Ringkasan',
            'Konfirmasi',
        ];
        $timeSlots = ['11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'];
    @endphp

    <section
        class="mx-auto w-full max-w-4xl px-4 py-9 sm:px-8 sm:py-12"
        data-reserve-wizard
        data-duration="{{ $settings['durationMinutes'] }}"
    >
        <header class="mb-7 print:hidden">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Pemesanan tamu · Tanpa pembayaran
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Reservasi Meja
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                Ajukan permintaan meja dengan durasi {{ $settings['durationMinutes'] }} menit di {{ $settings['restaurantName'] }}.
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

        {{-- Step 1: Tanggal & Waktu --}}
        <div data-wizard-panel="0" class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Pilih Tanggal &amp; Waktu</h2>
            <p class="mt-2 text-muted">
                Jam operasional {{ $settings['opensAt'] }}–{{ $settings['closesAt'] }} ({{ $settings['timeZone'] }}).
            </p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-date">Tanggal</label>
                    <input
                        id="wizard-date"
                        type="date"
                        value="{{ now()->addDay()->format('Y-m-d') }}"
                        min="{{ now()->format('Y-m-d') }}"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        required
                    />
                </div>
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-time">Waktu Kedatangan</label>
                    <select
                        id="wizard-time"
                        class="select min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                    >
                        @foreach ($timeSlots as $slot)
                            <option value="{{ $slot }}" @selected($slot === '19:00')>{{ $slot }}</option>
                        @endforeach
                    </select>
                </div>
            </div>
            <div class="mt-6 flex flex-wrap gap-3">
                <button
                    type="button"
                    data-wizard-next="1"
                    class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                    Lanjutkan ke Jumlah Tamu →
                </button>
            </div>
        </div>

        {{-- Step 2: Jumlah Tamu --}}
        <div data-wizard-panel="1" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Jumlah Tamu</h2>
            <p class="mt-2 text-muted">
                Pilih jumlah tamu dan preferensi area tempat duduk.
            </p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-guests">Jumlah Tamu</label>
                    <input
                        id="wizard-guests"
                        type="number"
                        min="1"
                        max="12"
                        value="2"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        required
                    />
                </div>
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-area">Preferensi Area</label>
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
                    Cari Meja Tersedia →
                </button>
            </div>
        </div>

        {{-- Step 3: Pilih Meja --}}
        <div data-wizard-panel="2" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Pilih Meja</h2>
            <p class="mt-2 text-muted">
                Pilih meja yang sesuai dengan jumlah tamu Anda.
            </p>
            <div id="wizard-tables-list" class="mt-5 grid gap-3 sm:grid-cols-2">
                @foreach ($tables as $index => $table)
                    <label
                        data-table-option
                        data-table-id="{{ $table['id'] }}"
                        data-table-area="{{ $table['area'] }}"
                        data-table-capacity="{{ $table['capacity'] }}"
                        data-table-label="{{ $table['id'] }} ({{ $areaLabels[$table['area']] ?? $table['area'] }} · {{ $table['capacity'] }} kursi)"
                        class="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-base-300 bg-base-100 p-4 hover:border-primary"
                    >
                        <div class="flex items-center gap-3">
                            <input
                                type="radio"
                                name="wizard_table"
                                value="{{ $table['id'] }}"
                                class="radio radio-primary"
                                @checked($index === 0)
                            />
                            <div>
                                <p class="font-extrabold">Meja {{ $table['id'] }}</p>
                                <p class="text-sm text-muted">
                                    {{ $areaLabels[$table['area']] ?? $table['area'] }} · Kapasitas {{ $table['capacity'] }} tamu
                                </p>
                            </div>
                        </div>
                        <span class="badge badge-sm badge-success bg-green-100 text-success font-bold">
                            Tersedia
                        </span>
                    </label>
                @endforeach
            </div>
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
                    Lanjutkan ke Data Pemesan →
                </button>
            </div>
        </div>

        {{-- Step 4: Data Pemesan --}}
        <div data-wizard-panel="3" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Data Pemesan &amp; Permintaan Khusus</h2>
            <p class="mt-2 text-muted">
                Lengkapi detail kontak Anda. Anda juga dapat memilih menu lebih awal.
            </p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="grid min-w-0 gap-1.5 sm:col-span-2">
                    <label class="font-bold" for="wizard-name">Nama Lengkap</label>
                    <input
                        id="wizard-name"
                        type="text"
                        placeholder="Contoh: Tamu Demo"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        required
                    />
                </div>
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-email">Email</label>
                    <input
                        id="wizard-email"
                        type="email"
                        placeholder="guest@example.test"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        required
                    />
                </div>
                <div class="grid min-w-0 gap-1.5">
                    <label class="font-bold" for="wizard-phone">Nomor Telepon</label>
                    <input
                        id="wizard-phone"
                        type="tel"
                        placeholder="081200000000"
                        class="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                        required
                    />
                </div>
                <div class="grid min-w-0 gap-1.5 sm:col-span-2">
                    <span class="font-bold">Permintaan Tempat Duduk</span>
                    <div class="grid gap-2 sm:grid-cols-2">
                        @foreach ($bookingOptions as $key => $label)
                            <label class="flex cursor-pointer items-center gap-2.5 rounded-md border border-base-300 px-3 py-2">
                                <input
                                    type="checkbox"
                                    name="wizard_options[]"
                                    value="{{ $label }}"
                                    class="checkbox checkbox-primary checkbox-sm"
                                />
                                <span>{{ $label }}</span>
                            </label>
                        @endforeach
                    </div>
                </div>
                <div class="grid min-w-0 gap-1.5 sm:col-span-2">
                    <span class="font-bold">Pilihan Menu Awal (Opsional · Tanpa Pembayaran)</span>
                    <div class="grid gap-2 sm:grid-cols-2">
                        @foreach ($menuItems as $item)
                            <label class="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-base-300 px-3 py-2">
                                <span class="flex items-center gap-2.5">
                                    <input
                                        type="checkbox"
                                        name="wizard_preorder[]"
                                        value="{{ $item['name'] }}"
                                        class="checkbox checkbox-primary checkbox-sm"
                                    />
                                    <span>{{ $item['name'] }}</span>
                                </span>
                                <span class="text-xs font-bold text-primary">
                                    {{ \App\Support\MockRestaurantData::rupiah($item['promotionalPrice'] ?? $item['price']) }}
                                </span>
                            </label>
                        @endforeach
                    </div>
                </div>
                <div class="grid min-w-0 gap-1.5 sm:col-span-2">
                    <label class="font-bold" for="wizard-notes">Catatan Tambahan</label>
                    <textarea
                        id="wizard-notes"
                        rows="3"
                        placeholder="Alergi makanan atau catatan khusus lainnya..."
                        class="textarea w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                    ></textarea>
                </div>
            </div>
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
                    Tinjau Ringkasan →
                </button>
            </div>
        </div>

        {{-- Step 5: Ringkasan --}}
        <div data-wizard-panel="4" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 class="text-section font-extrabold">Ringkasan Reservasi</h2>
            <p class="mt-2 text-muted">
                Periksa kembali detail reservasi Anda sebelum mengirim permintaan.
            </p>
            <dl id="wizard-summary" class="mt-5 grid gap-3 sm:grid-cols-2"></dl>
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
                    Kirim Permintaan Reservasi
                </button>
            </div>
        </div>

        {{-- Step 6: Konfirmasi --}}
        <div data-wizard-panel="5" class="card hidden min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p class="font-extrabold tracking-widest text-primary uppercase">E-Tiket Reservasi</p>
                    <h2 class="mt-1 text-section font-extrabold">Permintaan Reservasi Terkirim</h2>
                </div>
                <x-status-badge status="Pending" />
            </div>
            <p class="mt-2 text-muted">
                Simpan kode reservasi Anda di bawah ini. Staf restoran akan meninjau dan mengonfirmasi permintaan Anda.
            </p>
            <dl id="wizard-ticket" class="mt-5 grid gap-3 sm:grid-cols-2"></dl>
            <div class="mt-6 flex flex-wrap gap-3 print:hidden">
                <button
                    type="button"
                    onclick="window.print()"
                    class="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                >
                    Cetak E-Tiket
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
