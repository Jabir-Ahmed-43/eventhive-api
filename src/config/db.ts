import pg from "pg";
import config from "./env.ts";

export const pool = new pg.Pool({
  connectionString: config.connection_string,
});

export const initDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255),
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            is_Active BOOLEAN DEFAULT true,
            role VARCHAR(255) DEFAULT 'attendee',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            );
            `);
    console.log("User DB connected!");
  } catch (error) {
    console.log(error);
  }
};
