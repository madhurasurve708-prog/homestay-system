# 2. Folder and File Guide – Sunshine HMS

This document provides a comprehensive tour of the entire project directory. Every folder and important file is explained with its purpose, responsibilities, communication partners, and architectural category.

---

## 1. Directory Tree Overview

```
sunshine homestay/
├── .github/
│   └── workflows/
│       └── deploy.yml              # Deployment: GitHub Actions CI/CD pipeline
├── dist/                           # Deployment: Production build output (generated)
├── docs/                           # Documentation: Complete student learning documentation
│   ├── PROJECT_OVERVIEW.md
│   ├── FRONTEND_GUIDE.md
│   ├── FOLDER_AND_FILE_GUIDE.md
│   ├── DEPENDENCIES_AND_SOFTWARE.md
│   ├── COMMANDS_NOTEBOOK.md
│   ├── BACKEND_ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_GUIDE.md
│   ├── SECURITY_AND_DEPLOYMENT.md
│   └── CHANGELOG.md
├── public/                         # Frontend / Static: Public web assets
│   └── images/verified/
│       ├── photo-1.jpg             # Public asset: Verified exterior homestay photo
│       └── photo-2.jpg             # Public asset: Verified room interior photo
├── src/                            # Frontend: Application source code
│   ├── components/                 # Frontend: Reusable UI presentation components
│   │   ├── DemoNoticeBanner.tsx    # Info and alert banner
│   │   ├── InvoiceModal.tsx        # Printable receipt & bill preview modal
│   │   ├── Layout.tsx              # Application shell (Desktop sidebar & Mobile drawer)
│   │   ├── NewBookingModal.tsx     # Popup form to create reservations
│   │   ├── PropertyPhoto.tsx       # Dynamic photo card with fallback
│   │   └── StatusBadge.tsx         # Semantic color-coded badges
│   ├── data/                       # Frontend: Initial business seed data & assets
│   │   ├── mockData.ts             # Initial 9 rooms, 22 menu items & settings
│   │   └── photoAssets.ts          # Photo asset registry and captions
│   ├── hooks/                      # Frontend: Business logic and state containers
│   │   └── useHmsState.ts          # Central React hook managing hotel state
│   ├── i18n/                       # Frontend: Internationalization (Bilingual English & Marathi)
│   │   ├── LanguageContext.tsx     # React Context for language switching
│   │   └── translations/
│   │       ├── en.ts               # English translation dictionary
│   │       └── mr.ts               # Marathi (मराठी) translation dictionary
│   ├── pages/                      # Frontend: Top-level views (The 8 main screens)
│   │   ├── BillingPage.tsx         # Food ordering, billing folio & payments
│   │   ├── BookingsPage.tsx        # All bookings registry with search & filters
│   │   ├── CalendarPage.tsx        # 9-room visual availability matrix
│   │   ├── CheckInOutPage.tsx      # Front desk arrivals, walk-ins & checkouts
│   │   ├── DashboardPage.tsx       # Today's summary & live 9-room occupancy grid
│   │   ├── ReportsPage.tsx         # Revenue and financial analytics
│   │   ├── RoomsPage.tsx           # Room inventory, rates & capacity rules
│   │   └── SettingsPage.tsx        # Hotel hours, food cutoff times & photo settings
│   ├── services/                   # Frontend / Storage: Data access adapters
│   │   └── hmsStore.ts             # LocalStorage save, load, and versioning
│   ├── types/                      # Frontend / Domain: TypeScript type contracts
│   │   └── hms.ts                  # Room, Booking, Bill, FoodItem interfaces
│   ├── utils/                      # Frontend / Logic: Pure helper functions
│   │   ├── billingUtils.ts         # Math engine for bills, taxes, and balance
│   │   ├── bookingValidation.ts    # Date collision & capacity validation logic
│   │   └── dateUtils.ts            # Date formatting (Indian locale), diffs & ISO
│   ├── App.tsx                     # Frontend: Root application coordinator
│   ├── index.css                   # Frontend: Styling entry point & print rules
│   ├── main.tsx                    # Frontend: React 19 DOM entry point
│   └── vite-env.d.ts               # Configuration: Vite TypeScript types
├── index.html                      # Frontend: Base HTML page template
├── package.json                    # Configuration: Dependencies and scripts
├── package-lock.json               # Configuration: Exact dependency lockfile
├── tsconfig.json                   # Configuration: TypeScript compiler settings
└── vite.config.ts                  # Configuration: Vite build and plugin setup
```

---

## 2. Root Configuration Files

