import { areaLabel, requestLabel, reservationLabel, reservationTone } from "./labels";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { restaurantStore } from "../../data/store";
import {
  bookingOptions,
  minute,
  restaurantDate,
  type Area,
  type BookingOption,
  type Database,
} from "../../domain/model";
import { guestBookingService } from "../../domain/services/guestBookingService";
import { tableService } from "../../domain/services/tableService";
import { DatePicker } from "./DatePicker";
import { displayContent, localLabel, rupiah, sectionClass } from "./presentation";
import { rememberBooking } from "./savedBookings";

const steps = [
  "Tanggal & Waktu",
  "Jumlah Tamu",
  "Pilih Meja",
  "Data Pemesan",
  "Ringkasan",
  "Konfirmasi",
];
const diningAreas: Area[] = ["Indoor", "Outdoor", "VIP"];
const initialContact = { name: "", email: "", phone: "" };

function toInstant(date: string, time: string, zone: string) {
  const target = Date.parse(`${date}T${time}:00Z`);
  if (!Number.isFinite(target)) return NaN;
  const formatter = new Intl.DateTimeFormat("en-GB", {
    hourCycle: "h23",
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  });
  let result = target;
  for (let i = 0; i < 3; i++) {
    const actualDate = restaurantDate(result, zone);
    const actualTime = formatter.format(result);
    if (actualDate === date && actualTime === time) return result;
    result += target - Date.parse(`${actualDate}T${actualTime}:00Z`);
  }
  return NaN;
}

