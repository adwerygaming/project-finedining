@extends('layouts.customer')

@section('title', 'Tentang Kami | ' . $settings['restaurantName'])

@section('content')
    <section class="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12">
        <header class="mb-7">
            <p class="font-extrabold tracking-widest text-primary uppercase">Warisan &amp; Filosofi</p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                Elegansi Cita Rasa Nusantara
            </h1>
            <p class="mt-3 max-w-2xl text-base text-muted">
                {{ $settings['restaurantName'] }} menghadirkan pengalaman bersantap kelas atas yang
                memadukan kekayaan tradisi kuliner Nusantara dengan presentasi kontemporer dan
                keramahan paripurna.
            </p>
        </header>
        <div class="grid items-start gap-5 sm:grid-cols-2">
            <img
                src="{{ asset('ruang-rasa/' . $gallery[0]['image'] . '.webp') }}"
                alt="{{ $gallery[0]['alt'] }}"
                class="aspect-[3/2] w-full rounded-lg object-cover"
            />
            <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h2 class="text-section font-extrabold">Pengalaman Bersantap yang Tak Terlupakan</h2>
                <p class="mt-3 text-base text-muted">
                    Setiap kunjungan dirancang sebagai perjalanan rasa—diawali hidangan pembuka yang
                    menggugah selera, dilanjutkan sajian utama penuh karakter, hingga penutup yang
                    memanjakan indra. Pilih kenyamanan Ruang Utama, keindahan Teras Terbuka, atau
                    privasi Ruang VIP sesuai momen berharga Anda.
                </p>
                <div class="mt-5">
                    <a
                        href="{{ route('customer.reserve') }}"
                        class="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                    >
                        Reservasi Meja →
                    </a>
                </div>
            </div>
        </div>
    </section>
@endsection
