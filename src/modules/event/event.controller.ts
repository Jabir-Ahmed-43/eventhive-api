import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service.ts";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizer_id = req.user?.id;

    if (!organizer_id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { title, description, category, date, location, total_seats, price } =
      req.body ?? {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof date !== "string" ||
      Number.isNaN(Date.parse(date)) ||
      typeof location !== "string" ||
      !location.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
      });
    }

    if (
      typeof total_seats !== "number" ||
      !Number.isInteger(total_seats) ||
      total_seats <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer",
      });
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative number",
      });
    }

    const result = await eventService.createEventIntoDB({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      date: date.trim(),
      location: location.trim(),
      total_seats,
      price,
      organizer_id,
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const rawId = String(req.params.id ?? "");
    const id = Number(rawId);

    if (!/^\d+$/.test(rawId) || !Number.isInteger(id) || id <= 0) {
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
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawId = String(req.params.id ?? "");
    const eventId = Number(rawId);
    const organizerId = req.user?.id;
    if (!/^\d+$/.test(rawId) || !Number.isInteger(eventId) || eventId <= 0) {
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
      (body.title !== undefined &&
        (typeof body.title !== "string" || !body.title.trim())) ||
      (body.description !== undefined &&
        (typeof body.description !== "string" || !body.description.trim())) ||
      (body.category !== undefined &&
        (typeof body.category !== "string" || !body.category.trim())) ||
      (body.location !== undefined &&
        (typeof body.location !== "string" || !body.location.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Text fields must be non-empty strings",
      });
    }
    if (
      body.date !== undefined &&
      (typeof body.date !== "string" || Number.isNaN(Date.parse(body.date)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Date must be a valid date",
      });
    }
    if (
      body.total_seats !== undefined &&
      (typeof body.total_seats !== "number" ||
        !Number.isInteger(body.total_seats) ||
        body.total_seats <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer",
      });
    }
    if (
      body.price !== undefined &&
      (typeof body.price !== "number" ||
        !Number.isFinite(body.price) ||
        body.price < 0)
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
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawId = String(req.params.id ?? "");
    const eventId = Number(rawId);
    const organizerId = req.user?.id;
    if (!/^\d+$/.test(rawId) || !Number.isInteger(eventId) || eventId <= 0) {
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
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
