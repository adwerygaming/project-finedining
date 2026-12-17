import { t, displayLabel } from "../../i18n/id";
import { useEffect, useRef, useState } from "react";
import { useRestaurantStore } from "../../data/useRestaurantStore";
import { staffSessionService, useStaffSession } from "../../domain/services/staffSessionService";
import { Button } from "../../ui/controls";
import { Card, Toast } from "../../ui/surfaces";
import { StaffLoginForm } from "./StaffLoginForm";
import type { Database } from "../../domain/model";
import { Dashboard } from "./Dashboard";
import { Reservations } from "./Reservations";
import { Tables } from "./Tables";
import { dateLabel, Icon } from "./shared";

const nav = [
  { key: "dashboard", title: t("dashboard") },
  { key: "reservations", title: t("reservations") },
  { key: "tables", title: t("tables") },
] as const;

function Login({ db }: { db: Database }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_1.15fr]">
      <div className="relative isolate flex flex-col justify-between overflow-hidden bg-burgundy p-8 text-white sm:p-12 lg:p-16">
        <svg
          aria-hidden="true"
          viewBox="0 0 440 460"
          fill="none"
          stroke="currentColor"
          className="absolute -right-24 -bottom-32 -z-10 w-xl text-wine"
        >
          {[60, 86, 112, 138, 164, 190, 216].map((r) => (
            <circle key={r} cx="250" cy="250" r={r} />
          ))}
        </svg>
        <a href="#/" className="inline-flex min-h-11 w-fit items-center gap-3 font-bold">
          <Icon name="brand" /> {db.settings.restaurantName}
        </a>
        <div className="my-10 max-w-lg lg:my-20">
          <p className="mb-4 font-bold tracking-widest uppercase">{t("staff_workspace")}</p>
          <h1 className="text-heading leading-tight font-extrabold tracking-tight sm:text-display">
            {t("a_smoother_service_starts_here")}
          </h1>
          <p className="mt-5 text-base">
            {t("manage_reservations_coordinate_seating_and_stay_on")}
          </p>
        </div>
        <p className="text-sm">{t("bp2_restaurant_management_prototype")}</p>
      </div>
      <div className="grid place-items-center p-5 sm:p-10">
        <Card className="w-full max-w-md">
          <h2 className="text-section font-extrabold">{t("staff_sign_in")}</h2>
          <StaffLoginForm db={db} source="BP2" />
        </Card>
      </div>
    </main>
  );
}

export function Management({ path }: { path: string }) {
  const { data: db, notice } = useRestaurantStore();
  const staff = useStaffSession(db);
  const [toast, setToast] = useState("");
  const [, tick] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const timer = window.setInterval(() => tick((value) => value + 1), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!staff && path !== "/management/login") location.replace("#/management/login");
    if (staff && path === "/management/login") location.replace("#/management/dashboard");
  }, [path, staff?.id]);
  useEffect(() => {
    if (!staff) return;
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [path, staff?.id]);
  const now = Date.now();
  if (!staff)
    return (
      <>
        <Login db={db} />
        <Toast message={toast} onDismiss={() => setToast("")} />
      </>
    );
  const canBook = staffSessionService.canBook(staff);
  const links = nav.filter((item) => canBook || item.key === "dashboard");
  const requested = path === "/management/login" ? "dashboard" : path.split("/")[2] || "dashboard";
  const active = links.find((item) => item.key === requested);
  const actor = { kind: "staff" as const, id: staff.id };
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-2 p-4 lg:p-5">
          <a href="#/management" className="flex min-h-11 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-burgundy text-white">
              <Icon name="brand" />
            </span>
            <span>
              <strong className="block text-burgundy">Ruang Rasa</strong>
              <span className="text-muted">{t("management")}</span>
            </span>
          </a>
          <Button
            className="lg:hidden"
            variant="secondary"
            aria-expanded={expanded}
            aria-controls="staff-nav"
            onClick={() => setExpanded(!expanded)}
          >
            {t("menu")}
          </Button>
        </div>
        <nav
          id="staff-nav"
          aria-label={t("management")}
          className={`${expanded ? "grid" : "hidden"} gap-1 px-4 pb-4 lg:mt-5 lg:grid`}
        >
          <p className="px-3 pb-2 font-bold tracking-wide text-muted uppercase">
            {t("operations")}
          </p>
          {links.map((item) => (
            <a
              key={item.key}
              href={`#/management/${item.key}`}
              onClick={() => setExpanded(false)}
              aria-current={active?.key === item.key ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-md px-3 font-bold ${active?.key === item.key ? "bg-blush text-burgundy" : "text-muted hover:bg-cream"}`}
            >
              <Icon name={item.key} />
              {item.title}
            </a>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-line p-5 text-muted lg:block">
          <p className="font-bold text-charcoal">{t("demo_workspace")}</p>
          <p className="mt-1">{t("data_stays_in_this_browser")}</p>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-4 py-2 sm:px-7">
          <p className="font-semibold text-muted">
            {t("workspace")}{" "}
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-charcoal">{active?.title ?? t("restricted_view")}</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              className="inline-flex min-h-11 items-center font-bold text-burgundy hover:underline"
              href="#/demo"
            >
              {t("demo_guide")}
            </a>
            <span className="hidden text-right sm:block">
              <strong className="block">{staff.name}</strong>
              <span className="text-muted">{displayLabel(staff.role)}</span>
            </span>
            <Button
              variant="secondary"
              onClick={() => {
                try {
                  staffSessionService.logout(db, "BP2");
                  setToast(t("staff_signed_out_of_bp2_and_pwl"));
                } catch (failure) {
                  setToast((failure as Error).message);
                }
              }}
            >
              {t("sign_out")}
            </Button>
          </div>
        </div>
        <main
          key={path}
          ref={main}
          tabIndex={-1}
          className="demo-enter mx-auto grid max-w-7xl gap-5 p-4 sm:p-7"
        >
          {notice && (
            <p
              role="alert"
              className="rounded-md border border-warning bg-amber-100 p-3 text-warning"
            >
              {notice.message}{" "}
              <a className="underline" href="#/dev/data">
                {t("open_data_inspector")}
              </a>
            </p>
          )}
          {active?.key === "dashboard" && <Dashboard db={db} now={now} canBook={canBook} />}
          {active?.key === "reservations" && (
            <Reservations db={db} now={now} actor={actor} reservationId={path.split("/")[3]} />
          )}
          {active?.key === "tables" && <Tables db={db} now={now} actor={actor} />}
          {!active && (
            <Card>
              <h1 className="text-section font-bold">{t("this_view_is_not_available")}</h1>
              <p className="mt-2 text-muted">{t("open_a_module_available_to_your_role")}</p>
            </Card>
          )}
          <footer className="border-t border-line pt-3 text-muted">
            {dateLabel(now, db.settings.timeZone, { dateStyle: "full" })}{" "}
            {t("restaurant_local_time")}
          </footer>
        </main>
      </div>
      <Toast message={toast} onDismiss={() => setToast("")} />
    </div>
  );
}
