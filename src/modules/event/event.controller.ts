import type { Request, Response } from "express";
import { eventService } from "./event.service.ts";
const createEvent = async (req: Request, res: Response) => {
  // const organ_id = req.user.id;
  const result = await eventService.createEventIntoDB(req.body);
  console.log(result);
  try {
    res.status(201).json({
      success: true,
      message: "Event is created!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventController = {
  createEvent,
};