function Details({ entries }: { entries: [string, string][] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {entries.map(([label, value]) => (
        <div key={label} className="min-w-0 rounded-md bg-base-200 p-3">
          <dt className="font-bold text-muted">{label}</dt>
          <dd className="mt-1 font-semibold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TicketMark({ id }: { id: string }) {
  const checksum = Array.from(id).reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 17);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 25 25"
      className="size-28 shrink-0 border border-base-300 bg-base-100 p-2 text-primary"
      fill="currentColor"
    >
      {Array.from({ length: 625 }, (_, index) => {
        const x = index % 25,
          y = Math.floor(index / 25);
        const centers = [
          [3, 3],
          [21, 3],
          [3, 21],
        ];
        const distance = Math.min(
          ...centers.map(([cx, cy]) => Math.max(Math.abs(x - cx), Math.abs(y - cy))),
        );
        const filled =
          distance <= 4
            ? distance <= 1 || distance === 3
            : (Math.imul(checksum ^ index, 0x45d9f3b) >>> 26) % 3 !== 0;
        return filled ? <rect key={index} x={x} y={y} width="1" height="1" /> : null;
      })}
    </svg>
  );
}

export function ReservationWizard({ db }: { db: Database }) {
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(() => restaurantDate(Date.now(), db.settings.timeZone));
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("2");
  const [area, setArea] = useState<Area>("Indoor");
  const [tableId, setTableId] = useState("");
  const [contact, setContact] = useState(initialContact);
  const [notes, setNotes] = useState("");
  const [options, setOptions] = useState<BookingOption[]>([]);
  const [preOrder, setPreOrder] = useState<string[]>([]);
  const [ticketId, setTicketId] = useState("");
  const [ticketSaved, setTicketSaved] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    heading.current?.focus();
  }, [step]);
  const zone = db.settings.timeZone;
  const start = toInstant(date, time, zone);
  const choices = tableService.available(db, {
    start,
    end: start + db.settings.durationMinutes * minute,
    guests: Number(guests),
    area,
  });
  const selected = choices.find((table) => table.id === tableId);
  const maxGuests = Math.max(
    0,
    ...db.tables.filter((table) => !table.maintenance).map((table) => table.capacity),
  );
  const ticket = db.reservations.find((r) => r.id === ticketId);
  const ticketGuest = ticket && db.customers.find((c) => c.id === ticket.customerId);
  const ticketTable = ticket && db.tables.find((t) => t.id === ticket.tableId);
  const menu = db.menuItems.filter((item) => item.available);
  const validGuests =
    Number.isSafeInteger(Number(guests)) && Number(guests) > 0 && Number(guests) <= maxGuests;
  const advance = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setError("");
    try {
      if (step === 0 || step === 4) guestBookingService.validateTime(db, start, Date.now());
      if ((step === 1 || step === 4) && !validGuests)
        throw new Error(
          maxGuests
            ? `Masukkan jumlah tamu antara 1 dan ${maxGuests}.`
            : "Saat ini tidak ada meja yang dapat dipesan.",
        );
      if ((step === 2 || step === 4) && !selected)
        throw new Error(
          "Pilih meja yang tersedia. Kembali ke langkah sebelumnya untuk mengubah area atau waktu jika perlu.",
        );
      if (step === 3) guestBookingService.validateContact(contact);
      if (step === 4) {
        setSaving(true);
        // Give the browser a paint before the synchronous localStorage write.
        frame.current = requestAnimationFrame(() => {
          frame.current = requestAnimationFrame(() => {
            try {
              const saved = restaurantStore.execute((ctx) =>
                guestBookingService.create(ctx, contact, {
                  start,
                  guests: Number(guests),
                  tableId,
                  notes,
                  options,
                  preOrderMenuIds: preOrder,
                }),
              );
              setTicketId(saved.id);
              setTicketSaved(rememberBooking(saved.id));
              setStep(5);
            } catch (failure) {
              setError(
                failure instanceof Error
                  ? failure.message
                  : "Permintaan tidak dapat disimpan. Silakan coba lagi.",
              );
            } finally {
              setSaving(false);
            }
          });
        });
        return;
      }
      setStep(step + 1);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Tidak dapat melanjutkan. Silakan coba lagi.",
      );
    }
  };
  return (
    <section className={`${sectionClass} max-w-4xl print:max-w-none print:p-0`}>
      <div className="print:hidden">
        <header className="mb-7">
          <p className="font-extrabold tracking-widest text-primary uppercase">
            Rencanakan Kunjungan Anda
          </p>
          <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
            Reservasi Meja
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Pilih waktu dan area tempat duduk, lalu kirim permintaan Anda kepada restoran.
          </p>
        </header>
        <ol
          aria-label="Tahapan reservasi"
          className="steps mb-5 grid grid-cols-3 gap-2 sm:grid-cols-6"
        >
          {steps.map((label, i) => (
            <li
              key={label}
              aria-current={step === i ? "step" : undefined}
              className={`step rounded-md border px-2 py-2 text-center font-bold ${step === i ? "step-primary border-primary bg-primary text-primary-content" : i < step ? "step-accent border-base-300 bg-accent text-primary" : "border-base-300 bg-base-100 text-muted"}`}
            >
              <span className="block">{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
      </div>
      <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
        <h2 ref={heading} tabIndex={-1} className="mb-4 text-section font-extrabold tracking-tight">
          {step === 5 ? "Permintaan Reservasi Diterima" : steps[step]}
        </h2>
        {saving && (
          <p role="status" className="mb-4 text-muted">
            Menyimpan reservasi demo di peramban ini…
          </p>
        )}
        {step < 5 ? (
          <form
            key={step}
            noValidate
            onSubmit={advance}
            aria-busy={saving}
            className="demo-enter grid gap-4"
          >
            {step === 0 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <DatePicker
                    label="Tanggal Reservasi"
                    required
                    min={restaurantDate(Date.now(), zone)}
                    value={date}
                    onChange={(next) => {
                      setDate(next);
                      setTableId("");
                    }}
                  />
                  <div className="grid min-w-0 gap-1.5">
                    <label className="font-bold" htmlFor="reservation-time">
                      Waktu Reservasi
                    </label>
                    <input
                      id="reservation-time"
                      className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                      required
                      type="time"
                      value={time}
                      onChange={(e) => {
                        setTime(e.target.value);
                        setTableId("");
                      }}
                    />
                  </div>
                </div>
                <p className="text-muted">
                  Jam buka: {db.settings.opensAt}–{db.settings.closesAt} ({zone}). Durasi reservasi:{" "}
                  {db.settings.durationMinutes} menit.
                </p>
              </>
            )}
            {step === 1 && (
              <div className="grid min-w-0 gap-1.5">
                <label className="font-bold" htmlFor="guest-count">
                  Jumlah Tamu
                </label>
                <input
                  id="guest-count"
                  aria-describedby="guest-count-hint"
                  className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                  type="number"
                  min={1}
                  max={maxGuests}
                  required
                  value={guests}
                  onChange={(e) => {
                    setGuests(e.target.value);
                    setTableId("");
                  }}
                />
                <p
                  id="guest-count-hint"
                  className="text-muted"
                >{`Kapasitas meja terbesar: ${maxGuests} tamu`}</p>
              </div>
            )}
            {step === 2 && (
              <>
                <div className="grid min-w-0 gap-1.5">
                  <label className="font-bold" htmlFor="dining-area">
                    Area Tempat Duduk
                  </label>
                  <select
                    id="dining-area"
                    className="select min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                    value={area}
                    onChange={(e) => {
                      const next = diningAreas.find((value) => value === e.target.value);
                      if (next) {
                        setArea(next);
                        setTableId("");
                      }
                    }}
                  >
                    {diningAreas.map((item) => (
                      <option key={item} value={item}>
                        {areaLabel[item]}
                      </option>
                    ))}
                  </select>
                </div>
                {choices.length ? (
                  <fieldset>
                    <legend className="font-bold">Meja Tersedia</legend>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {choices.map((table) => (
                        <label
                          key={table.id}
                          className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border p-3 ${tableId === table.id ? "border-primary bg-accent" : "border-control bg-base-100"}`}
                        >
                          <input
                            type="radio"
                            name="table"
                            value={table.id}
                            checked={tableId === table.id}
                            onChange={() => setTableId(table.id)}
                            className="radio radio-primary size-5"
                          />
                          <span>
                            <strong>{table.id}</strong> · {table.capacity} kursi
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
                    <span
                      aria-hidden="true"
                      className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
                    >
                      –
                    </span>
                    <h3 className="font-extrabold">Tidak ada meja yang sesuai</h3>
                    <p className="text-muted">
                      Coba area lain atau kembali untuk mengubah tanggal, waktu, atau jumlah tamu.
                    </p>
                  </div>
                )}
              </>
            )}
            {step === 3 && (
              <>
                <p className="text-muted">
                  Ini prototipe lokal. Gunakan data kontak contoh, bukan informasi pribadi atau
                  sensitif.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid min-w-0 gap-1.5">
                    <label className="font-bold" htmlFor="guest-name">
                      Nama Lengkap
                    </label>
                    <input
                      id="guest-name"
                      className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={contact.name}
                      onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    />
                  </div>
                  <div className="grid min-w-0 gap-1.5">
                    <label className="font-bold" htmlFor="guest-email">
                      Surel
                    </label>
                    <input
                      id="guest-email"
                      className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                      autoComplete="email"
                      type="email"
                      required
                      maxLength={254}
                      value={contact.email}
                      onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    />
                  </div>
                  <div className="grid min-w-0 gap-1.5">
                    <label className="font-bold" htmlFor="guest-phone">
                      Nomor Telepon
                    </label>
                    <input
                      id="guest-phone"
                      className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                      autoComplete="tel"
                      type="tel"
                      placeholder="0812-3456-7890"
                      required
                      value={contact.phone}
                      onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                    />
                  </div>
                </div>
                <fieldset>
                  <legend className="font-bold">Permintaan Opsional</legend>
                  <div className="grid sm:grid-cols-2">
                    {bookingOptions.map((option) => (
                      <label
                        key={option}
                        className="flex min-h-11 items-center gap-3 font-semibold"
                      >
                        <input
                          type="checkbox"
                          className="checkbox checkbox-primary size-5"
                          checked={options.includes(option)}
                          onChange={(e) =>
                            setOptions(
                              e.target.checked
                                ? [...options, option]
                                : options.filter((item) => item !== option),
                            )
                          }
                        />
                        {requestLabel[option]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid min-w-0 gap-1.5">
                  <label className="font-bold" htmlFor="guest-notes">
                    Permintaan Tambahan
                  </label>
                  <textarea
                    rows={3}
                    id="guest-notes"
                    className="textarea min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  ></textarea>
                </div>
                {menu.length > 0 && (
                  <fieldset>
                    <legend className="font-bold">Pesan Menu Lebih Awal (Opsional)</legend>
                    <p className="mt-1 text-muted">
                      Pilihan Anda diteruskan kepada staf. Tidak ada biaya yang ditagihkan.
                    </p>
                    {menu.map((item) => (
                      <label
                        key={item.id}
                        className="flex min-h-11 items-center gap-3 font-semibold"
                      >
                        <input
                          type="checkbox"
                          className="checkbox checkbox-primary size-5"
                          checked={preOrder.includes(item.id)}
                          onChange={(e) =>
                            setPreOrder(
                              e.target.checked
                                ? [...preOrder, item.id]
                                : preOrder.filter((id) => id !== item.id),
                            )
                          }
                        />
                        {`${displayContent(item.name)} · ${rupiah(item.promotionalPrice ?? item.price)}`}
                      </label>
                    ))}
                  </fieldset>
                )}
              </>
            )}
            {step === 4 && (
              <>
                <Details
                  entries={[
                    [
                      "Tanggal & Waktu",
                      Number.isFinite(start) ? localLabel(start, zone) : "Pilih tanggal dan waktu",
                    ],
                    ["Jumlah Tamu", `${guests} tamu`],
                    ["Tempat Duduk", `${areaLabel[area]} · ${tableId}`],
                    ["Tamu", contact.name],
                    ["Kontak", `${contact.email} · ${contact.phone}`],
                    [
                      "Permintaan",
                      [...options.map((option) => requestLabel[option]), notes.trim()]
                        .filter(Boolean)
                        .join(", ") || "Tidak ada",
                    ],
                    [
                      "Pesan Menu Lebih Awal",
                      preOrder
                        .map((id) =>
                          displayContent(
                            menu.find((item) => item.id === id)?.name ?? "Menu tidak tersedia",
                          ),
                        )
                        .join(", ") || "Tidak ada",
                    ],
                  ]}
                />
                <p className="text-muted">
                  Setelah permintaan dikirim, meja ditahan untuk waktu yang Anda pilih. Statusnya
                  Menunggu hingga ditinjau oleh staf.
                </p>
              </>
            )}
            {error && (
              <p
                role="alert"
                className="alert alert-error rounded-md border-0 bg-red-100 p-3 font-semibold text-error"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2 border-t border-base-300 pt-4">
              {step > 0 && (
                <button
                  type="button"
                  className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-4 py-2 text-sm font-bold"
                  disabled={saving}
                  onClick={() => {
                    setError("");
                    setStep(step - 1);
                  }}
                >
                  Kembali
                </button>
              )}
              <button
                className="btn btn-primary min-h-11 rounded-md px-4 py-2 text-sm font-bold"
                disabled={saving}
                type="submit"
              >
                {saving ? "Menyimpan…" : step === 4 ? "Ajukan Reservasi" : "Lanjut"}
              </button>
            </div>
          </form>
        ) : ticket ? (
          <div className="demo-enter grid gap-4">
            <p
              role="status"
              className="alert alert-success rounded-md border-0 bg-green-50 p-3 font-semibold text-success print:hidden"
            >
              Permintaan demo tersimpan. Staf dapat meninjaunya di BP2.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-extrabold text-primary">{db.settings.restaurantName}</p>
                <p className="mt-1 text-muted">E-tiket demo · Tidak ada surel yang dikirim.</p>
              </div>
              <span
                className={`badge badge-sm gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${reservationTone[ticket.status]}`}
              >
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
                {reservationLabel[ticket.status]}
              </span>
            </div>
            <Details
              entries={[
                ["ID Pemesanan", ticket.id],
                ["Tamu", ticketGuest?.name ?? "Tamu"],
                ["Tanggal & Waktu", localLabel(ticket.start, zone)],
                [
                  "Tempat Duduk",
                  `${ticketTable ? areaLabel[ticketTable.area] : "Ruang Makan"} · ${ticket.tableId}`,
                ],
                ["Jumlah Tamu", `${ticket.guests} tamu`],
              ]}
            />
            <div className="flex flex-wrap items-center gap-3">
              <TicketMark id={ticket.id} />
              <p className="text-muted">
                Kode ini hanya ilustrasi. Gunakan ID pemesanan untuk mengenali reservasi ini.
              </p>
            </div>
            {!ticketSaved && (
              <p role="alert" className="text-error">
                Permintaan Anda sudah dikirim, tetapi peramban ini tidak dapat menyimpannya ke
                Reservasi Saya. Cetak e-tiket sebelum meninggalkan halaman.
              </p>
            )}
            <div className="flex flex-wrap gap-2 print:hidden">
              <button
                type="button"
                className="btn btn-primary min-h-11 rounded-md px-4 py-2 text-sm font-bold"
                onClick={() => window.print()}
              >
                Cetak / Simpan PDF
              </button>
              <a
                href="#/customer/bookings"
                className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
              >
                Reservasi Saya
              </a>
            </div>
          </div>
        ) : (
          <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
              –
            </span>
            <h3 className="font-extrabold">E-tiket tidak lagi tersedia</h3>
            <p className="text-muted">Data demo bersama mungkin telah diatur ulang.</p>
            <a
              href="#/customer"
              className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
            >
              Kembali ke Beranda
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
