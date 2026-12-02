
import { pool } from "../../config/db.ts";

const bookEventIntoDB = async (
  attendeeId: number,
  eventId: number,
  ticketsBooked: number
) => {
  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [eventId]
  );
  if (eventResult.rows.length === 0) {
    throw { statusCode: 404, message: "Event not found" };
  }
  const event = eventResult.rows[0];
  if (Number(event.organizer_id) === attendeeId) {
    throw {
      statusCode: 403,
      message: "You cannot book your own event"
    };
  }
  if (new Date(event.date) <= new Date()) {
    throw {
      statusCode: 400,
      message: "Event has already passed"
    };
  }
  if (Number(event.available_seats) < ticketsBooked) {
    throw {
      statusCode: 400,
      message: "Insufficient seats available"
    };
  }
  const totalPrice = Number(event.price) * ticketsBooked;
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats - $1
     WHERE id = $2`,
    [ticketsBooked, eventId]
  );
  const result = await pool.query(
    `INSERT INTO bookings
    (event_id, attendee_id, tickets_booked, total_price, status)
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING *`,
    [eventId, attendeeId, ticketsBooked, totalPrice]
  );
  return result.rows[0];
};


const getUserBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [attendeeId]
  );

  return result.rows;
};

const cancelBookingFromDB = async (
  bookingId: number,
  attendeeId: number
) => {
  const bookingResult = await pool.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId]
  );
  if (bookingResult.rows.length === 0) {
    throw { statusCode: 404, message: "Booking not found" };
  }
  const booking = bookingResult.rows[0];
  if (Number(booking.attendee_id) !== attendeeId) {
    throw { statusCode: 403, message: "You are not allowed to cancel this booking" };
  }
  if (booking.status === "cancelled") {
    throw { statusCode: 409, message: "Booking is already cancelled" };
  }
  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [booking.event_id]
  );
  const event = eventResult.rows[0];
  if (new Date(event.date) <= new Date()) {
    throw { statusCode: 400, message: "Event has already started" };
  }
  const result = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled',
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [bookingId]
  );
  await pool.query(
    `UPDATE events
     SET available_seats = available_seats + $1
     WHERE id = $2`,
    [booking.tickets_booked, booking.event_id]
  );
  return result.rows[0];
};



export const bookingService = {
  bookEventIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB
};
