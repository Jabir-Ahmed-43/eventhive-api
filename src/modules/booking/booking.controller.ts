import { type NextFunction, type Request, type Response } from "express";
import { bookingService } from "./booking.service.ts";

const bookEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const attendeeId = Number(req.user?.id);
    const { event_id, tickets_booked } = req.body ?? {};
    if (
      typeof event_id !== "number" ||
      !Number.isInteger(event_id) ||
      event_id <= 0 ||
      typeof tickets_booked !== "number" ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or ticket quantity",
      });
    }
    const result = await bookingService.bookEventIntoDB(
      attendeeId,
      event_id,
      tickets_booked,
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = Number(req.user?.id);

    const result = await bookingService.getUserBookingsFromDB(attendeeId);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const rawId = String(req.params.id ?? "");
    const bookingId = Number(rawId);
    const attendeeId = Number(req.user?.id);
    if (!/^\d+$/.test(rawId) || !Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }
    const result = await bookingService.cancelBookingFromDB(
      bookingId,
      attendeeId,
    );
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const bookingController = {
  bookEvent,
  getUserBookings,
  cancelBooking,
};
