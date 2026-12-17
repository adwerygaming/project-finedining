import { useEffect, useState } from "react";
import type { Database } from "../../domain/model";
import { reservationService } from "../../domain/services/reservationService";
import { restaurantStore } from "../../data/store";
import { reservationLabel, reservationTone } from "./labels";
import { localLabel, sectionClass } from "./presentation";
import { DishCard } from "./PublicPages";
import { savedBookingIds } from "./savedBookings";

export function CustomerDashboard({ db }: { db: Database }) {
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const ids = new Set(savedBookingIds());
  const bookings = db.reservations
    .filter((r) => ids.has(r.id) && r.source === "Online" && r.customerId.startsWith("GUEST-"))
    .sort((a, b) => b.start - a.start);
  const activeBookings = bookings.filter(
    (r) => r.status === "Pending" || r.status === "Confirmed" || r.status === "Checked-In",
  );
  const recentBookings = bookings.slice(0, 3);
  const recommendedMenu = db.menuItems.filter((item) => item.available).slice(0, 3);
  const zone = db.settings.timeZone;

  return (
    <div className={sectionClass}>
      <nav className="breadcrumbs mb-4 text-sm text-muted" aria-label="Jejak navigasi">
        <ul>
          <li>
            <a href="#/" className="hover:underline">
              Beranda
            </a>
          </li>
          <li className="font-bold text-primary">Portal Pelanggan</li>
        </ul>
      </nav>

      <header className="card mb-8 rounded-lg border border-base-300 bg-base-100 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-extrabold tracking-widest text-primary uppercase">
              Portal Pelanggan
            </p>
            <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
              Dasbor Pelanggan
            </h1>
            <p className="mt-2 max-w-2xl text-base text-muted">
              Kelola reservasi meja Anda, pantau status konfirmasi, dan lihat rekomendasi hidangan
              dari {db.settings.restaurantName}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="#/customer/reserve"
              className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
            >
              Reservasi Meja →
            </a>
            <a
              href="#/customer/bookings"
              className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
              Semua Reservasi
            </a>
          </div>
        </div>
      </header>

      <section aria-label="Ringkasan pelanggan" className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card rounded-lg border border-base-300 bg-base-100 p-5">
          <p className="text-sm font-bold text-muted">Reservasi Aktif</p>
          <p className="mt-2 text-heading font-extrabold text-primary">{activeBookings.length}</p>
          <p className="mt-1 text-sm text-muted">Menunggu, dikonfirmasi, atau check-in</p>
        </div>
        <div className="card rounded-lg border border-base-300 bg-base-100 p-5">
          <p className="text-sm font-bold text-muted">Total Riwayat Reservasi</p>
          <p className="mt-2 text-heading font-extrabold text-primary">{bookings.length}</p>
          <p className="mt-1 text-sm text-muted">Tersimpan di peramban ini</p>
        </div>
        <div className="card rounded-lg border border-base-300 bg-base-100 p-5">
          <p className="text-sm font-bold text-muted">Jam Layanan Hari Ini</p>
          <p className="mt-2 text-heading font-extrabold text-primary">
            {db.settings.opensAt}–{db.settings.closesAt}
          </p>
          <p className="mt-1 text-sm text-muted">Dalam Ruangan · Luar Ruangan · VIP</p>
        </div>
      </section>

      <section aria-labelledby="customer-reservations-heading" className="mb-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 font-extrabold tracking-widest text-primary uppercase">
              Status Pemesanan
            </p>
            <h2
              id="customer-reservations-heading"
              className="text-section font-extrabold tracking-tight"
            >
              Reservasi Saya
            </h2>
          </div>
          {bookings.length > 0 && (
            <a
              href="#/customer/bookings"
              className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
              Kelola Semua Reservasi
            </a>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="alert alert-error mb-4 rounded-md border-0 bg-red-100 p-3 text-error"
          >
            {error}
          </p>
        )}

        {recentBookings.length === 0 ? (
          <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-7 text-center">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
              –
            </span>
            <h3 className="font-extrabold">Belum ada reservasi tersimpan</h3>
            <p className="text-muted">
              Ajukan reservasi meja pertama Anda untuk memantau status konfirmasinya di sini.
            </p>
            <a
              href="#/customer/reserve"
              className="btn btn-primary mt-2 min-h-11 rounded-md px-5 py-2 text-sm font-bold"
            >
              Reservasi Meja →
            </a>
          </div>
        ) : (
          <div className="grid gap-4">
            {recentBookings.map((r) => {
              const deadline = reservationService.cancellationDeadline(db, r);
              const active = r.status === "Pending" || r.status === "Confirmed";
              return (
                <div
                  className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6"
                  key={r.id}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-subheading font-extrabold">{localLabel(r.start, zone)}</h3>
                    <span aria-live="polite">
                      <span
                        className={`badge badge-sm gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${reservationTone[r.status]}`}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full bg-current"
                        />
                        {reservationLabel[r.status]}
                      </span>
                    </span>
                  </div>
                  <p className="mt-2 font-semibold">{`Meja ${r.tableId} · ${r.guests} tamu`}</p>
                  <p className="mt-1 break-all text-muted">{r.id}</p>
                  {active && (
                    <p className="mt-3 text-muted">
                      {now < deadline
                        ? `Batalkan sebelum ${localLabel(deadline, zone)}.`
                        : "Batas waktu pembatalan telah lewat."}
                    </p>
                  )}
                  {active && now < deadline && (
                    <div className="mt-3 flex flex-wrap gap-2 print:hidden">
                      {confirmId !== r.id ? (
                        <button
                          type="button"
                          className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-4 py-2 text-sm font-bold"
                          onClick={() => setConfirmId(r.id)}
                        >
                          Batalkan Reservasi
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary min-h-11 rounded-md px-4 py-2 text-sm font-bold"
                            autoFocus
                            onClick={() => {
                              setError("");
                              try {
                                restaurantStore.execute((ctx) =>
                                  reservationService.cancel(
                                    ctx,
                                    { kind: "customer", id: r.customerId },
                                    r.id,
                                  ),
                                );
                              } catch (failure) {
                                setError(
                                  failure instanceof Error
                                    ? failure.message
                                    : "Reservasi tidak dapat dibatalkan. Periksa statusnya, lalu coba lagi.",
                                );
                              }
                              setConfirmId("");
                            }}
                          >
                            Konfirmasi Pembatalan
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-4 py-2 text-sm font-bold"
                            onClick={() => setConfirmId("")}
                          >
                            Pertahankan Reservasi
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="customer-recommendations-heading" className="mb-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 font-extrabold tracking-widest text-primary uppercase">
              Pilihan Koki
            </p>
            <h2
              id="customer-recommendations-heading"
              className="text-section font-extrabold tracking-tight"
            >
              Rekomendasi Menu untuk Anda
            </h2>
          </div>
          <a
            href="#/menu"
            className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
          >
            Jelajahi Semua Menu
          </a>
        </div>
        {recommendedMenu.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedMenu.map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control bg-base-100 px-5 py-7 text-center">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
              –
            </span>
            <h3 className="font-extrabold">Menu segera hadir</h3>
            <p className="text-muted">Saat ini belum ada hidangan yang tersedia.</p>
          </div>
        )}
      </section>

      <section className="card rounded-lg border border-base-300 bg-accent p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="text-subheading font-extrabold text-primary">
              Siap menjadwalkan kunjungan berikutnya?
            </h2>
            <p className="mt-2 text-base text-base-content">
              Pilih tanggal, area tempat duduk favorit Anda, dan tambahkan pilihan menu lebih awal
              tanpa biaya di muka.
            </p>
          </div>
          <a
            href="#/customer/reserve"
            className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
          >
            Reservasi Meja →
          </a>
        </div>
      </section>
    </div>
  );
}
