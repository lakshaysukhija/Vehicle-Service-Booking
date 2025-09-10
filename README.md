# Vehicle Service Booking 

Basic Node.js + Express + MySQL backend to book service slots for car/bike.

## Setup
1. Install MySQL and create DB using `sql/schema.sql`
2. Copy `.env.example` to `.env` and set DB creds
3. Install deps: `npm install`
4. Run dev: `npm run dev`

## API
- GET /health
- POST /api/customers { name, phone?, email? }
- GET /api/customers
- POST /api/slots { startTime, endTime }
- GET /api/slots
- POST /api/bookings { customerId, slotId }
- GET /api/bookings
- PATCH /api/bookings/:id/status { status: scheduled|in_progress|completed|cancelled }