### `package.json`
- **Category**: Configuration & Dependencies
- **What it contains**: Project metadata, scripts (`npm run dev`, `npm run build`), and lists of npm packages.
- **Why it exists**: It is the manifest for any Node.js project. It tells npm what packages to download.
- **Who it communicates with**: `npm`, `vite`, `package-lock.json`.

### `package-lock.json`
- **Category**: Configuration
- **What it contains**: Exact cryptographic version hashes for every installed package and their sub-dependencies.
- **Why it exists**: Guarantees that whether you run `npm install` on your computer or on a production Ubuntu server, the exact same versions of files are downloaded.
- **Who it communicates with**: `npm`.

### `tsconfig.json`
- **Category**: Configuration
- **What it contains**: Compiler settings for the TypeScript compiler (`tsc`).
- **Why it exists**: Configures strict type safety (`strict: true`), forbids unused variables (`noUnusedLocals: true`), and tells TypeScript how to treat React JSX.
- **Who it communicates with**: VS Code, TypeScript compiler (`tsc`), and Vite.

### `vite.config.ts`
- **Category**: Configuration
- **What it contains**: Build instructions for the Vite bundler.
- **Why it exists**: Tells Vite to use the `@vitejs/plugin-react` plugin and `@tailwindcss/vite` plugin. Also sets the deployment base path (`/homestay-system/` for GitHub Pages).
- **Who it communicates with**: Vite bundler, Node.js environment.

### `index.html`
- **Category**: Frontend Entry Point
- **What it contains**: The single HTML skeleton with `<div id="root"></div>`, Google Fonts links (Inter, Playfair Display, Noto Sans Devanagari), and a link to load `/src/main.tsx`.
- **Why it exists**: Single Page Applications (SPAs) have only one HTML page. React dynamically injects components into `#root`.
- **Who it communicates with**: `src/main.tsx`, web browser.

---

## 3. Application Folders (`src/`)

### `src/main.tsx`
- **Category**: Frontend Entry Point
- **What it does**: The first JavaScript/TypeScript file executed by the browser. It finds `<div id="root">` in `index.html`, wraps `<App />` inside `<LanguageProvider>`, and mounts React.
- **Communicates with**: `index.html`, `src/App.tsx`, `src/i18n/LanguageContext.tsx`.

### `src/App.tsx`
- **Category**: Frontend Coordinator
- **What it does**: Coordinates the entire application. It calls `useHmsState()` to access rooms, bookings, and bills, maintains the `activeSection` state ('dashboard', 'rooms', etc.), and renders the `<Layout>` wrapper and the active page component.
- **Communicates with**: `useHmsState`, `Layout`, `NewBookingModal`, and all 8 page components in `src/pages/`.

### `src/index.css`
- **Category**: Frontend Styling
- **What it does**: Imports Tailwind CSS v4 (`@import "tailwindcss";`), configures CSS variables for typography (Inter, Noto Sans Devanagari, Playfair Display), customizes scrollbars, and defines `@media print` rules for paper invoices.
- **Communicates with**: Tailwind compiler, `index.html`.

---

## 4. Components (`src/components/`)
Reusable UI pieces used across different screens.

| File | Responsibility | Communicates With |
| :--- | :--- | :--- |
| **`Layout.tsx`** | Application frame. Renders the desktop dark teal sidebar (`#0f292e`) and mobile drawer, the top header bar, and the bilingual language toggle button (`English \| मराठी`). | `useTranslation`, `src/App.tsx`, all pages (as children). |
| **`StatusBadge.tsx`** | Visual indicator tags. Renders colored pills for room status (e.g. Green = Available, Blue = Occupied), booking status, booking source, and bill payment status. | `useTranslation`, `src/types/hms.ts`. |
| **`NewBookingModal.tsx`** | Modal dialog with form inputs for guest name, phone, dates, room selection (S1–S5, B1–B4), capacity validation, and extra guest calculation. | `bookingValidation.ts`, `dateUtils.ts`, `useTranslation`. |
| **`InvoiceModal.tsx`** | Modal that generates a clean, printable guest bill formatted for printing on paper (`window.print()`). | `billingUtils.ts`, `dateUtils.ts`, `StatusBadge.tsx`. |
| **`PropertyPhoto.tsx`** | Displays room or homestay photos. If an image is missing or errors, renders a styled placeholder. | `photoAssets.ts`. |
| **`DemoNoticeBanner.tsx`** | Amber banner displayed at the top of pages to guide hotel staff on how each screen works. | Used by all page components. |

---

## 5. Domain Logic & Types (`src/types/`, `src/utils/`, `src/data/`)

