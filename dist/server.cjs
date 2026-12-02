
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server.ts
var server_exports = {};
__export(server_exports, {
  default: () => server_default,
  main: () => main
});
module.exports = __toCommonJS(server_exports);

// src/app.ts
var import_dotenv2 = __toESM(require("dotenv"), 1);
var import_express6 = __toESM(require("express"), 1);

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  errors;
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    if (errors) {
      this.errors = errors;
    }
  }
};

// src/config/GlobalErrorHandler.ts
var globalErrorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...err.errors ? { errors: err.errors } : {}
    });
  }
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload"
    });
  }
  if (err?.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "Resource already exists"
    });
  }
  if (err?.code === "22P02" || err?.code === "23502" || err?.code === "23514" || err?.code === "22007") {
    return res.status(400).json({
      success: false,
      message: "Invalid input data"
    });
  }
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
};
var GlobalErrorHandler_default = globalErrorHandler;

// src/middleware/error.middleware.ts
var error_middleware_default = GlobalErrorHandler_default;

// src/modules/auth/auth.route.ts
var import_express = require("express");

// src/modules/auth/auth.service.ts
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);

// src/config/db.ts
var import_pg = __toESM(require("pg"), 1);

// src/config/env.ts
var import_dotenv = __toESM(require("dotenv"), 1);
var import_path = __toESM(require("path"), 1);
import_dotenv.default.config({
  path: import_path.default.join(process.cwd(), ".env")
});
var config = {
  port: process.env.PORT || 8e3,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d"
};
var env_default = config;

