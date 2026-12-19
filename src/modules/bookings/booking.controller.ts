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

export const bookingController = {
  createBooking,
  getAllBookingsForUser,
};
