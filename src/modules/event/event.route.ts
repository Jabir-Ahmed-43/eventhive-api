import { Router } from "express";
import {
  authMiddleware,
  authorizeRoles,
} from "../../middleware/auth.middleware.ts";
import { eventController } from "./event.controller.ts";

const router = Router();

router.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.createEvent,
);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", authMiddleware, eventController.updateEvent);
router.delete("/:id", authMiddleware, eventController.deleteEvent);

export const eventRouter = router;
