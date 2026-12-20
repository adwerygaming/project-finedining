# Project Context: Fine Dining Reservation & Management System

The **Integrated Restaurant Reservation & Management System** (*Project Fine Dining*) is a unified digital ecosystem designed to replace manual spreadsheet-based restaurant workflows with a single, centralized source of truth. It separates front-of-house and back-of-house operations into two synchronized platforms: a **Laravel/PHP customer-facing website (PWL)** where guests can explore the restaurant profile, browse curated three-course meal packages (Western, Mexican, and Chinese), check real-time table availability for strict 95-minute dining sessions, submit advance reservations with pre-orders, and receive QR-coded E-Tickets.

On the internal side, the **Flutter mobile management app (BP2)** equips staff—including Super Admins, Managers, Receptionists, and Cashiers—to run daily operations smoothly. It handles approving or declining online reservations, managing walk-ins and table layouts without double-booking, processing dine-in and pre-order POS tickets, calculating bills with deposits and taxes, tracking BPOM-compliant ingredient stock linked to menu recipes, and generating operational reports.

Integrated restaurant reservation and management platform connecting:
- **Backend API**: TypeScript + Bun + Drizzle ORM + Better Auth (MySQL/MariaDB)
- **Web Frontend (PWL: Pemrograman Web Lanjut, A Lecture on campus)**: Laravel / PHP
- **Mobile App (BP2, Bahasa Pemrograman 2, A Lecture on campus)**: Flutter (Web, staff/management app)

# Project Structure
```
C:\Devan\Programming\project-finedining
├── backend
|  ├── src
|  |  ├── database      # Database connection and schema definitions
|  |  ├── finedining    # Core business logic and services
|  |  ├── lib           # Libraries and utilities
|  |  ├── routes        # Routes for API endpoints
|  |  ├── types         # TypeScript type definitions
|  |  └── utils         # Utility functions and helpers
|  └── temp             # Temporary files and scripts
└── frontend
   ├── design-proto     # Design files from figma code (reference only)
   |  ├── public
   |  ├── scripts
   |  └── src
   ├── mobile           # Flutter mobile app for staff and management
   |  ├── android
   |  ├── ios
   |  ├── lib
   |  ├── linux
   |  ├── macos
   |  ├── test
   |  └── web
   └── web              # Laravel web app for customers and staff
      ├── app
      ├── bootstrap
      ├── config
      ├── database
      ├── node_modules
      ├── public
      ├── resources
      ├── routes
      ├── storage
      ├── tests
      └── vendor

directory: 226
```

## Backend API
- **Language**: TypeScript
- **Runtime**: Bun
- **ORM**: Drizzle ORM (MySQL)
- **Authentication**: Better Auth (JWT + Refresh Token)
- **Port**: 3000
- **Root Directory**: `backend/`

## Web Frontend (PWL)
- **Language**: PHP
- **Framework**: Laravel
- **Templating**: Blade
- **UI Library**: DaisyUI (TailwindCSS)
- **Port**: 8000
- **Root Directory**: `frontend/web/`

## Flutter Frontend (BP)
- **Language**: Dart
- **Framework**: Flutter
- **Templating**: Widget
- **Root Directory**: `frontend/mobile/`

## Dev Environment
- **OS**: Windows (local dev machine)
- **Runtime**: `bun` (`bun run`, `bunx drizzle-kit ...`)
- **API Testing**: Insomnia REST

## Prod Environment
- **OS**: Debian 12 (Proxmox LXC)
- **Runtime**: `bun` (`bun run`, `bunx drizzle-kit ...`)

## Coding Conventions

### Drizzle ORM (`drizzle-orm/mysql-core`)
- **Table variables**: Append `Schema` to the local variable name; keep the MySQL table name unchanged.
  - Good: `export const categoriesSchema = mysqlTable("categories", { ... })`
  - Good: `export const menusSchema = mysqlTable("menus", { ... })`
- **Enum variables**: Append `Enum` to the local variable name; keep the MySQL enum name unchanged.
  - Good: `export const genderEnum = mysqlEnum("gender", [...])`
  - Good: `export const courseEnum = mysqlEnum("course", ["pembuka", "utama", "minuman", "penutup"])`
- **Schema pushes**: Always use Bun commands:
  ```bash
  bunx drizzle-kit generate
  bunx drizzle-kit migrate
  ```

## Project Details
- Database Schema could be found in `backend/src/database/schema` for reference
- Database `order` table ID format: "ODR-YYYYMMDD-XXXX" (e.g., ODR-20230915-0001)
- Database `reservation` table ID format: "BK-YYYYMMDD-XXXX" (e.g., BK-20261219-0001)
- Database `tables` table ID format: "IND-XX" (ex: IND-01) For indoor tables, "OUT-XX" for outdoor tables (e.g., OUT-02), VIP tables are "VIP-XX" (e.g., VIP-01)
- When making new things, always split into smaller functions and keep the code DRY (Don't Repeat Yourself). For example, if you have an ID where it has custom format, you should make SQL function/views/stored procedure to generate the next ID instead manuallly in the main stored procedures or function.