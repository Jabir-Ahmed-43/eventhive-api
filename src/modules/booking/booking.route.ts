import { Router } from "express";
import {
  authMiddleware,
  authorizeRoles,
} from "../../middleware/auth.middleware.ts";
import { bookingController } from "./booking.controller.ts";

const router = Router();

router.post(
  "/",
  authMiddleware,
  authorizeRoles("attendee"),
  bookingController.bookEvent,
);
router.get(
  "/",
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  bookingController.getUserBookings,
);
router.delete("/:id", authMiddleware, bookingController.cancelBooking);

export const bookingRoutes = router;
