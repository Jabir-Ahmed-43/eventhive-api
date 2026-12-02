import dotenv from "dotenv";
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import errorMiddleware from "./middleware/error.middleware.ts";
import { authRouter } from "./modules/auth/auth.route.ts";
import { bookingRoutes } from "./modules/booking/booking.route.ts";
import { eventRouter } from "./modules/event/event.route.ts";
dotenv.config();

const app: Application = express();

app.use(express.json());
app.use(express.text());

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "this is root route",
    author: "PH",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorMiddleware);

export default app;
