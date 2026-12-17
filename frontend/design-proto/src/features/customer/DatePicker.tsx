import { useRef, useState } from "react";

const monthName = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" });
const week = Array.from({ length: 7 }, (_, i) => weekday.format(Date.UTC(2024, 0, i + 1)));
const dateAt = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
};
const short = (iso: string) => iso.split("-").reverse().join("/");
function parse(text: string) {
  const input = text.trim();
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(input);
  const iso = match ? `${match[3]}-${match[2]}-${match[1]}` : input;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso.startsWith("0000")) return "";
  const instant = Date.parse(`${iso}T00:00:00Z`);
  return Number.isFinite(instant) && new Date(instant).toISOString().slice(0, 10) === iso
    ? iso
    : "";
}

export function DatePicker({
  label,
  value,
  onChange,
  required,
  min,
  max,
}: {
  label: string;
  value?: string;
  onChange?: (iso: string) => void;
  required?: boolean;
  min?: string;
  max?: string;
}) {
  const id = "reservation-date";
  const input = useRef<HTMLInputElement>(null);
  const dropdown = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);
  const [ownValue, setOwnValue] = useState("");
  const [draft, setDraft] = useState<{ text: string; iso: string } | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [alignRight, setAlignRight] = useState(false);
  const current = value ?? ownValue;
  const text = draft && draft.iso === current ? draft.text : short(current);
  const validRange = (iso: string) => (!min || iso >= min) && (!max || iso <= max);
  const commit = (iso: string) => {
    setOwnValue(iso);
    onChange?.(iso);
  };
  const arrow = "btn btn-ghost min-h-11 min-w-11 rounded-md font-bold text-primary hover:bg-accent";
  const year = month?.getUTCFullYear() ?? 0;
  const monthIndex = month?.getUTCMonth() ?? 0;
  return (
    <div
      className="relative min-w-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && dropdown.current)
          dropdown.current.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && month) {
          event.preventDefault();
          event.stopPropagation();
          if (dropdown.current) dropdown.current.open = false;
          toggle.current?.focus();
        }
      }}
    >
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {label}
      </label>
      <div className="flex min-w-0">
        <input
          id={id}
          ref={input}
          required={required}
          value={text}
          placeholder="HH/BB/TTTT"
          className="input min-h-11 w-full min-w-0 rounded-l-md border border-control bg-base-100 px-3 py-2 text-sm"
          onInvalid={(event) => {
            if (!event.currentTarget.validity.customError)
              event.currentTarget.setCustomValidity("Isi kolom ini sebelum melanjutkan.");
          }}
          onBlur={() => {
            if (parse(text) && validRange(parse(text))) setDraft(null);
          }}
          onChange={(event) => {
            const next = event.target.value,
              iso = parse(next);
            const accepted = iso && validRange(iso) ? iso : "";
            setDraft({ text: next, iso: accepted });
            event.target.setCustomValidity(
              !next
                ? ""
                : !iso
                  ? "Masukkan tanggal yang valid dengan format HH/BB/TTTT."
                  : !validRange(iso)
                    ? "Pilih tanggal dalam rentang yang tersedia."
                    : "",
            );
            commit(accepted);
          }}
        />
        <details
          ref={dropdown}
          className="dropdown static"
          onToggle={(event) => {
            if (!event.currentTarget.open) {
              setMonth(null);
              return;
            }
            const field = event.currentTarget.parentElement?.getBoundingClientRect();
            setAlignRight(!!field && field.left + 320 > window.innerWidth - 16);
            const basis = new Date(current ? `${current}T00:00:00Z` : Date.now());
            setMonth(dateAt(basis.getUTCFullYear(), basis.getUTCMonth(), 1));
          }}
        >
          <summary
            ref={toggle}
            aria-label="Buka kalender"
            className="btn grid min-h-11 min-w-11 place-items-center rounded-l-none rounded-r-md border border-l-0 border-control bg-base-100 p-0 text-primary hover:bg-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="size-5"
            >
              <path d="M4 6h16v15H4z M4 10h16 M8 3v6 M16 3v6 M8 14h2 M14 14h2" />
            </svg>
          </summary>
          {month && (
            <div
              className={`dropdown-content absolute top-full z-20 mt-1 w-80 max-w-[calc(100vw-2.5rem)] rounded-md border border-base-300 bg-base-100 p-1 shadow-lg ${alignRight ? "right-0" : "left-0"}`}
              role="group"
              aria-label={monthName.format(month)}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  className={arrow}
                  aria-label={"Bulan sebelumnya"}
                  disabled={year === 1 && monthIndex === 0}
                  onClick={() => setMonth(dateAt(year, monthIndex - 1, 1))}
                >
                  ‹
                </button>
                <strong aria-live="polite">{monthName.format(month)}</strong>
                <button
                  type="button"
                  className={arrow}
                  aria-label={"Bulan berikutnya"}
                  disabled={year === 9999 && monthIndex === 11}
                  onClick={() => setMonth(dateAt(year, monthIndex + 1, 1))}
                >
                  ›
                </button>
              </div>
              <div className="grid grid-cols-7 text-center">
                {week.map((day) => (
                  <span key={day} className="py-2 font-bold text-muted">
                    {day}
                  </span>
                ))}
                {Array.from({ length: (month.getUTCDay() + 6) % 7 }, (_, i) => (
                  <span key={`blank-${i}`} />
                ))}
                {Array.from({ length: dateAt(year, monthIndex + 1, 0).getUTCDate() }, (_, i) => {
                  const date = dateAt(year, monthIndex, i + 1);
                  const iso = date.toISOString().slice(0, 10);
                  return (
                    <button
                      type="button"
                      key={iso}
                      disabled={!validRange(iso)}
                      aria-label={fullDate.format(date)}
                      aria-current={iso === current ? "date" : undefined}
                      className={`btn btn-ghost min-h-11 rounded px-0 font-semibold disabled:cursor-default disabled:text-muted ${iso === current ? "bg-primary text-white hover:bg-secondary" : "hover:bg-accent"}`}
                      onClick={() => {
                        input.current?.setCustomValidity("");
                        setDraft(null);
                        commit(iso);
                        if (dropdown.current) dropdown.current.open = false;
                        toggle.current?.focus();
                      }}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </details>
      </div>
    </div>
  );
}
