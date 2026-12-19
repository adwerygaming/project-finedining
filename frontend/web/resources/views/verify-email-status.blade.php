@extends('layouts.auth')

@section('title', ($verified ? 'Email Verified' : 'Verification Failed') . ' | ' . ($settings['restaurantName'] ?? 'Ruang Rasa Restaurant'))

@section('content')
    <section class="mx-auto w-full max-w-md px-4 py-10 sm:px-8 sm:py-14">
        <header class="mb-6 text-center">
            <p class="font-extrabold tracking-widest text-primary uppercase">
                Portal Pelanggan
            </p>
            <h1 class="mt-2 text-heading font-extrabold tracking-tight">
                {{ $verified ? 'Email Verified!' : 'Verification Failed' }}
            </h1>
            <p class="mt-2 text-muted">
                @if ($verified)
                    Akun Anda telah berhasil diverifikasi dan siap digunakan.
                @else
                    Kami tidak dapat memverifikasi tautan email Anda.
                @endif
            </p>
        </header>

        <div class="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 text-center sm:p-6">
            @if ($verified)
                <div class="mx-auto flex size-14 items-center justify-center rounded-full bg-green-100 text-success">
                    <x-lucide-circle-check class="h-8 w-8" aria-hidden="true" />
                </div>

                <p class="mt-4 text-sm leading-relaxed">
                    Your email address
                    @if (!empty($email))
                        <span class="font-bold text-primary">{{ $email }}</span>
                    @endif
                    has been verified. You can now continue to your customer dashboard.
                </p>

                <a
                    href="{{ route('customer.dashboard') }}"
                    class="btn btn-primary mt-6 min-h-11 w-full rounded-md px-5 py-2 text-sm font-bold"
                >
                    Go to Dashboard →
                </a>
            @else
                <div class="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-error">
                    <x-lucide-circle-alert class="h-8 w-8" aria-hidden="true" />
                </div>

                @if (!empty($verificationError))
                    <div role="alert" class="mt-4 rounded-md bg-red-100 p-3 text-sm font-semibold text-error">
                        {{ $verificationError }}
                    </div>
                @endif

                <p class="mt-4 text-sm leading-relaxed text-muted">
                    The verification link may be invalid or expired.
                </p>

                @if (!empty($email))
                    <form action="{{ route('verification.resend') }}" method="POST" class="mt-5">
                        @csrf
                        <button type="submit" class="btn btn-primary min-h-11 w-full rounded-md px-5 py-2 text-sm font-bold">
                            Resend Verification Email
                        </button>
                    </form>
                @endif

                <p class="mt-5 border-t border-base-300 pt-4 text-sm text-muted">
                    <a href="{{ route('login.form') }}" class="font-bold text-primary hover:underline">Back to Login</a>
                    <span class="mx-1.5">·</span>
                    <a href="{{ route('register') }}" class="font-bold text-primary hover:underline">Back to Register</a>
                </p>
            @endif
        </div>
    </section>
@endsection
