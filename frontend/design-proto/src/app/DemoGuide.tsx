import { t, displayLabel } from "../i18n/id";
import { useRestaurantStore } from "../data/useRestaurantStore";
import { STAFF_PASSWORD, staffAccounts } from "../domain/staffAccounts";

const scripts = [
  {
    title: t("customer_request_a_table"),
    steps: [
      t("open_the_customer_website_and_select_reserve"),
      t("enter_two_guests_and_pick_an_available"),
      t("use_sample_details_demo_guest_guest_example"),
      t("open_my_bookings_and_note_the_booking"),
    ],
  },
  {
    title: t("staff_review_and_approve"),
    steps: [
      t("open_management_to_sign_in_directly_or"),
      t("go_to_reservations_select_the_date_chosen"),
      t("approve_and_confirm_the_action_check_the"),
      t("return_to_my_bookings_in_the_same"),
    ],
  },
];

export function DemoGuide() {
  const { notice } = useRestaurantStore();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="relative isolate overflow-hidden rounded-2xl bg-burgundy p-6 text-white sm:p-10">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          fill="none"
          stroke="#a56779"
          className="pointer-events-none absolute -right-24 -bottom-48 -z-10 w-96"
        >
          {[65, 90, 115, 140, 165].map((radius) => (
            <circle key={radius} cx="180" cy="180" r={radius} />
          ))}
        </svg>
        <p className="font-bold tracking-widest uppercase">Ruang Rasa Restaurant</p>
        <h1 className="mt-3 text-heading leading-tight font-extrabold tracking-tight sm:text-display">
          {t("restaurant_workspace")}
        </h1>
        <p className="mt-3 max-w-xl">{t("follow_one_reservation_from_the_guest_s")}</p>
        <nav aria-label={t("demo_applications")} className="mt-6 flex flex-wrap gap-3">
          <a
            className="inline-flex min-h-11 items-center rounded-md bg-white px-4 font-bold text-burgundy hover:bg-blush"
            href="#/"
          >
            {t("pwl_customer_website")}
          </a>
          <a
            className="inline-flex min-h-11 items-center rounded-md border border-white px-4 font-bold hover:bg-wine"
            href="#/customer"
          >
            Portal Pelanggan →
          </a>
          <a
            className="inline-flex min-h-11 items-center rounded-md border border-white px-4 font-bold hover:bg-wine"
            href="#/management"
          >
            {t("bp2_management")}
          </a>
        </nav>
      </header>
      <section
        aria-labelledby="demo-guide"
        className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-8"
      >
        <h2 id="demo-guide" className="text-section font-extrabold">
          {t("demo_guide")}
        </h2>
        <p className="mt-2 text-muted">{t("use_the_same_browser_and_profile_for")}</p>
        {notice && (
          <p role="alert" className="mt-4 rounded-md bg-amber-100 p-3 text-warning">
            {notice.message}
          </p>
        )}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
          <aside aria-label={t("test_accounts")} className="rounded-xl bg-cream p-4">
            <h3 className="font-extrabold text-burgundy">{t("staff_test_accounts")}</h3>
            <p className="mt-2">
              {t("shared_password")} <code className="font-bold">{STAFF_PASSWORD}</code>
            </p>
            <ul className="mt-3 divide-y divide-line">
              {staffAccounts.map((account) => (
                <li className="py-2" key={account.id}>
                  <strong className="block">{account.username}</strong>
                  <span className="text-muted">{displayLabel(account.role)}</span>
                </li>
              ))}
            </ul>
            <a
              className="inline-flex min-h-11 items-center font-bold text-burgundy underline"
              href="#/customer/staff-login"
            >
              {t("open_pwl_staff_login")}
            </a>
            <p className="mt-2 text-muted">{t("customers_do_not_need_an_account")}</p>
          </aside>
          <div className="grid gap-4 sm:grid-cols-2">
            {scripts.map(({ title, steps }) => (
              <article key={title} className="rounded-xl border border-line p-4">
                <h3 className="font-extrabold text-burgundy">{title}</h3>
                <ol className="mt-3 list-decimal space-y-3 pl-5 text-muted">
                  {steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
