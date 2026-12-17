import { useEffect, useRef, useState } from "react";
import type { Database } from "../../domain/model";
import { staffSessionService } from "../../domain/services/staffSessionService";

export function CustomerStaffLogin({ db }: { db: Database }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return (
    <>
      <p className="mt-2 text-muted">Khusus staf restoran. Proses masuk ini hanya simulasi.</p>
      {pending && (
        <p className="mt-3 text-muted" role="status">
          Sedang masuk…
        </p>
      )}
      <form
        className="mt-5 grid gap-4"
        aria-busy={pending}
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          setError("");
          setPending(true);
          frame.current = requestAnimationFrame(() => {
            frame.current = requestAnimationFrame(() => {
              try {
                staffSessionService.login(db, username, password, "PWL");
                location.hash = "/management/dashboard";
              } catch (failure) {
                setError(
                  failure instanceof Error
                    ? failure.message
                    : "Tidak dapat masuk. Periksa data Anda, lalu coba lagi.",
                );
              } finally {
                setPending(false);
              }
            });
          });
        }}
      >
        <div className="grid min-w-0 gap-1.5">
          <label className="font-bold" htmlFor="staff-username">
            Nama Pengguna Staf
          </label>
          <input
            id="staff-username"
            className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
            required
            onInvalid={(event) =>
              event.currentTarget.setCustomValidity("Isi kolom ini sebelum melanjutkan.")
            }
            onInput={(event) => event.currentTarget.setCustomValidity("")}
            value={username}
            disabled={pending}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
          />
        </div>
        <div className="grid min-w-0 gap-1.5">
          <label className="font-bold" htmlFor="staff-password">
            Kata Sandi
          </label>
          <input
            id="staff-password"
            className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
            type="password"
            required
            onInvalid={(event) =>
              event.currentTarget.setCustomValidity("Isi kolom ini sebelum melanjutkan.")
            }
            onInput={(event) => event.currentTarget.setCustomValidity("")}
            value={password}
            disabled={pending}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        {error && (
          <p role="alert" className="alert alert-error border-0 bg-transparent p-0 text-error">
            {error}
          </p>
        )}
        <button
          className="btn btn-primary min-h-11 rounded-md px-4 py-2 text-sm font-bold"
          type="submit"
          disabled={pending}
        >
          {pending ? "Sedang masuk…" : "Masuk"}
        </button>
      </form>
    </>
  );
}
