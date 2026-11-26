# 8. Database Guide – Sunshine HMS (PostgreSQL & SQLAlchemy)

This document is your complete introduction to relational databases, PostgreSQL, and data modeling using the real Sunshine HMS schema.

---

## Part 1: Core Database Concepts for Students

### 1. What is a Database?
While a frontend stores temporary variables in browser RAM, a **Database** is specialized software that permanently writes structured data to a computer's disk and ensures it cannot be corrupted, lost, or accidentally overwritten.

### 2. What is PostgreSQL?
**PostgreSQL** (often called "Postgres") is an enterprise-grade open-source **Relational Database Management System (RDBMS)**. It uses **SQL (Structured Query Language)** to store, filter, and retrieve data.

### 3. Key Relational Concepts
- **Table**: A structured collection of data organized in rows and columns (e.g. `rooms` table, `bookings` table).
- **Row (Record)**: A single item in a table (e.g. Room S1).
- **Column (Field)**: A specific attribute of the record (e.g. `sample_rate_per_night`).
- **Primary Key (PK)**: A column that uniquely identifies every row. No two rows can ever have the same primary key. (e.g. `room_number` in `rooms` table).
- **Foreign Key (FK)**: A column in one table that points directly to the Primary Key of another table, creating a **relationship**. (e.g. `room_number` in `bookings` points to `room_number` in `rooms`).

---

## Part 2: Sunshine HMS Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    ROOMS ||--o{ BOOKINGS : "has"
    GUESTS ||--o{ BOOKINGS : "makes"
    BOOKINGS ||--|| BILLS : "generates"
    BILLS ||--o{ BILL_LINE_ITEMS : "contains"
    FOOD_MENU ||--o{ BILL_LINE_ITEMS : "references"

    ROOMS {
        string room_number PK "S1-S5, B1-B4"
        string room_type "Standard Cottage, Standard Room, Deluxe Sea-Facing"
        int capacity "3 or 4"
        int max_capacity "3, 4, or 5"
        boolean extra_guest_allowed "true for S1"
        decimal extra_guest_rate "500 for S1"
        decimal sample_rate_per_night "3000 to 4500"
        string status "Available, Booked, Occupied, Maintenance"
        string photo_id
    }

    GUESTS {
        uuid id PK
        string full_name
        string phone
        string city
        string id_type "Aadhaar, Driving License, etc."
        string id_last_four
        string vehicle_number
    }

    BOOKINGS {
        uuid id PK
        string booking_code UK "e.g. SHS-2051"
        string room_number FK
        uuid guest_id FK
        date check_in_date
        date check_out_date
        daterange stay_range "check_in_date to check_out_date"
        int guests_count
        int extra_guests_count
        string source "Direct, Walk-in, OTAs"
        string status "Confirmed, Checked-in, Checked-out, Cancelled"
        decimal nightly_rate_snapshot
        timestamp created_at
    }

    BILLS {
        uuid id PK
        string invoice_number UK "e.g. INV-1002"
        uuid booking_id FK
        date bill_date
        int nights
        decimal room_rate_per_night
        decimal discount_amount
        decimal tax_percent "12%"
        decimal amount_paid
        string payment_status "Paid, Partially Paid, Pending"
        string notes
    }

    BILL_LINE_ITEMS {
        uuid id PK
        uuid bill_id FK
        string description "e.g. Surmai Thali"
        string type "food or service"
        int quantity
        decimal unit_price
    }

    FOOD_MENU {
        string id PK "e.g. f-fth-1"
        string name "Surmai Thali"
        string name_mr "सुरमई थाळी"
        string category "Fish Thali, Breakfast, etc."
        decimal price "400"
        boolean is_available
    }
```

---

## Part 3: Table Schema Specifications

### 1. `rooms` Table
Stores the exact 9 rooms.
```sql
CREATE TABLE rooms (
    room_number VARCHAR(10) PRIMARY KEY, -- 'S1', 'S2', ..., 'B4'
    room_type VARCHAR(50) NOT NULL,
    capacity INT NOT NULL,
    max_capacity INT NOT NULL,
    extra_guest_allowed BOOLEAN DEFAULT FALSE,
    extra_guest_rate NUMERIC(10, 2) DEFAULT 0.00,
    sample_rate_per_night NUMERIC(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'Available' CHECK (status IN ('Available', 'Booked', 'Occupied', 'Maintenance')),
    photo_id VARCHAR(50) NOT NULL
);
```

### 2. `bookings` Table & The Double-Booking Prevention Secret
How do enterprise systems guarantee two guests never book the same cottage on the same night?
Most amateur systems check with a simple `SELECT`, but under high traffic (two phone calls at once), both checks pass and both bookings are inserted (a **race condition**).

In PostgreSQL, we use **Exclusion Constraints** with `daterange`:
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code VARCHAR(20) UNIQUE NOT NULL,
    room_number VARCHAR(10) REFERENCES rooms(room_number) ON DELETE RESTRICT,
    guest_id UUID REFERENCES guests(id) ON DELETE CASCADE,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    stay_range DATERANGE GENERATED ALWAYS AS (daterange(check_in_date, check_out_date)) STORED,
    guests_count INT NOT NULL,
    extra_guests_count INT DEFAULT 0,
    source VARCHAR(30) NOT NULL,
    status VARCHAR(20) DEFAULT 'Confirmed',
    nightly_rate_snapshot NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Bulletproof exclusion constraint: Blocks overlapping date ranges for the same room!
    CONSTRAINT no_overlapping_room_bookings EXCLUDE USING gist (
        room_number WITH =,
        stay_range WITH &&
    ) WHERE (status IN ('Confirmed', 'Checked-in'))
);
```
With this single constraint, PostgreSQL physically rejects any overlapping reservation with a database error!

---

## Part 4: Database Migrations with Alembic

When you write code, you will eventually need to add a new column (e.g. adding `special_requests` to `bookings`).
In a production database holding real guest history, you cannot just delete and recreate the table!

**Alembic** solves this:
1. It compares your Python SQLAlchemy models against the live PostgreSQL database.
2. It generates a Python migration file (`versions/001_add_special_requests.py`):
   ```python
   def upgrade():
       op.add_column('bookings', sa.Column('special_requests', sa.String(length=255)))

   def downgrade():
       op.drop_column('bookings', 'special_requests')
   ```
3. When you run `alembic upgrade head`, the database updates cleanly without deleting any existing data.
