import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db.ts";
import config from "../../config/env.ts";
import { AppError } from "../../utils/AppError.ts";

const createUserIntoDB = async (payload: any) => {
  const { name, email, password, role } = payload ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    throw new AppError(400, "Validation Error");
  }

  if (role !== undefined && role !== "attendee" && role !== "organizer") {
    throw new AppError(400, "Role must be attendee or organizer");
  }

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
    [email.trim()],
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }
  const hashPassword = await bcrypt.hash(password, 10);

  const users = await pool.query(
    `
      INSERT INTO users (name, email, password, role) VALUES
      ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING id, name, email, role, created_at, updated_at
      `,
    [name.trim(), email.trim(), hashPassword, role],
  );

  return users.rows[0];
};

const loginUserIntoDB = async (email: string, password: string) => {
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    !password
  ) {
    throw new AppError(400, "Validation Error");
  }

  const result = await pool.query(
    `
  SELECT id, name, email, password, role FROM users WHERE LOWER(email) = LOWER($1)
  `,
    [email.trim()],
  );

  if (result.rows.length === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = result.rows[0];

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  if (!config.jwt_secret) {
    throw new AppError(500, "Internal Server Error");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  } as SignOptions);

  const { password: _password, ...safeUser } = user;

  return { token, user: safeUser };
};

export const userAuthService = {
  createUserIntoDB,
  loginUserIntoDB,
};
