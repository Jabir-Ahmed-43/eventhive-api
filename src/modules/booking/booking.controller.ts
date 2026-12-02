import { type Request, type Response } from "express";
import { bookingService } from "./booking.service.ts";

const bookEvent = async (req: Request, res: Response) => {
  try {
    const attendeeId = Number(req.user?.id);
    const eventId = Number(req.body.event_id);
    const ticketsBooked = Number(req.body.tickets_booked);
    if (
      !Number.isInteger(eventId) ||
      eventId <= 0 ||
      !Number.isInteger(ticketsBooked) ||
      ticketsBooked <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or ticket quantity",
      });
    }
    const result = await bookingService.bookEventIntoDB(
      attendeeId,
      eventId,
      ticketsBooked,
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUserBookings = async (req: Request, res: Response) => {
  try {
    const attendeeId = Number(req.user?.id);

    const result = await bookingService.getUserBookingsFromDB(attendeeId);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const attendeeId = Number(req.user?.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }
    const result = await bookingService.cancelBookingFromDB(
      bookingId,
      attendeeId
    );
    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });

  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};


export const bookingController = {
  bookEvent,
  getUserBookings,
  cancelBooking
};
