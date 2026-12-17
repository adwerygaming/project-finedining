# Ruang Rasa — Stage 1: Audit and architecture

## Starter audit

The existing Vite app mounts React 19 in Strict Mode from `src/main.tsx`. `src/App.tsx` is an empty starter shell; `src/index.css` loads Tailwind CSS v4 and sets font smoothing. The package declares TypeScript and Vite, but no router, icon library, backend, or test runner. Keep the existing entry point, build configuration, package manifest, and lockfile. Use inline SVG icons when needed rather than assuming `lucide-react` is installed. The baseline checks are `pnpm exec tsc --noEmit` and `pnpm build`.

## Application boundaries

| Planned location | Responsibility |
| --- | --- |
| `src/app/` | Entry page, route resolution, shared providers, and route guards. Use hash routes for direct links and browser history without server rewrites or a new dependency. |
| `src/features/management/` | BP2 shell and staff workflows under `#/management`; staff navigation is derived from capabilities. |
| `src/features/customer/` | PWL public and customer layouts under `#/customer`; customer-only views require a customer session. |
| `src/ui/` | Accessible tokens and reusable controls, badges, tables, dialogs, alerts, and form feedback. Add in Stage 2. |
| `src/domain/` | Entity types, validation, transition rules, availability, pricing, and report selectors; independent of React and browser storage. |
| `src/data/` | Seed factory, versioned storage adapter, and shared store; the adapter is the replacement point for a future Laravel API. |

One provider exposes shared state and commands to both products. Views use selectors for counts, available tables, and revenue instead of caching copies. Separate demo staff and customer sessions prevent one product's logout from changing the other. Staff capabilities default to deny: Super Admin manages staff, permissions, and settings; Manager oversees operations and reporting; Receptionist handles bookings, guests, and seating; Cashier handles ordering, billing, and receipts. Enforce mutation permissions in services as well as route guards. Customer services check ownership. These are demo controls, not a security boundary.

## Data and command contracts

- Store one normalized snapshot for Table, Customer, Reservation, MenuItem, MenuCategory, Order, Transaction, Staff, InventoryItem, Supplier, ActivityLog, Settings, and Notification. Link by stable IDs, not copied records. Store IDR amounts as integers and snapshot prices on order lines. Derive totals in services. Put the editable restaurant name, operating hours, time zone, booking duration, cancellation cutoff, tax, and service charge in Settings.
- Use a versioned localStorage key. Validate the version, field shapes, and references before accepting a stored snapshot. Seed absent data; present a visible recovery warning for invalid data and a confirmed reset that replaces only this app's data. Surface failed writes rather than claiming persistence. Read fresh data before validating a mutation and refresh other tabs on storage events; simultaneous writes are not transaction-safe in localStorage. A future backend must enforce booking uniqueness, permissions, and payment integrity transactionally.
- Preserve the fixed Andi Pratama booking `RSV-20261204-001` (2026-12-04 at 19:00, four guests, T02 Indoor, Confirmed), required table layout, and three specified menu items. Generate additional fixtures relative to the restaurant's current date so dashboards still have meaningful data. Keep fixtures in one seed factory.
- Represent reservation windows as start and end instants interpreted using restaurant settings. Use half-open intervals: adjacent slots are allowed; intersecting slots are not. Pending and Confirmed block their windows; Checked-In also prevents reuse while the table remains occupied. Checkout records actual departure and releases occupancy without changing other bookings. Maintenance and insufficient capacity always disqualify a table. Recheck availability at commit time for booking, rescheduling, and walk-ins.
- Use explicit lifecycle commands: Pending → Confirmed or Rejected; Confirmed → Checked-In or No-Show; Checked-In → Completed. Eligible Pending and Confirmed bookings may be cancelled subject to the configured cutoff. A customer reschedule request leaves the original slot intact until staff approves a conflict-free replacement on the same reservation. Commit important changes and their activity entries together.
- Retrieve ticket, history, and dashboard views from the original reservation ID. Keep ticket visuals clearly marked as simulated and printable. Calculate checkout totals from shared menu data and configured charges; simulated payments create linked transactions, not real charges. Derive revenue from successful transactions. Use typed, actionable failures for validation, permissions, conflicts, and storage.
- Never store real credentials, card data, or sensitive personal information. State stays in this browser, not on a server or across devices.

## Delivery sequence

2. Add design tokens and shared components, with keyboard behavior, status semantics, and responsive checks.
3. Implement domain types, validated persistence, demo fixtures, and reset.
4. Build the entry route and BP2 layouts, staff auth, and management modules.
5. Build PWL public pages, customer auth, booking, tickets, and online ordering.
6. Integrate cross-product lifecycle rules, availability, permissions, reporting, and activity.
7. Exercise the end-to-end demo flows; finish feedback, print, and export interactions.
8. Verify both flows, reload/reset and corrupt storage recovery, overlap and cancellation boundaries, role/ownership restrictions, payment totals, keyboard use, and target viewport widths.

Stage 1 deliberately does not add screens, runtime scaffolding, sample credentials, or dependencies.
