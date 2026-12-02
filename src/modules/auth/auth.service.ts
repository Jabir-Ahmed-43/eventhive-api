import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db.ts";
import config from "../../config/env.ts";

const createUserIntoDB = async (payload: any) => {
  const { name, email, password, role } = payload ?? {};

  if (!name || !email || !password) {
    throw { statusCode: 400, message: "validation failure" };
  }

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw { statusCode: 409, message: "Email already registered" };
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
    throw { statusCode: 400, message: "validation failure" };
  }

  const result = await pool.query(
    `
  SELECT * FROM users WHERE email=$1
  `,
    [email],
  );

  if (result.rows.length === 0) {
    throw { statusCode: 401, message: "invalid email or password" };
  }

  const user = result.rows[0];

  if (!user.is_active) {
    throw { statusCode: 401, message: "Account is blocked" };
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    throw { statusCode: 401, message: "invalid email or password" };
  }

  if (!config.jwt_secret || !config.jwt_refresh_secret) {
    throw { statusCode: 401, message: "JWT secrets are not configured" };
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