// src/config/db.ts
var pool = new import_pg.default.Pool({
  connectionString: env_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'attendee'
              CHECK (role IN ('attendee', 'organizer')),
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            );
            `);
    console.log("User DB connected!");
  } catch (error) {
    console.log(error);
  }
};

// src/modules/auth/auth.service.ts
var createUserIntoDB = async (payload) => {
  const { name, email, password, role } = payload ?? {};
  if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || typeof password !== "string" || !password.trim()) {
    throw new AppError(400, "Validation Error");
  }
  if (role !== void 0 && role !== "attendee" && role !== "organizer") {
    throw new AppError(400, "Role must be attendee or organizer");
  }
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
    [email.trim()]
  );
  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }
  const hashPassword = await import_bcryptjs.default.hash(password, 10);
  const users = await pool.query(
    `
      INSERT INTO users (name, email, password, role) VALUES
      ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING id, name, email, role, created_at, updated_at
      `,
    [name.trim(), email.trim(), hashPassword, role]
  );
  return users.rows[0];
};
var loginUserIntoDB = async (email, password) => {
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || typeof password !== "string" || !password) {
    throw new AppError(400, "Validation Error");
  }
  const result = await pool.query(
    `
  SELECT id, name, email, password, role FROM users WHERE LOWER(email) = LOWER($1)
  `,
    [email.trim()]
  );
  if (result.rows.length === 0) {
    throw new AppError(401, "Invalid email or password");
  }
  const user = result.rows[0];
  const validPassword = await import_bcryptjs.default.compare(password, user.password);
  if (!validPassword) {
    throw new AppError(401, "Invalid email or password");
  }
  if (!env_default.jwt_secret) {
    throw new AppError(500, "Internal Server Error");
  }
  const jwtPayload = {
    id: user.id,
    role: user.role
  };
  const token = import_jsonwebtoken.default.sign(jwtPayload, env_default.jwt_secret, {
    expiresIn: env_default.jwt_expires_in
  });
  const { password: _password, ...safeUser } = user;
  return { token, user: safeUser };
};
var userAuthService = {
  createUserIntoDB,
  loginUserIntoDB
};

// src/modules/auth/auth.controller.ts
var createUser = async (req, res, next) => {
  try {
    const result = await userAuthService.createUserIntoDB(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var signInUser = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const result = await userAuthService.loginUserIntoDB(email, password);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var userAuthController = {
  createUser,
  signInUser
};

// src/modules/auth/auth.route.ts
var router = (0, import_express.Router)();
router.post("/signup", userAuthController.createUser);
router.post("/login", userAuthController.signInUser);
var authRouter = router;

// src/modules/booking/booking.route.ts
var import_express4 = require("express");

// src/middleware/auth.middleware.ts
var import_express2 = require("express");
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required"
      });
    }
    let token = authHeader.trim();
    if (token.startsWith("Bearer ")) {
      token = token.slice(7).trim();
    }
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Internal Server Error"
      });
    }
    const decoded = import_jsonwebtoken2.default.verify(token, secret);
    if (typeof decoded !== "object" || !decoded || !Number.isInteger(decoded.id) || typeof decoded.role !== "string") {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload"
      });
    }
    req.user = {
      id: decoded.id,
      role: decoded.role
    };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};
var authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this resource"
      });
    }
    next();
  };
};

// src/modules/booking/booking.controller.ts
var import_express3 = require("express");

// src/modules/booking/booking.service.ts
var bookEventIntoDB = async (attendeeId, eventId, ticketsBooked) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [eventId]
    );
    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }
    const event = eventResult.rows[0];
    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(403, "You cannot book your own event");
    }
    if (new Date(event.date) <= /* @__PURE__ */ new Date()) {
      throw new AppError(400, "Event has already passed");
    }
    if (Number(event.available_seats) < ticketsBooked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }
    const totalPrice = (Number(event.price) * ticketsBooked).toFixed(2);
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [ticketsBooked, eventId]
    );
    const result = await client.query(
      `INSERT INTO bookings
      (event_id, attendee_id, tickets_booked, total_price, status)
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
      [eventId, attendeeId, ticketsBooked, totalPrice]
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
var getUserBookingsFromDB = async (attendeeId) => {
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
var cancelBookingFromDB = async (bookingId, attendeeId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const bookingResult = await client.query(
      `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId]
    );
    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }
    const booking = bookingResult.rows[0];
    if (Number(booking.attendee_id) !== attendeeId) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [booking.event_id]
    );
    const event = eventResult.rows[0];
    if (new Date(event.date) <= /* @__PURE__ */ new Date()) {
      throw new AppError(400, "Event has already started");
    }
    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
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
var bookingService = {
  bookEventIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB
};

// src/modules/booking/booking.controller.ts
var bookEvent = async (req, res, next) => {
  try {
    const attendeeId = Number(req.user?.id);
    const { event_id, tickets_booked } = req.body ?? {};
    if (typeof event_id !== "number" || !Number.isInteger(event_id) || event_id <= 0 || typeof tickets_booked !== "number" || !Number.isInteger(tickets_booked) || tickets_booked <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or ticket quantity"
      });
    }
    const result = await bookingService.bookEventIntoDB(
      attendeeId,
      event_id,
      tickets_booked
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getUserBookings = async (req, res, next) => {
  try {
    const attendeeId = Number(req.user?.id);
    const result = await bookingService.getUserBookingsFromDB(attendeeId);
    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var cancelBooking = async (req, res, next) => {
  try {
    const rawId = String(req.params.id ?? "");
    const bookingId = Number(rawId);
    const attendeeId = Number(req.user?.id);
    if (!/^\d+$/.test(rawId) || !Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }
    const result = await bookingService.cancelBookingFromDB(
      bookingId,
      attendeeId
    );
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var bookingController = {
  bookEvent,
  getUserBookings,
  cancelBooking
};

// src/modules/booking/booking.route.ts
var router2 = (0, import_express4.Router)();
router2.post(
  "/",
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  bookingController.bookEvent
);
router2.get(
  "/",
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  bookingController.getUserBookings
);
router2.patch(
  "/:id/cancel",
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  bookingController.cancelBooking
);
var bookingRoutes = router2;

// src/modules/event/event.route.ts
var import_express5 = require("express");

// src/modules/event/event.service.ts
var createEventIntoDB = async (payload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    price,
    organizer_id,
    total_seats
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
      organizer_id
    ]
  );
  return result.rows[0];
};
var getAllEventsFromDB = async (search) => {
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
    [searchTerm]
  );
  return result.rows;
};
var getSingleEventFromDB = async (id) => {
  const result = await pool.query(
    `
      SELECT e.*, json_build_object( 'id', u.id, 'name', u.name, 'email', u.email) AS organizer
      FROM events AS e
      JOIN users AS u ON e.organizer_id = u.id
      WHERE e.id = $1
    `,
    [id]
  );
  return result.rows[0] || null;
};
var updateEventIntoDB = async (eventId, organizerId, data) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );
    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }
    const event = eventResult.rows[0];
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(403, "You are not authorized to update this event");
    }
    let availableSeats = Number(event.available_seats);
    if (data.total_seats !== void 0) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId]
      );
      const sold = Number(soldResult.rows[0].sold);
      if (data.total_seats < sold) {
        throw new AppError(
          400,
          "Total seats cannot be lower than tickets already sold"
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
      "price"
    ];
    const values = [];
    const updates = [];
    for (const field of fields) {
      if (data[field] !== void 0) {
        values.push(data[field]);
        updates.push(`${field} = $${values.length}`);
      }
    }
    if (data.total_seats !== void 0) {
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
      values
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
var deleteEventFromDB = async (eventId, organizerId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const event = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [eventId]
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
      [eventId]
    );
    if (bookings.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete event because it has confirmed bookings"
      );
    }
    const result = await client.query(
      `DELETE FROM events WHERE id = $1 RETURNING *`,
      [eventId]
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
var eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};

// src/modules/event/event.controller.ts
var createEvent = async (req, res, next) => {
  try {
    const organizer_id = req.user?.id;
    if (!organizer_id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    const { title, description, category, date, location, total_seats, price } = req.body ?? {};
    if (typeof title !== "string" || !title.trim() || typeof description !== "string" || !description.trim() || typeof category !== "string" || !category.trim() || typeof date !== "string" || Number.isNaN(Date.parse(date)) || typeof location !== "string" || !location.trim()) {
      return res.status(400).json({
        success: false,
        message: "Validation Error"
      });
    }
    if (typeof total_seats !== "number" || !Number.isInteger(total_seats) || total_seats <= 0) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer"
      });
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative number"
      });
    }
    const result = await eventService.createEventIntoDB({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      date: date.trim(),
      location: location.trim(),
      total_seats,
      price,
      organizer_id
    });
    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getAllEvents = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : void 0;
    const result = await eventService.getAllEventsFromDB(search);
    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getSingleEvent = async (req, res, next) => {
  try {
    const rawId = String(req.params.id ?? "");
    const id = Number(rawId);
    if (!/^\d+$/.test(rawId) || !Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID"
      });
    }
    const result = await eventService.getSingleEventFromDB(id);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }
    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var updateEvent = async (req, res, next) => {
  try {
    const rawId = String(req.params.id ?? "");
    const eventId = Number(rawId);
    const organizerId = req.user?.id;
    if (!/^\d+$/.test(rawId) || !Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID"
      });
    }
    if (!organizerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price"
    ];
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty"
      });
    }
    const invalidFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid fields: ${invalidFields.join(", ")}`
      });
    }
    if (body.title !== void 0 && (typeof body.title !== "string" || !body.title.trim()) || body.description !== void 0 && (typeof body.description !== "string" || !body.description.trim()) || body.category !== void 0 && (typeof body.category !== "string" || !body.category.trim()) || body.location !== void 0 && (typeof body.location !== "string" || !body.location.trim())) {
      return res.status(400).json({
        success: false,
        message: "Text fields must be non-empty strings"
      });
    }
    if (body.date !== void 0 && (typeof body.date !== "string" || Number.isNaN(Date.parse(body.date)))) {
      return res.status(400).json({
        success: false,
        message: "Date must be a valid date"
      });
    }
    if (body.total_seats !== void 0 && (typeof body.total_seats !== "number" || !Number.isInteger(body.total_seats) || body.total_seats <= 0)) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer"
      });
    }
    if (body.price !== void 0 && (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0)) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative number"
      });
    }
    const result = await eventService.updateEventIntoDB(
      eventId,
      organizerId,
      body
    );
    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var deleteEvent = async (req, res, next) => {
  try {
    const rawId = String(req.params.id ?? "");
    const eventId = Number(rawId);
    const organizerId = req.user?.id;
    if (!/^\d+$/.test(rawId) || !Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID"
      });
    }
    if (!organizerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    await eventService.deleteEventFromDB(eventId, organizerId);
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
var eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};

