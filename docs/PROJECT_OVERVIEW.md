# 1. Project Overview – Sunshine HMS

Welcome to the **Sunshine Home Stay Management System (Sunshine HMS)** learning documentation! This guide was written specifically for you as a student of software engineering, Python, backend development, and databases.

---

## 1. What is Sunshine HMS?

**Sunshine HMS** is a specialized, lightweight **Hotel Management System (Property Management System - PMS)** built specifically for **Sun Shine Home Stay**, located in **Medha Rajkot, near Rock Garden, Malvan, Maharashtra, India**.

Unlike huge, generic hotel enterprise systems (like Opera or Cloudbeds) that are bloated and complicated, Sunshine HMS is designed to be:
1. **Extremely fast and simple**: Usable by homestay owners and local staff who may not be very tech-savvy.
2. **Tailored to coastal Konkan hospitality**: Custom-built for Malvani food orders, seasonal beach tourism, cash/UPI folios, and specific room cottages.
3. **Bilingual**: Fully operational in both **English** and **Marathi (मराठी)** with a single click.

---

## 2. What Real-World Problem Does This Solve?

Before using a management system, most small homestays in coastal tourist hubs like Malvan rely on **paper diaries, WhatsApp messages, and phone calls**. This causes serious operational problems:

| Paper Diary Problem | How Sunshine HMS Solves It |
| :--- | :--- |
| **Double Booking**: Two staff members book the same cottage for different guests on overlapping dates. | The system checks calendar dates automatically and **blocks overlapping reservations** (`bookingValidation.ts`). |
| **Lost Food Charges**: A guest orders Malvani Surmai Thali and morning tea, but staff forget to write it down, losing money. | Staff tap a button to add dishes directly to the room's open digital bill (`BillingPage.tsx`). |
| **Billing & Math Mistakes**: Manual calculation of nights, discounts, GST, and partial cash advances leads to math errors. | The math engine computes room rent, food totals, taxes, payments, and remaining balance automatically (`billingUtils.ts`). |
| **Check-In/Check-Out Delays**: Searching through paper notebooks to see who is arriving or leaving today wastes time. | The dashboard immediately highlights empty rooms, guests inside, and today's arrivals (`DashboardPage.tsx`). |
| **Language Barrier**: English-only software is hard for local staff to use. | Complete interface can be switched to natural **Marathi (मराठी)** at any time. |

---

## 3. Actual Business Configuration (The Hotel's Real Data)

The application does not use invented placeholder data. It mirrors the exact property layout and business rules:

### A. Room Inventory (Exactly 9 Rooms)

| Room ID | Room Type | Capacity | Base Rate | Specific Rules |
| :--- | :--- | :---: | :---: | :--- |
| **S1** | Standard Cottage | 4 guests | ₹3,500 | Allows additional guests at **₹500 per extra guest** (up to 5 guests). |
| **S2** | Standard Cottage | 4 guests | ₹4,000 | Capacity of 4. Additional guest permission is unconfirmed. |
| **S3** | Standard Room | 3 guests | ₹3,000 | Maximum 3 guests. |
| **S4** | Standard Room | 3 guests | ₹3,000 | Maximum 3 guests. |
| **S5** | Standard Room | 3 guests | ₹3,000 | Maximum 3 guests. |
| **B1** | Deluxe Sea-Facing | 3 guests | ₹4,500 | Maximum 3 guests. No additional guests allowed. |
| **B2** | Deluxe Sea-Facing | 3 guests | ₹4,500 | Maximum 3 guests. No additional guests allowed. |
| **B3** | Deluxe Sea-Facing | 3 guests | ₹4,500 | Maximum 3 guests. No additional guests allowed. |
| **B4** | Deluxe Sea-Facing | 3 guests | ₹4,500 | Maximum 3 guests. No additional guests allowed. |

