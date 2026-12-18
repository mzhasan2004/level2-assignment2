import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";
import bcrypt from "bcryptjs";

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

const getAllEventsFromDB = async () => {
  const result = await pool.query(`
    SELECT * FROM events 
      `);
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
      events.*, 
      JSON_BUILD_OBJECT(
        'id', 'user.id',
        'name', 'user.name',
        'email', 'user.email'
      ) AS organizer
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

  const values = Object.values(payload);

  const setQuery = fields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");

  const result = await pool.query(
    `
    UPDATE events
    SET ${setQuery}, updated_at = NOW()
    WHERE id = $${fields.length + 1}
    RETURNING *
    `,
    [...values, id],
  );

  return result;
};

const deleteEventFromDB = async (id: string) => {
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
