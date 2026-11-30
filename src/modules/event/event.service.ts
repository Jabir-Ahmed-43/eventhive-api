import { pool } from "../../config/db.ts";

const createEventIntoDB = async (payload: any) => {
  const { title, description, category, date, location, price, organizer_id } =
    payload;

  //!  total_seats add kora hoy ni

  const result = await pool.query(
    `
        INSERT INTO events (title, description, category, date, location, price, organizer_id) VALUES
      ($1, $2, $3, $4, $5, $6, $7) RETURNING *
        `,
    [title, description, category, date, location, price, organizer_id],
  );

  return result;
};

export const eventService = {
  createEventIntoDB,
};
