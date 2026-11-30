import { pool } from "./db.ts";

const bookingDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings(
            id SERIAL PRIMARY KEY,
            event_id INT REFERENCES events (id),
            attendee_id INT REFERENCES users (id),
            tickets_booked INT NOT NULL,
            total_price DECIMAL(10, 2) NOT NULL,
            status BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            );
            `);
  } catch (error) {
    console.log(error);
  }
};
export default bookingDB;
