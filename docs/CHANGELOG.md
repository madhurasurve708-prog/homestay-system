# 10. Project Changelog – Sunshine HMS

All notable changes to the Sunshine Home Stay Management System are documented in this file.

---

## [v1.0.0-phase1] – 2026-11-26
### Hotel Data & Business Configuration (Phase 1 Transition)

#### Added
- **Exact 9-Room Inventory**:
  - Configured **Standard Cottages** (`S1`, `S2`), **Standard Rooms** (`S3`, `S4`, `S5`), and **Deluxe Sea-Facing Rooms** (`B1`, `B2`, `B3`, `B4`).
  - Added specific capacity rules: S1 allows up to 5 guests with an extra guest fee of ₹500/night; S2 max 4 guests; S3–S5 max 3 guests; B1–B4 max 3 guests with no extra guests allowed.
- **Authentic 22-Item Malvani Food Menu**:
  - Divided into 5 categories: Breakfast (8 items), Vegetarian (2 items), Non-Vegetarian (2 items), Fish Thali (5 items), and Fish Fry (5 items).
  - Added live stock availability toggle (`isAvailable`) per dish with visual indicators.
- **Operating Hours & Meal Ordering Deadlines**:
  - Configured check-in time to **11:00 AM** and check-out time to **10:00 AM**.
  - Added lunch order deadline (**11:00 AM**) and dinner order deadline (**06:00 PM**) with fresh fish catch notice.
- **Booking Channels**:
  - Expanded booking sources to all 6 supported channels: `Direct`, `Walk-in`, `MakeMyTrip`, `Goibibo`, `Agoda`, and `Booking.com`.
- **Bilingual Marathi & English Language Support**:
  - Implemented centralized translation architecture (`src/i18n/LanguageContext.tsx`) with zero external dependencies.
  - Added full translation dictionaries: `src/i18n/translations/en.ts` and `src/i18n/translations/mr.ts`.
  - Added persistent language switch toggle (`English | मराठी`) in navigation header and settings.
  - Included Google Font `Noto Sans Devanagari` in `index.html` and `src/index.css`.
- **Developer Learning Documentation**:
  - Created complete 10-part educational architecture and concepts guide in `docs/`.

#### Changed
- Versioned storage key in `src/services/hmsStore.ts` to `sunshine_homestay_malvan_hms_v2` to prevent stale 15-room demo cache collisions.
- Refactored `DashboardPage`, `RoomsPage`, `BookingsPage`, `CalendarPage`, `CheckInOutPage`, `BillingPage`, `ReportsPage`, and `SettingsPage` to support bilingual text and 9-room inventory.
- Updated `bookingValidation.ts` to enforce room-specific capacity constraints.
- Updated `NewBookingModal.tsx` and `InvoiceModal.tsx` for bilingual printing and exact check-in/out hours.

#### Removed
- Removed the old 15-room dummy inventory.
- Purged all fake sample bookings, fake guest records, and fake bills.
- Removed hardcoded historical revenue dummy arrays from `ReportsPage.tsx`.
- Removed manual test sanitization guards (`fgghjdd`).
- Removed invented floor allocations and artificial room amenities.

---

## [v0.1.0] – Initial Prototype
### Demo Prototype (Legacy Baseline)
- Initial React 19 + TypeScript + Tailwind CSS demo prototype.
- 15 sample rooms (101–115) with hardcoded sample bookings and folios.
- Browser `localStorage` persistence.
- English-only interface.
