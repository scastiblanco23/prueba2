# Space Reservations SPA

A Single Page Application for booking shared workspaces (offices, meeting rooms, coworking areas, and auditoriums).

## Description

Employees can create and manage their own reservations. Administrators can view all reservations, approve or reject them, and perform full CRUD operations. The app uses hash-based routing, session persistence, and role-based access control.

## Technologies Used

- Vanilla JavaScript (ES Modules)
- Vite (dev server and bundler)
- json-server (mock REST API)
- CSS (no external UI library)

## Installation

```bash
npm install
```

## Running the Project

You need **two terminals**:

**Terminal 1 — API (json-server):**
```bash
npm run server
```

**Terminal 2 — Frontend (Vite):**
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Running json-server

```bash
npm run server
```

The API runs at `http://localhost:3000` with these endpoints:

- `GET/POST /users`
- `GET/POST/PATCH/DELETE /reservations`
- `GET /spaces`

## Test Users

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@company.com   | admin123  |
| User  | user1@company.com   | user123   |
| User  | user2@company.com   | user123   |

## Project Structure

```
├── db.json              # Mock database (users, spaces, reservations)
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.js          # App entry point, route registration
    ├── api.js           # Fetch wrapper for json-server
    ├── auth.js          # Session management (localStorage + sessionStorage)
    ├── router.js        # Hash router with auth/admin guards
    ├── style.css
    └── views/
        ├── login.js     # Login form
        └── reservations.js  # Reservations list + CRUD
```

## Role Permissions

### Admin
- View all reservations
- Create, edit, and delete any reservation
- Approve or reject pending reservations

### User
- Create reservations
- View only their own reservations
- Edit their pending reservations
- Cancel their own reservations (pending or approved)
- Cannot access `/admin` route

## Technical Decisions

- **Hash routing** — Simple SPA navigation without server-side config.
- **Dual storage** — Session saved in both `localStorage` and `sessionStorage` as required.
- **Modular files** — Separated API, auth, router, and views for clarity.
- **Client-side auth** — Credentials validated against json-server `/users` endpoint (no real JWT; suitable for a mock API).
- **Duplicate check** — Client validates overlapping bookings for the same space, date, and time before creating/updating.

## Bonus (Optional)

Not implemented in this version. Possible additions: spaces CRUD module, dashboard stats, search/filters, toast notifications.
