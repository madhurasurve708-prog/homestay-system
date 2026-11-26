# 7. REST API Documentation – Sunshine HMS

This document explains REST API principles and defines the complete specification for the endpoints planned for the **FastAPI** backend.

---

## Part 1: Understanding HTTP Methods

In REST architecture, client applications (like our React frontend) communicate with web servers using standard HTTP methods. Think of them as verbs:

| HTTP Method | Plain English Meaning | Hotel Analogy |
| :--- | :--- | :--- |
| **`GET`** | "Retrieve / Read data" | Looking at the room board to see which cottages are empty. |
| **`POST`** | "Create / Add new record" | Writing a brand-new reservation into the hotel register. |
| **`PUT`** | "Replace entire record" | Rewriting an entire guest folio from scratch. |
| **`PATCH`** | "Partially update record" | Marking an existing room status as "Cleaning" without altering other details. |
| **`DELETE`**| "Remove / Cancel record" | Cancelling and erasing a test booking. |

### Standard HTTP Status Codes
- **`200 OK`**: Request succeeded.
- **`201 Created`**: New record was created successfully.
- **`400 Bad Request`**: Malformed request.
- **`401 Unauthorized`**: Missing or invalid login token.
- **`403 Forbidden`**: Logged in, but staff role lacks permission (e.g. staff trying to view owner financial reports).
- **`404 Not Found`**: The requested room ID or booking code does not exist.
- **`409 Conflict`**: Business rule violation (e.g. room already occupied for overlapping dates).
- **`422 Unprocessable Entity`**: Pydantic schema validation error (e.g. negative guest count).
- **`500 Internal Server Error`**: Unexpected backend server crash.

---

## Part 2: Endpoint Specifications

### 1. Rooms API

#### `GET /api/v1/rooms`
- **Purpose**: Retrieves current inventory and live status for all 9 rooms.
- **Authentication**: Required (Staff or Owner).
- **Frontend Caller**: `src/pages/RoomsPage.tsx`, `src/pages/DashboardPage.tsx`.
- **Backend Handler**: `routers/rooms.py -> get_all_rooms()`
- **Success Response (`200 OK`)**:
  ```json
  [
    {
      "room_number": "S1",
      "room_type": "Standard Cottage",
      "capacity": 4,
      "max_capacity": 5,
      "extra_guest_allowed": true,
      "extra_guest_rate": 500,
      "rate_per_night": 3500,
      "status": "Available"
    },
    {
      "room_number": "B1",
      "room_type": "Deluxe Sea-Facing",
      "capacity": 3,
      "max_capacity": 3,
      "extra_guest_allowed": false,
      "rate_per_night": 4500,
      "status": "Occupied"
    }
  ]
  ```

#### `PATCH /api/v1/rooms/{room_number}/status`
- **Purpose**: Changes room status (e.g. marking room for cleaning or available).
- **Request Body**:
  ```json
  { "status": "Maintenance" }
  ```
- **Validation**: Status must be one of: `"Available"`, `"Occupied"`, `"Booked"`, `"Maintenance"`.
- **Possible Errors**: `404 Not Found` (if room number is invalid).

---

### 2. Bookings API

#### `GET /api/v1/bookings`
- **Purpose**: Retrieves list of reservations with optional filtering.
- **Query Parameters**:
  - `status`: Optional filter (`Confirmed`, `Checked-in`, `Checked-out`, `Cancelled`).
  - `source`: Optional filter (`Direct`, `Walk-in`, `MakeMyTrip`, `Goibibo`, `Agoda`, `Booking.com`).
  - `search`: Search string (matches guest name, phone, or booking code).
- **Frontend Caller**: `src/pages/BookingsPage.tsx`.
- **Success Response (`200 OK`)**:
  ```json
  [
    {
      "id": "bkg-uuid-101",
      "booking_code": "SHS-2051",
      "room_number": "S1",
      "guest_name": "Rohan Deshmukh",
      "guest_phone": "9820145210",
      "check_in_date": "2026-12-15",
      "check_out_date": "2026-12-18",
      "guests_count": 4,
      "extra_guests_count": 0,
      "source": "Direct",
      "status": "Confirmed"
    }
  ]
  ```

#### `POST /api/v1/bookings`
- **Purpose**: Creates a new reservation.
- **Frontend Caller**: `src/components/NewBookingModal.tsx`.
- **Backend Handler**: `routers/bookings.py -> create_booking()`
- **Request Body**:
  ```json
  {
    "room_number": "S1",
    "guest_name": "Siddharth Nair",
    "guest_phone": "9845011223",
    "guest_city": "Belagavi",
    "check_in_date": "2026-12-20",
    "check_out_date": "2026-12-23",
    "guests_count": 5,
    "source": "Direct",
    "special_requests": "Arriving 1:00 PM"
  }
  ```
- **Validation Rules**:
  - `room_number` must match one of the 9 rooms (`S1–S5`, `B1–B4`).
  - `guest_phone` must have at least 10 digits.
  - `guests_count` cannot exceed the room's maximum capacity (5 for S1; 4 for S2; 3 for S3–S5 and B1–B4).
  - Dates must not collide with existing bookings.
- **Possible Errors**:
  - `409 Conflict`: Room is already booked for these dates.
  - `422 Unprocessable Entity`: Validation failure.

#### `POST /api/v1/bookings/{id}/check-in`
- **Purpose**: Completes front-desk check-in, records guest photo ID details, and marks room as `Occupied`.
- **Request Body**:
  ```json
  {
    "id_type": "Aadhaar",
    "id_last_four": "5432",
    "vehicle_number": "MH-07-AB-1234",
    "city": "Pune"
  }
  ```

---

### 3. Food Menu API

#### `GET /api/v1/food-menu`
- **Purpose**: Retrieves all 22 Malvani food menu items with stock availability.
- **Frontend Caller**: `src/pages/BillingPage.tsx`.
- **Success Response (`200 OK`)**:
  ```json
  [
    {
      "id": "f-fth-1",
      "name": "Surmai Thali",
      "name_mr": "सुरमई थाळी",
      "category": "Fish Thali",
      "price": 400,
      "is_available": true
    },
    {
      "id": "f-fth-3",
      "name": "Pomfret Thali",
      "name_mr": "पापलेट थाळी",
      "category": "Fish Thali",
      "price": 450,
      "is_available": false
    }
  ]
  ```

#### `PATCH /api/v1/food-menu/{id}/availability`
- **Purpose**: Toggles whether a dish is available (e.g. when fresh catch is unavailable).
- **Request Body**: `{ "is_available": false }`

---

### 4. Billing API

#### `POST /api/v1/bills/{id}/items`
- **Purpose**: Adds food items or custom services to an active guest bill.
- **Request Body**:
  ```json
  {
    "description": "Surmai Thali",
    "type": "food",
    "quantity": 2,
    "unit_price": 400
  }
  ```
- **Backend Action**: Adds items, recalculates subtotal, applies tax rate, and updates `balance_due`.

#### `PATCH /api/v1/bills/{id}/payment`
- **Purpose**: Logs payment received from guest (cash/UPI) and settles the folio.
- **Request Body**:
  ```json
  {
    "amount_paid": 5200,
    "discount_amount": 200,
    "notes": "Full payment received via UPI"
  }
  ```
