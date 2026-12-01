import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT || 8000,
  connection_string: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_refresh_secret: (process.env.JWT_REFRESH_SECRET ||
    process.env.JWT_REFRESH_TOKEN) as string,
  jwt_expires_in: (process.env.JWT_EXPIRES_IN || "7d") as string,
};

export default config;
