import { pool } from "./db.ts";

const eventDB = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS events(
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description VARCHAR(255) NOT NULL,
        category VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        location VARCHAR(255) NOT NULL,

        price DECIMAL(10, 2) NOT NULL,
        organizer_id INT REFERENCES users (id),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()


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
