# Frontend integration contract

The current repository is a Vite/React frontend with a browser-local HMS demo store. It does not contain an authentication, booking, contact-enquiry, or restaurant-order API. The frontend calls the endpoints below and does not fabricate successful authentication or order responses.

## Authentication

The server must implement:

- `POST /api/auth/login` — accepts `{ "identifier": "...", "password": "...", "role": "admin" | "staff" }`. On success, return JSON containing the authenticated role (either `role` or `user.role`) and set a server-managed session cookie.
- `GET /api/auth/session` — returns the current account and role. Return `401` or `403` for an unauthenticated/unauthorized session.
- `POST /api/auth/logout` — revokes the server session and returns JSON.
- `POST /api/auth/password-reset` — accepts `{ "identifier": "...", "role": "admin" | "staff" }` and returns a privacy-preserving response.

The session cookie must be `HttpOnly`, `Secure` in production, and use an appropriate `SameSite` policy. Hash passwords server-side, rate-limit authentication and reset requests, validate role permissions on every protected API request, and protect state-changing requests against CSRF. The client-side route guard is a navigation safeguard, not an authorization boundary; the server must enforce access control.

Until these APIs are deployed, login and password reset report that the service is unavailable, and `/admin` and `/staff` remain inaccessible.

## Public forms and ordering

- `POST /api/contact-enquiries` — accepts the contact form as `multipart/form-data` and returns JSON on success.
- `POST /api/food-orders` — accepts customer details, meal/service choice, optional room number and special instructions, plus menu item IDs, quantities and unit-price snapshots. Validate availability, prices and cutoff times on the server. Return JSON with an `orderId` only after the order is persisted.

Online ordering and enquiries are not shown as successful when the APIs are unreachable.

## Booking demo limitation

Public booking availability and request creation currently reuse the existing HMS state and booking validation. That state is stored in browser `localStorage` for this demo; the confirmation is explicitly a pending local request, not a confirmed or server-backed reservation. Before accepting production bookings, replace this path with a transactional server endpoint that locks inventory and rechecks overlapping reservations.
