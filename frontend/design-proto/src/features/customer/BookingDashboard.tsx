import { reservationLabel, reservationTone } from "./labels";
import { useEffect, useState } from "react";
import { restaurantStore } from "../../data/store";
import type { Database } from "../../domain/model";
import { reservationService } from "../../domain/services/reservationService";
import { localLabel, sectionClass } from "./presentation";
import { savedBookingIds } from "./savedBookings";

export function BookingDashboard({ db }: { db: Database }) {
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
  const zone = db.settings.timeZone;
  return (
    <section className={`${sectionClass} max-w-4xl`}>
      <header className="mb-7">
        <p className="font-extrabold tracking-widest text-primary uppercase">Dasbor tamu</p>
        <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
          Reservasi Saya
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted">
          Pantau reservasi demo yang dibuat di peramban ini. Tidak diperlukan akun atau autentikasi
          nyata.
        </p>
      </header>
      {error && (
        <p
          role="alert"
          className="alert alert-error mb-4 rounded-md border-0 bg-red-100 p-3 text-error"
        >
          {error}
        </p>
      )}
      {bookings.length === 0 ? (
        <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
          >
            –
          </span>
          <h3 className="font-extrabold">Belum ada reservasi tersimpan</h3>
          <p className="text-muted">Ajukan reservasi untuk memantau statusnya di sini.</p>
          <a
            href="#/customer/reserve"
            className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
          >
            Reservasi Meja
          </a>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((r) => {
            const deadline = reservationService.cancellationDeadline(db, r);
            const active = r.status === "Pending" || r.status === "Confirmed";
            return (
              <div
                className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6"
                key={r.id}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-subheading font-extrabold">{localLabel(r.start, zone)}</h2>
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
  );
}
