import app from "./app.ts";
import bookingDB from "./config/BookingDB.ts";
import { initDB } from "./config/db.ts";
import config from "./config/env.ts";
import eventDB from "./config/EventDB.ts";

export const main = async () => {
  await initDB();
  await eventDB();
  await bookingDB();
  if (!process.env.VERCEL) {
    app.listen(config.port, () => {
      console.log(`The Express server is running on the port ${config.port}`);
    });
  }
};

main();

export default app;
