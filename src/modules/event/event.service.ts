import { pool } from "../../config/db.ts";
import { AppError } from "../../utils/AppError.ts";
import type { EventData } from "../../utils/UpdateEventData.ts";

const createEventIntoDB = async (payload: EventData) => {
  const {
    title,
    description,
    category,
    date,
    location,
    price,
    organizer_id,
    total_seats,
  } = payload;

  const result = await pool.query(
    `
    INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *
  `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  const searchTerm = search ? `%${search}%` : null;

  const result = await pool.query(
    `
      SELECT *
      FROM events
      WHERE
        $1::TEXT IS NULL
        OR title ILIKE $1
        OR description ILIKE $1
      ORDER BY created_at DESC
    `,
    [searchTerm],
  );

  return result.rows;
};

export const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
      SELECT e.*, json_build_object( 'id', u.id, 'name', u.name, 'email', u.email) AS organizer
      FROM events AS e
      JOIN users AS u ON e.organizer_id = u.id
      WHERE e.id = $1
    `,
    [id],
  );

  return result.rows[0] || null;
};

const updateEventIntoDB = async (
  eventId: number,
  organizerId: number,
  data: EventData,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );
    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }
    const event = eventResult.rows[0];
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(403, "You are not authorized to update this event");
    }
    let availableSeats = Number(event.available_seats);
    if (data.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId],
      );
      const sold = Number(soldResult.rows[0].sold);

      if (data.total_seats < sold) {
        throw new AppError(
          400,
          "Total seats cannot be lower than tickets already sold",
        );
      }
      availableSeats = data.total_seats - sold;
    }
    const fields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];
    const values: any[] = [];
    const updates: string[] = [];
    for (const field of fields) {
      if (data[field as keyof EventData] !== undefined) {
        values.push(data[field as keyof EventData]);
        updates.push(`${field} = $${values.length}`);
      }
    }
    if (data.total_seats !== undefined) {
      values.push(availableSeats);
      updates.push(`available_seats = $${values.length}`);
    }
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(eventId);
    const result = await client.query(
      `UPDATE events
       SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEventFromDB = async (eventId: number, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const event = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [eventId],
    );

    if (event.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    if (Number(event.rows[0].organizer_id) !== organizerId) {
      throw new AppError(403, "You are not authorized to delete this event");
    }
    const bookings = await client.query(
      `
        SELECT id FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
      `,
      [eventId],
    );
    if (bookings.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete event because it has confirmed bookings",
      );
    }
    const result = await client.query(
      `DELETE FROM events WHERE id = $1 RETURNING *`,
      [eventId],
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
