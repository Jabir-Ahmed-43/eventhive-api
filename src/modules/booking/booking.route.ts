import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware.ts";
import { bookingController } from "./booking.controller.ts";

const router = Router();

router.post("/", authMiddleware, bookingController.bookEvent);

export const bookingRoutes = router;
