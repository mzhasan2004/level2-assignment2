import { Router } from "express";
import auth from "../../middleware/auth";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth("organizer", "attendee"),
  bookingController.createBooking,
);

router.get(
  "/",
  auth("organizer", "attendee"),
  bookingController.getAllBookingsForUser,
);

export const bookingRoute = router;
