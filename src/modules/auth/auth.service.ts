import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db.ts";
import config from "../../config/env.ts";

const createUserIntoDB = async (payload: any) => {
  const { name, email, password, role } = payload;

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
      ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
      `,
    [name, email, hashPassword, role],
  );

  return users;
};

const loginUserIntoDB = async (email: string, password: string) => {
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
  console.log("DB user: ", user);

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    throw new Error("Invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret as string, {
    expiresIn: "1h",
  });

  const refreshToken = jwt.sign(
    jwtPayload,
    config.jwt_refresh_secret as string,
    {
      expiresIn: config.jwt_expires_in,
    } as SignOptions,
  );
  return { accessToken, refreshToken, user };
};

export const userAuthService = {
  createUserIntoDB,
  loginUserIntoDB,
};
