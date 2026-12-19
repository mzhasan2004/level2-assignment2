import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizer_id: number) => {
  //   console.log(req.body);
  const { title, description, category, date, location, total_seats, price } =
    payload;
  //   console.log(title);

  const result = await pool.query(
    `
  INSERT INTO events (title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price, organizer_id) VALUES
  ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING * 
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ],
  );

  // console.log(result);
  //delete result.rows[0].password;
  //return result;

  const event = result.rows[0];
  return event;
};

/*const getAllEventsFromDB = async () => {
  const result = await pool.query(`
    SELECT * FROM events 
      `);
  return result;
};*/

const getAllEventsFromDB = async (search?: string) => {
  const result = await pool.query(
    `
    SELECT * FROM events 
    WHERE
      title ILIKE $1
      OR description ILIKE $1
    ORDER BY created_at DESC
      `,
    [`%${search || ""}%`],
  );
  return result;
};

const getSingleEventFromDB = async (id: string) => {
  /*const result = await pool.query(
    `
    SELECT * FROM events WHERE id=$1  
      `,
    [id],
  );*/

  const result = await pool.query(
    `
    SELECT 
      events.id, 
      events.title,
      events.description,
      events.category,
      events.date,
      events.location,
      events.total_seats,
      events.available_seats,
      events.price,
      events.organizer_id,
      JSON_BUILD_OBJECT(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer,
      events.created_at,
      events.updated_at
    FROM events 
    JOIN users 
      on events.organizer_id = users.id 
    WHERE events.id=$1  
      `,
    [id],
  );

  return result;
};

const updateEventFromDB = async (
  payload: any,
  id: string,
  organizer_id: number,
) => {
  const event = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [id],
  );

  if (event.rowCount === 0) {
    const error: any = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  if (event.rows[0].organizer_id !== organizer_id) {
    const error: any = new Error("You are not authorized");
    error.statusCode = 403;
    throw error;
  }

  const fields = Object.keys(payload);

  if (fields.length === 0) {
    const error: any = new Error("Request body cannot be empty");
    error.statusCode = 400;
    throw error;
  }

  const values = Object.values(payload);

  /*const setQuery = fields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");*/

  const setQuery = fields.map((field, index) => `${field} = $${index + 1}`);

  // Recalculate seats only when total_seats is supplied
  if (Object.hasOwn(payload, "total_seats")) {
    const total_seats = Number(payload.total_seats);

    if (!Number.isInteger(total_seats) || total_seats <= 0) {
      const error: any = new Error("Invalid total_seats");
      error.statusCode = 400;
      throw error;
    }

    const soldResult = await pool.query(
      `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      `,
      [id],
    );

    const sold = Number(soldResult.rows[0].sold);
    const available_seats = total_seats - sold;

    if (available_seats < 0) {
      const error: any = new Error(
        "Total seats cannot be less than tickets already sold",
      );
      error.statusCode = 400;
      throw error;
    }

    values.push(available_seats);
    setQuery.push(`available_seats = $${values.length}`);
  }

  setQuery.push("updated_at = NOW()");
  values.push(id);

  const result = await pool.query(
    `
    UPDATE events
    SET ${setQuery.join(", ")}
    WHERE id = $${values.length}
    RETURNING *
    `,
    values,
  );

  /*const result = await pool.query(
    `
    UPDATE events
    SET ${setQuery}, updated_at = NOW()
    WHERE id = $${fields.length + 1}
    RETURNING *
    `,
    [...values, id],
  );*/

  return result;
};

const deleteEventFromDB = async (id: string, organizer_id: number) => {
  const event = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [id],
  );

  if (event.rowCount === 0) {
    const error: any = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  if (event.rows[0].organizer_id !== organizer_id) {
    const error: any = new Error("You are not authorized");
    error.statusCode = 403;
    throw error;
  }

  const booking = await pool.query(
    `SELECT id FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'
     LIMIT 1`,
    [id],
  );

  if ((booking.rowCount ?? 0) > 0) {
    const error: any = new Error(
      "Cannot delete event because confirmed bookings exist",
    );
    error.statusCode = 400;
    throw error;
  }

  const result = await pool.query(
    `
    DELETE FROM events WHERE id=$1  
      `,
    [id],
  );

  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};
