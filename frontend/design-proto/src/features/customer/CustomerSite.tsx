import { staffRole } from "./labels";
import "./customer.css";
import { useEffect, useRef, useState } from "react";
import { useRestaurantStore } from "../../data/useRestaurantStore";
import { staffSessionService, useStaffSession } from "../../domain/services/staffSessionService";
import { CustomerStaffLogin } from "./CustomerStaffLogin";
import { CustomerDashboard } from "./CustomerDashboard";
import { Home, Information, Menu, MenuDetail } from "./PublicPages";
import { ReservationWizard } from "./ReservationWizard";
import { BookingDashboard } from "./BookingDashboard";
import { customerBase, publicBase } from "./presentation";

const links = [
  [`${publicBase}/`, "Beranda", ""],
  [`${publicBase}/about`, "Tentang Kami", "about"],
  [`${publicBase}/menu`, "Menu", "menu"],
  [`${publicBase}/gallery`, "Galeri", "gallery"],
  [`${publicBase}/contact`, "Kontak", "contact"],
  [`${publicBase}/faq`, "Pertanyaan Umum", "faq"],
];

export function CustomerSite({ path }: { path: string }) {
  const { data: db, notice } = useRestaurantStore();
  const staff = useStaffSession(db);
  const [toast, setToast] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const main = useRef<HTMLElement>(null);
  const last = useRef(path);
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [path]);
  const isCustomerRoute = path === "/customer" || path.startsWith("/customer/");
  const subPath = isCustomerRoute ? path.slice("/customer".length) : path;
  const [, page = "", id] = subPath.split("/");
  const isHome = !isCustomerRoute && !page;
  const isCustomerDashboard = isCustomerRoute && !page;
  const activeKey =
    isCustomerRoute && (!page || page === "bookings" || page === "reserve")
      ? "customer"
      : page === "promotions"
        ? "menu"
        : page;

  useEffect(() => {
    if (!isHome) {
      setScrolledPastHero(false);
      return;
    }
    const updateScroll = () => {
      const hero = document.getElementById("home-hero");
      const halfHero = hero ? hero.offsetTop + hero.offsetHeight * 0.5 : window.innerHeight * 0.5;
      setScrolledPastHero(window.scrollY >= halfHero);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [isHome]);

  const transparentNav = isHome && !scrolledPastHero && !open;
  return (
    <div
      data-theme="ruang-rasa"
      className="pwl flex min-h-screen flex-col bg-base-200 text-base-content"
    >
      <div
        className={`${isHome ? "fixed inset-x-0 top-0 z-30" : "sticky top-0 z-30"} print:hidden`}
      >
        {staff && (
          <div className="bg-primary text-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 sm:px-8">
              <p className="py-2">
                Masuk sebagai{" "}
                <strong>
                  {staff.name} ({staffRole[staff.role]})
                </strong>
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  className="inline-flex min-h-11 items-center px-3 font-bold hover:underline"
                  href="#/management/dashboard"
                >
                  Buka BP2
                </a>
                <button
                  type="button"
                  className="min-h-11 px-3 font-bold hover:underline"
                  onClick={() => {
                    try {
                      staffSessionService.logout(db, "PWL");
                      setToast("Staf telah keluar dari BP2 dan PWL.");
                    } catch (failure) {
                      setToast((failure as Error).message);
                    }
                  }}
                >
                  Keluar
                </button>
              </div>
            </div>
          </div>
        )}
        <header
          className={`transition-colors duration-300 ${
            transparentNav
              ? "border-b border-transparent bg-transparent text-white"
              : "border-b border-base-300 bg-base-100 text-base-content shadow-xs"
          }`}
        >
          <div className="navbar mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <a
              href={`${publicBase}/`}
              aria-label={`Beranda ${db.settings.restaurantName}`}
              onClick={() => setOpen(false)}
              className={`inline-flex min-h-11 items-center gap-2.5 font-extrabold ${
                transparentNav ? "text-white" : "text-primary"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                className="size-9 shrink-0 rounded-full bg-primary text-white"
              >
                <circle cx="18" cy="18" r="12" />
                <path d="M13 22c1-9 8-11 11-10 0 7-3 10-11 10Zm0 0 7-6" />
              </svg>
              <span className="text-subheading tracking-tight">
                {db.settings.restaurantName.replace(/ Restaurant$/, "")}
              </span>
            </a>
            <button
              type="button"
              className={`btn min-h-11 rounded-md px-4 py-2 text-sm font-bold lg:hidden ${
                transparentNav
                  ? "border border-white/60 bg-transparent text-white hover:bg-white/15"
                  : "btn-outline btn-primary bg-base-100"
              }`}
              aria-expanded={open}
              aria-controls="customer-navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? "Tutup" : "Menu"}
            </button>
            <nav
              id="customer-navigation"
              aria-label="Restoran"
              className={`${open ? "flex" : "hidden"} order-last w-full flex-col gap-1 border-t border-base-300 pt-3 lg:order-none lg:flex lg:w-auto lg:flex-row lg:flex-wrap lg:border-0 lg:pt-0`}
            >
              {links.map(([href, label, key]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={activeKey === key ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-md px-3 font-bold ${
                    transparentNav
                      ? activeKey === key
                        ? "bg-white/20 text-white"
                        : "text-white/90 hover:bg-white/15 hover:text-white"
                      : activeKey === key
                        ? "bg-accent text-primary"
                        : "text-muted hover:bg-base-200"
                  }`}
                >
                  {label}
                </a>
              ))}
              <a
                href={customerBase}
                onClick={() => setOpen(false)}
                className={`inline-flex min-h-11 items-center rounded-md px-3 font-bold lg:hidden ${
                  transparentNav ? "text-white" : "text-primary"
                }`}
              >
                Portal Pelanggan →
              </a>
            </nav>
            <div className="hidden lg:block">
              <a
                href={customerBase}
                className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
              >
                Portal Pelanggan
              </a>
            </div>
          </div>
        </header>
      </div>
      <main ref={main} tabIndex={-1} className="grow focus:outline-none">
        {notice && (
          <p
            role="alert"
            className="alert alert-warning rounded-none border-b border-warning bg-amber-100 px-4 py-3 text-center text-warning print:hidden"
          >
            {notice.message}
          </p>
        )}
        <div key={path} className="demo-enter">
          {page === "staff-login" ? (
            <section className="mx-auto max-w-md px-4 py-10">
              <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h1 className="text-section font-extrabold">Masuk Staf</h1>
                {staff ? (
                  <div className="mt-4">
                    <a
                      href="#/"
                      className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
                    >
                      Kembali ke Beranda
                    </a>{" "}
                    <a
                      className="inline-flex min-h-11 items-center px-3 font-bold text-primary hover:underline"
                      href="#/management/dashboard"
                    >
                      Buka BP2
                    </a>
                  </div>
                ) : (
                  <CustomerStaffLogin db={db} />
                )}
              </div>
            </section>
          ) : page === "login" ? (
            <section className="mx-auto max-w-md px-4 py-10">
              <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
                <h1 className="text-section font-extrabold">Akses Pelanggan</h1>
                <p className="my-4 text-muted">
                  Anda dapat membuat reservasi sebagai tamu tanpa akun atau proses masuk.
                </p>
                <a
                  href="#/customer/bookings"
                  className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
                >
                  Reservasi Saya
                </a>
                <a
                  className="ml-3 inline-flex min-h-11 items-center text-muted underline"
                  href="#/customer/staff-login"
                >
                  Masuk Staf
                </a>
              </div>
            </section>
          ) : isCustomerDashboard ? (
            <CustomerDashboard db={db} />
          ) : !page ? (
            <Home db={db} />
          ) : page === "menu" ? (
            id ? (
              <MenuDetail db={db} id={id} />
            ) : (
              <Menu db={db} />
            )
          ) : page === "reserve" ? (
            <ReservationWizard db={db} />
          ) : page === "bookings" ? (
            <BookingDashboard db={db} />
          ) : (
            <Information db={db} page={page} />
          )}
        </div>
      </main>
      <footer className="border-t border-base-300 bg-base-100 print:hidden">
        <div className="footer mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <div>
            <p className="font-extrabold text-primary">{db.settings.restaurantName}</p>
            <p className="mt-1 text-muted">
              Prototipe akademik · Bukan reservasi atau pembayaran sungguhan
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-4">
            <a
              className="inline-flex min-h-11 items-center text-muted hover:underline"
              href="#/customer/login"
            >
              Akses Pelanggan
            </a>
            <a
              className="inline-flex min-h-11 items-center text-muted hover:underline"
              href="#/customer/staff-login"
            >
              Masuk Staf
            </a>
            <a
              className="inline-flex min-h-11 items-center font-bold text-primary hover:underline"
              href="#/demo"
            >
              Panduan Demo ↗
            </a>
          </nav>
        </div>
      </footer>
      <div className="toast pointer-events-none fixed inset-x-4 bottom-4 z-20 flex items-end p-0">
        <div
          className={
            toast
              ? "alert pointer-events-auto flex max-w-sm items-center gap-3 rounded-lg border border-base-300 bg-base-100 p-3 shadow-lg"
              : "sr-only"
          }
        >
          <p role="status" className="px-2 font-semibold">
            {toast}
          </p>
          {toast && (
            <button
              type="button"
              className="btn btn-ghost min-h-11 px-4"
              aria-label="Tutup notifikasi"
              onClick={() => setToast("")}
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
