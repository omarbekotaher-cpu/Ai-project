# Adaptive Calisthenics – Appointment Booking

A React + Vite frontend with an Express API, PostgreSQL, and JWT authentication.

## Requirements

- Node.js 18 or newer
- PostgreSQL database
- npm

## 1. Install

```bash
npm install
```

## 2. Configure environment

Copy `.env.example` to `.env` and set:

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: a long, random secret

Never commit `.env`.

## 3. Create database tables

Run `database/schema.sql` against your PostgreSQL database. It creates the users,
patients, doctors, and appointments tables and inserts a few sample doctors.

Example with `psql`:

```bash
psql "$DATABASE_URL" -f database/schema.sql
```

## 4. Run locally

Open two terminals in the project folder.

Terminal 1:

```bash
npm run server
```

Terminal 2:

```bash
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173).

## Accounts and roles

- Anyone can register as a **client**.
- Receptionist accounts must be created by an administrator directly in the database.
  Public self-registration as receptionist is intentionally disabled.

To promote an existing user to receptionist:

```sql
UPDATE users
SET role = 'receptionist'
WHERE email = 'reception@example.com';
```

The receptionist account does not need a row in `patients`.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Add `DATABASE_URL` and `JWT_SECRET` under Project Settings → Environment Variables.
4. Deploy.

The Express app is exposed as a Vercel function at `api/index.js`; locally it runs
through `server/index.js`.

For production, use a hosted PostgreSQL provider that allows connections from Vercel.
If your provider requires SSL settings, adjust `server/db.js` accordingly.

## API overview

- `POST /api/auth/register` – create a client account
- `POST /api/auth/login` – log in
- `GET /api/doctors` – list doctors (authenticated)
- `GET /api/patients` – list own patient profile or all patients for reception
- `GET /api/appointments/mine` – current client's appointments
- `POST /api/appointments` – book an appointment
- `GET /api/appointments` – receptionist appointment list
- `PATCH /api/appointments/:id/status` – receptionist updates status

## Important notes

This is a starter project, not a fully audited production system. Before public launch,
add rate limiting, stricter CORS allowlisting, email verification/password reset,
appointment conflict prevention, and operational monitoring.
# Ai-project