// src/modules/event/event.route.ts
var router3 = (0, import_express5.Router)();
router3.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.createEvent
);
router3.get("/", eventController.getAllEvents);
router3.get("/:id", eventController.getSingleEvent);
router3.patch("/:id", authMiddleware, eventController.updateEvent);
router3.delete("/:id", authMiddleware, eventController.deleteEvent);
var eventRouter = router3;

// src/app.ts
import_dotenv2.default.config();
var app = (0, import_express6.default)();
app.use(import_express6.default.json());
app.use(import_express6.default.text());
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "this is root route",
    author: "PH"
  });
});
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRoutes);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});
app.use(error_middleware_default);
var app_default = app;

// src/config/BookingDB.ts
var bookingDB = async () => {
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
var BookingDB_default = bookingDB;

// src/config/EventDB.ts
var eventDB = async () => {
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
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      CHECK (
        available_seats >= 0
        AND available_seats <= total_seats
      )
    );
        `);
    console.log("Event DB is created");
  } catch (error) {
    console.log(error);
  }
};
var EventDB_default = eventDB;

// src/server.ts
var main = async () => {
  await initDB();
  await EventDB_default();
  await BookingDB_default();
  if (!process.env.VERCEL) {
    app_default.listen(env_default.port, () => {
      console.log(`The Express server is running on the port ${env_default.port}`);
    });
  }
};
main();
var server_default = app_default;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  main
});
//# sourceMappingURL=server.cjs.map