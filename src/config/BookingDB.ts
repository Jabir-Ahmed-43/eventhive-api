import { pool } from "./db.ts";

const bookingDB = async () => {
  try {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL
        REFERENCES events(id)
        ON DELETE CASCADE,
      attendee_id INTEGER NOT NULL
        REFERENCES users(id),
      tickets_booked INTEGER NOT NULL
        CHECK (tickets_booked > 0),
      total_price NUMERIC(10, 2) NOT NULL
        CHECK (total_price >= 0),
      status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );
  `);
    console.log("Booking DB is created");
  } catch (error) {
    console.log(error);
  }
};
export default bookingDB;
