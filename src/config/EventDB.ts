import { pool } from "./db.ts";

const eventDB = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(100) NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      location VARCHAR(255) NOT NULL,
      total_seats INTEGER NOT NULL
        CHECK (total_seats > 0),
      available_seats INTEGER NOT NULL,
      price NUMERIC(10, 2) NOT NULL
        CHECK (price >= 0),
      organizer_id INTEGER NOT NULL
        REFERENCES users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CHECK (
        available_seats >= 0
        AND available_seats <= total_seats
      )
    );
        `);
    console.log("Event DB is created");
    //     total_seats INT NOT NULL,
    // available_seats INT NOT NULL,
  } catch (error) {
    console.log(error);
  }
};
export default eventDB;