### B. Operating Hours & Food Deadlines
- **Check-In Time**: `11:00 AM`
- **Check-Out Time**: `10:00 AM`
- **Lunch Order Cut-off**: `11:00 AM` (Ensures fresh market purchases)
- **Dinner Order Cut-off**: `06:00 PM`
- **Fresh Fish Notice**: *"Fresh fish preparation is subject to catch availability."*

### C. Authentic 22-Item Malvani Food Menu
Divided into 5 distinct categories:
1. **Breakfast (8 items)**: Tea (₹20), Coffee (₹25), Pohe (₹40), Upma (₹40), Shira (₹40), Bread Omelette (₹50), Ghavna Chutney (₹50), Misal Pav (₹50).
2. **Vegetarian (2 items)**: Veg Thali (₹150), Dal Tadka (₹240).
3. **Non-Vegetarian (2 items)**: Chicken Thali (₹240), Egg Curry Thali (₹150).
4. **Fish Thali (5 items)**: Surmai Thali (₹400), Prawns Thali (₹400), Pomfret Thali (₹450), Bangda Thali (₹220), Saundala Thali (₹200).
5. **Fish Fry (5 items)**: Surmai Fry (₹300), Pomfret Fry (₹350), Prawns Fry (₹300), Bangda Fry (₹100), Saundala Fry (₹120).

### D. Supported Booking Channels (6 Sources)
1. **Direct** (Phone calls & WhatsApp)
2. **Walk-in** (Guests walking in off the street)
3. **MakeMyTrip**
4. **Goibibo**
5. **Agoda**
6. **Booking.com**

---

## 4. Technical Architecture: Evolution Roadmap

To learn software engineering effectively, you must understand how software evolves from a prototype into an enterprise product.

```mermaid
flowchart LR
    subgraph Phase1["Phase 1 (Current State)"]
        UI["React 19 Frontend\n(Tailwind CSS + Vite)"]
        State["Custom Hook & Context\n(useHmsState + useTranslation)"]
        Storage["Browser LocalStorage\n(Prototype Persistence)"]
        UI --> State --> Storage
    end

    subgraph Phase2["Phase 2 (Planned Production)"]
        Frontend["React 19 Frontend\n(TanStack Query + Axios)"]
        API["FastAPI REST Backend\n(Python 3.11+)"]
        DB[("PostgreSQL Database\n(SQLAlchemy ORM + Alembic)")]
        Frontend <-->|JSON / HTTPS| API
        API <-->|SQL| DB
    end

    subgraph Phase3["Phase 3 (Enterprise Hardening)"]
        Cloud["Cloud Media S3\n(Photo Uploads)"]
        OTA["Channel Manager Sync\n(MakeMyTrip, Booking.com)"]
        Phase2 --> Cloud
        Phase2 --> OTA
    end
```

### Phase 1: Interactive Prototype (Where the project is today)
- Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**.
- Saves data in the browser's `localStorage`.
- **Honest status**: It is a client-side prototype. It has no backend database, no user logins, and does not sync between multiple phones.

### Phase 2: Production Backend & Relational Database (The next step)
- **Python FastAPI**: A modern, blazing-fast web framework to handle business logic, authentication, and API endpoints.
- **PostgreSQL**: A rock-solid relational database. Uses exclusion constraints to make double bookings physically impossible at the database engine level.
- **SQLAlchemy 2.0**: Translates Python classes into database tables (Object-Relational Mapping).

### Phase 3: Cloud Deployment & OTA Channel Management
- Multi-user authentication (Owner vs Receptionist).
- Uploading photos to cloud object storage (AWS S3 / Cloudflare R2).
- Automatic sync with online travel agencies (MakeMyTrip, Goibibo).

---

## 5. Learning Objectives for You

By following this codebase and documentation, you will learn:
1. **How to structure clean, maintainable frontend code** using modern React and TypeScript.
2. **How state flows** through components via Props, Hooks, and Context.
3. **How to design relational database schemas** for real-world hotel operations.
4. **How to build REST APIs in Python (FastAPI)** that validate data before writing to PostgreSQL.
5. **How frontend and backend talk to each other** using HTTP requests and JSON.