### `src/types/hms.ts`
- **Category**: TypeScript Contracts
- **What it does**: Contains the type interfaces that define what data looks like in Sunshine HMS.
- **Key Types**:
  - `Room`: Properties of a room (`roomNumber`, `capacity`, `maxCapacity`, `sampleRatePerNight`, `extraGuestAllowed`, etc.).
  - `Booking`: Reservation details (`bookingCode`, `guest`, `checkInDate`, `checkOutDate`, `source`, `status`).
  - `Bill`: Invoice details (`items`, `roomRatePerNight`, `discountAmount`, `amountPaid`, `paymentStatus`).
  - `FoodMenuItem`: Dish details (`name`, `category`, `samplePrice`, `isAvailable`).

### `src/utils/bookingValidation.ts`
- **Category**: Business Logic
- **What it does**: Contains `datesOverlap()`, `findOverlappingBooking()`, and `validateNewBooking()`.
- **Responsibility**: Guarantees that guests cannot be booked into a room that is under repair or already reserved by someone else on the same dates. Enforces max capacity rules for S1–S5 and B1–B4.

### `src/utils/billingUtils.ts`
- **Category**: Math & Calculation Engine
- **What it does**: Computes monetary totals: `roomTotal = nights * rate`, `foodTotal`, `serviceTotal`, `subtotal`, `discount`, `taxAmount (GST)`, `grandTotal`, and `balanceDue`. Automatically derives status (`Paid`, `Partially Paid`, `Pending`).

### `src/utils/dateUtils.ts`
- **Category**: Date Formatting Helpers
- **What it does**: Pure functions for Indian date formatting (`15 Oct 2026`), computing nights between dates (`diffNights`), adding days to ISO strings, and getting today's date in `YYYY-MM-DD`.

### `src/data/mockData.ts`
- **Category**: Seed Data
- **What it does**: Contains the factory functions `createActualRooms()`, `ACTUAL_FOOD_MENU`, `DEFAULT_SETTINGS`, and `createInitialHmsState()`. Provides the actual 9 rooms and 22 food items.

---

## 6. State & Storage (`src/hooks/`, `src/services/`, `src/i18n/`)

### `src/hooks/useHmsState.ts`
- **Category**: Application State Store
- **What it does**: Central React hook that holds all application data in memory (`rooms`, `bookings`, `bills`, `foodMenu`, `settings`). Exposes action functions: `addBooking`, `updateBookingStatus`, `upsertBill`, `toggleFoodAvailability`, etc.
- **Communicates with**: `src/services/hmsStore.ts`, called by `src/App.tsx`.

### `src/services/hmsStore.ts`
- **Category**: Persistence Adapter
- **What it does**: Saves the state to browser `localStorage` under `sunshine_homestay_malvan_hms_v2`. Validates on startup that the stored data matches the 9-room and 22-food-item schema.

### `src/i18n/LanguageContext.tsx`
- **Category**: Internationalization (Bilingual System)
- **What it does**: Provides `LanguageProvider` and `useTranslation()`. Allows any component to call `t('nav.rooms')` to get either English or Marathi. Persists choice in `localStorage`.

---

## 7. Pages (`src/pages/`)
The 8 full screens representing the homestay's operations:

1. **`DashboardPage.tsx`**: High-level daily dashboard showing big cards for empty rooms, full rooms, today's collection, quick booking shortcuts, and the live 9-room status grid.
2. **`RoomsPage.tsx`**: Detailed list of all 9 rooms (S1–S5 Cottages/Rooms and B1–B4 Deluxe Sea-Facing) allowing staff to update daily tariffs and change status (e.g. mark room for cleaning).
3. **`CheckInOutPage.tsx`**: Front desk reception. Used when guests arrive to record Aadhaar details and hand over keys, or register walk-in guests with immediate room allocation.
4. **`BookingsPage.tsx`**: Searchable and filterable registry of all reservations (phone, WhatsApp, walk-in, OTAs).
5. **`CalendarPage.tsx`**: 7-day or 14-day calendar matrix displaying which rooms are booked on which dates.
6. **`BillingPage.tsx`**: Point of sale & billing folio. Allows staff to tap on any of the 22 Malvani food items to add them to a guest's bill, log payments, and print receipts.
7. **`ReportsPage.tsx`**: Business overview calculating settled revenue, pending receivables, and room occupancy.
8. **`SettingsPage.tsx`**: Operating configuration: 11:00 AM check-in, 10:00 AM check-out, meal order cut-off times, and language preferences.
