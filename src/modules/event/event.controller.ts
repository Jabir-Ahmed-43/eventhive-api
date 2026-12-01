import type { Request, Response } from "express";
import { eventService } from "./event.service.ts";
const createEvent = async (req: Request, res: Response) => {
  const organizer_id = req.user!.id;
  console.log("Organizer id ", organizer_id);

  if (!organizer_id) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }
  const result = await eventService.createEventIntoDB({
    ...req.body,
    organizer_id,
  });
  console.log(result);
  try {
    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : undefined;

    const result = await eventService.getAllEventsFromDB(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const result = await eventService.getSingleEventFromDB(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);
    const organizerId = req.user?.id;
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }
    if (!organizerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];
    const body = req.body;
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty",
      });
    }
    const invalidFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field),
    );
    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid fields: ${invalidFields.join(", ")}`,
      });
    }
    if (
      body.total_seats !== undefined &&
      (!Number.isInteger(body.total_seats) || body.total_seats <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer",
      });
    }
    if (
      body.price !== undefined &&
      (!Number.isFinite(body.price) || body.price < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative number",
      });
    }
    const result = await eventService.updateEventIntoDB(
      eventId,
      organizerId,
      body,
    );
    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const eventId = Number(req.params.id);
    const organizerId = req.user?.id;
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }
    if (!organizerId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    await eventService.deleteEventFromDB(eventId, organizerId);
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
