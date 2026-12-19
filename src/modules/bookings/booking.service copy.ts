import { pool } from "../../config/db";
import type { IBooking } from "./booking.interface";

const createBookingIntoDB = async (payload: IBooking, organizer_id: number) => {
  const { event_id, tickets_booked } = payload;
  //   console.log(title);

  const event_price = await pool.query(
    `SELECT price FROM events
     WHERE event_id = $1
     LIMIT 1`,
    [event_id],
  );

  const result = await pool.query(
    `
  INSERT INTO events (title,
    event_id,
    attendee_id,
    tickets_booked,
    total_price,
    status
    ) VALUES
  ($1 ,$2 ,$3 , $4, $5) RETURNING * 
    `,
    [
      event_id,
      organizer_id,
      tickets_booked,
      tickets_booked * event_price.rows[0].price,
      "confirmed",
    ],
  );

  // console.log(result);
  //delete result.rows[0].password;
  //return result;

  const event = result.rows[0];
  return event;
};

export const bookingService = {
  createBookingIntoDB,
};
