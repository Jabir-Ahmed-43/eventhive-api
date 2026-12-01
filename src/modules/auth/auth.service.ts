import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db.ts";
import config from "../../config/env.ts";

const createUserIntoDB = async (payload: any) => {
  const { name, email, password, role } = payload ?? {};

  if (!name || !email || !password) {
    throw new Error("Name, email, and password are required");
  }

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email already registered");
  }
  const hashPassword = await bcrypt.hash(password, 12);

  const users = await pool.query(
    `
      INSERT INTO users (name, email, password, role) VALUES
      ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING id, name, email, is_active, role, created_at, updated_at
      `,
    [name, email, hashPassword, role],
  );

  return users.rows[0];
};

const loginUserIntoDB = async (email: string, password: string) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const result = await pool.query(
    `
  SELECT * FROM users WHERE email=$1
  `,
    [email],
  );

  if (result.rows.length === 0) {
    throw new Error("Invalid email or password");
  }

  const user = result.rows[0];

  if (!user.is_active) {
    throw new Error("Account is blocked");
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    throw new Error("Invalid email or password");
  }

  if (!config.jwt_secret || !config.jwt_refresh_secret) {
    throw new Error("JWT secrets are not configured");
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1h",
  });

  const refreshToken = jwt.sign(jwtPayload, config.jwt_refresh_secret, {
    expiresIn: config.jwt_expires_in,
  } as SignOptions);

  const { password: _password, ...safeUser } = user;

  return { accessToken, refreshToken, user: safeUser };
};

export const userAuthService = {
  createUserIntoDB,
  loginUserIntoDB,
};
