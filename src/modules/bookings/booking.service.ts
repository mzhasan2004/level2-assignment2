import { pool } from "../../config/db";
import type { IBooking } from "./booking.interface";

const createBookingIntoDB = async (payload: IBooking, attendee_id: number) => {
  const { event_id, tickets_booked } = payload;
  //   console.log(title);

  //const attendee_id = organizer_id;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event
    const eventResult = await client.query(
      `SELECT id, organizer_id, date, price, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    // 2. Organizer cannot book own event
    if (event.organizer_id === attendee_id) {
      throw Object.assign(
        new Error("Organizers cannot book their own events"),
        { statusCode: 403 },
      );
    }

    // 3. Check event date
    if (new Date(event.date).getTime() < Date.now()) {
      throw Object.assign(new Error("Event has already passed"), {
        statusCode: 400,
      });
    }

    // 4. Check available seats
    if (event.available_seats < tickets_booked) {
      throw Object.assign(new Error("Insufficient available seats"), {
        statusCode: 400,
      });
    }

    // 5. Calculate total price
    const total_price = Number(event.price) * tickets_booked;

    // 6. Decrement available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // 7. Insert booking
    const result = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [event_id, attendee_id, tickets_booked, total_price, "confirmed"],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getAllBookingsFromDB = async (id: number) => {
  /*const result = await pool.query(
    `
    SELECT * FROM events WHERE id=$1  
      `,
    [id],
  );*/

  /*const result = await pool.query(
    `
    SELECT 
      bookings.*, 
      JSON_BUILD_OBJECT(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event
    FROM bookings 
    JOIN events 
      on bookings.event_id = events.id 
    WHERE attendee_id=$1  
      `,
    [id],
  );*/

  const result = await pool.query(
    `
    SELECT
      bookings.id,
      JSON_BUILD_OBJECT(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at
    FROM bookings
    JOIN events
      ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC
    `,
    [id],
  );

  return result;
};

export const bookingService = {
  createBookingIntoDB,
  getAllBookingsFromDB,
};
