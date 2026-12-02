# EventHive — Event & Ticket Booking Platform API

Modular Express 5 + TypeScript + PostgreSQL (`pg`) backend for managing community events, ticket reservations with seat inventory, and role-based event organization.

## Tech Stack

- **Runtime:** Node.js (22.x / 24.x LTS)
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5.x
- **Database:** PostgreSQL using native `pg` Pool with parameterized SQL queries
- **Auth & Security:** `bcryptjs` password hashing & `jsonwebtoken` (JWT)

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=8000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## Running Locally

```bash
npm install
npm run dev
```

Type-check with:

```bash
npx tsc --noEmit
```

## API Endpoints

### Auth
- `POST /api/v1/auth/signup` — Register an `attendee` (default) or `organizer`
- `POST /api/v1/auth/login` — Authenticate and receive JWT token

### Events
- `POST /api/v1/events` — Create event (`organizer` only)
- `GET /api/v1/events` — List all events (supports `?search=` case-insensitive match on `title`/`description`)
- `GET /api/v1/events/:id` — Get single event with organizer details
- `PATCH /api/v1/events/:id` — Update event (`organizer` owner only; adjusts `available_seats` on `total_seats` update)
- `DELETE /api/v1/events/:id` — Delete event (`organizer` owner only; blocked if confirmed bookings exist)

### Bookings
- `POST /api/v1/bookings` — Book tickets (`attendee` or `organizer`, except organizer's own event)
- `GET /api/v1/bookings` — Get authenticated user's booking history
- `PATCH /api/v1/bookings/:id/cancel` — Cancel own booking before event starts and restore seats
