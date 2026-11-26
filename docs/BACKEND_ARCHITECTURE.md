# 6. Backend Architecture Guide – Sunshine HMS (Production Plan)

This guide documents the technical design for the upcoming **FastAPI + PostgreSQL** backend, explaining how server-side systems work and how they interact with React.

---

## 1. Planned Production Stack

```
Frontend (React 19) <== HTTPS / JSON ==> Backend (FastAPI Python) <== SQL ==> Database (PostgreSQL)
```

| Technology | Role | Why It Was Chosen |
| :--- | :--- | :--- |
| **Python 3.11+** | Programming Language | Clear syntax, rich ecosystem, and the industry standard for backend APIs and data processing. |
| **FastAPI** | Web Framework | One of the fastest Python frameworks available. Built-in asynchronous support (`async`/`await`), automatic Swagger API documentation (`/docs`), and native data validation using Pydantic. |
| **Uvicorn** | ASGI Web Server | The lightning-fast web server that executes our FastAPI Python code and listens for incoming HTTP requests. |
| **PostgreSQL** | Relational Database | Battle-tested relational database. Supports transactional integrity (ACID) and PostgreSQL exclusion constraints (`daterange`) to physically prevent double bookings. |
| **SQLAlchemy 2.0** | ORM (Object-Relational Mapping) | Lets us query the database using Python objects (`db.query(Room).filter(...)`) instead of writing raw SQL strings by hand. |
| **Alembic** | Database Migrations | Tracks changes to the database structure over time, allowing us to safely add or modify columns without losing hotel data. |
| **Pydantic v2** | Data Validation | Validates incoming JSON data from the frontend against strict schema rules before the database is ever touched. |

---

## 2. The Complete Request-Response Lifecycle

What actually happens under the hood when a hotel receptionist clicks a button? Let's trace a concrete example: **Creating a new reservation for Room S1**.

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Hotel Receptionist
    participant React as React Frontend (Browser)
    participant FastAPI as FastAPI Backend (Python)
    participant Pydantic as Pydantic Schema Validator
    participant PostgreSQL as PostgreSQL Database

    Staff->>React: Clicks "Confirm & Create Booking"
    React->>FastAPI: HTTP POST /api/v1/bookings with JSON payload
    FastAPI->>Pydantic: Validates payload (name, dates, guests_count)
    alt Validation Fails
        Pydantic-->>React: 422 Unprocessable Entity (e.g. phone has only 8 digits)
        React-->>Staff: Shows red error message on screen
    else Validation Passes
        FastAPI->>PostgreSQL: Runs SELECT to check room status & date overlap
        alt Overlapping Reservation Exists
            PostgreSQL-->>FastAPI: Conflict detected
            FastAPI-->>React: 409 Conflict ("Room S1 already booked")
            React-->>Staff: Displays collision alert
        else Room is Available
            FastAPI->>PostgreSQL: INSERT into bookings & INSERT into bills (in 1 transaction)
            PostgreSQL-->>FastAPI: Commit success (Returns new Booking UUID)
            FastAPI-->>React: 201 Created with JSON booking details
            React-->>Staff: Closes modal & updates room card to yellow (Booked)
        end
    end
```

### Detailed Step-by-Step Breakdown

#### Step 1: The User Action in React
The receptionist fills out the booking form in `NewBookingModal.tsx` and clicks **"Confirm & Create Booking"**. React gathers the form state into a JavaScript object:
```json
{
  "room_number": "S1",
  "guest_name": "Rajesh Kulkarni",
  "guest_phone": "9820145210",
  "check_in_date": "2026-12-10",
  "check_out_date": "2026-12-13",
  "guests_count": 4,
  "source": "Direct"
}
```

#### Step 2: The HTTP Request
React uses the browser's `fetch()` or `axios` library to send an HTTP request across the network:
- **Method**: `POST`
- **URL**: `https://api.sunshinehomestay.com/api/v1/bookings`
- **Headers**: `Content-Type: application/json`, `Authorization: Bearer <jwt_token>`
- **Body**: The JSON object above.

#### Step 3: FastAPI Receives and Validates
The request hits the FastAPI endpoint in Python. FastAPI passes the body to a Pydantic model:
```python
class BookingCreateRequest(BaseModel):
    room_number: str
    guest_name: str = Field(min_length=2)
    guest_phone: str = Field(min_length=10, max_length=15)
    check_in_date: date
    check_out_date: date
    guests_count: int = Field(ge=1, le=5)
    source: str
```
If someone submits empty text or invalid dates, Pydantic immediately rejects the request with HTTP `422 Unprocessable Entity`. No invalid data can ever touch the database.

#### Step 4: Database Verification & Transaction
FastAPI opens a database session using SQLAlchemy. It verifies:
1. Does room `S1` exist in the `rooms` table?
2. Does `S1` allow 4 guests? (Yes, capacity is 4).
3. Is `S1` already reserved for any date between Dec 10 and Dec 13?
If another reservation overlaps, FastAPI raises `HTTPException(status_code=409, detail="Room S1 is already booked for these dates.")`.

#### Step 5: Database Commit
If all checks pass, SQLAlchemy inserts the new record into the `bookings` table and automatically creates an initial bill in the `bills` table within a single **database transaction**. If anything crashes halfway through, PostgreSQL rolls back all changes so no orphaned records are created.

#### Step 6: Response & UI Update
FastAPI returns an HTTP `201 Created` status with the newly saved booking object (including its generated ID `SHS-2051`). React receives this JSON response, updates its local state cache, and updates the room card color on screen instantly.

---

## 3. Authentication & Security (How Staff Log In)

In the production backend, we do not want public access to the hotel's revenue or guest phone numbers.

### The JWT (JSON Web Token) Flow
1. **Login**: Receptionist enters username (`staff_malvan`) and password (`secure_pass123`).
2. **Password Verification**: FastAPI looks up the user and checks the password hash using **bcrypt** (passwords are never stored in plain text).
3. **Token Creation**: If correct, FastAPI signs an encrypted **JWT access token** containing user ID and role (`"role": "receptionist"`).
4. **Subsequent Requests**: For every future action (like booking a room or adding food), React includes this token in the header:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
5. **Role-Based Access Control (RBAC)**:
   - **Staff**: Can view rooms, create bookings, add food to bills, and check in guests.
   - **Owner / Manager**: Can edit room prices, delete bookings, view monthly financial reports, and reset configurations.
