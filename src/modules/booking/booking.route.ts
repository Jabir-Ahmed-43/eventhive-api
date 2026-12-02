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
  authorizeRoles("attendee", "organizer"),
  bookingController.bookEvent,
);
router.get(
  "/",
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  bookingController.getUserBookings,
);
router.patch(
  "/:id/cancel",
  authMiddleware,
  authorizeRoles("attendee", "organizer"),
  bookingController.cancelBooking,
);

export const bookingRoutes = router;
