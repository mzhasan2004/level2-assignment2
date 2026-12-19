import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user!.id,
    );
    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully!",
      data: result,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error?.message,
    });
  }
};

const getAllBookingsForUser = async (req: Request, res: Response) => {
  console.log("From Controller", req.user);
  try {
    const result = await bookingService.getAllBookingsFromDB(req.user!.id);

    // console.log(result);
    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully!",
      data: result.rows,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message,
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  console.log("From Controller", req.user);
  try {
    const attendee_id = req.user?.id;

    if (!attendee_id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const { id } = req.params;
    const result = await bookingService.cancelBookingFromDB(
      id as string,
      attendee_id,
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error?.message,
    });
  }
};

export const bookingController = {
  createBooking,
  getAllBookingsForUser,
  cancelBooking,
};
