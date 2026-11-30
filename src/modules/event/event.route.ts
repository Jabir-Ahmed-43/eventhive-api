import { Router } from "express";
import { eventController } from "./event.controller.ts";

const router = Router();

router.post("/", eventController.createEvent )

export const eventRouter = router;