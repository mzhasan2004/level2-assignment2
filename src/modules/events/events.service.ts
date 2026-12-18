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

const updateUserFromDB = async (payload: any, id: string) => {
  const { name, password, age, is_Active } = payload;

  const result = await pool.query(
    `
    UPDATE users 
    SET
    name = COALESCE($1, name),  
    password = COALESCE($2, password),
    age = COALESCE($3, age),
    is_Active = COALESCE($4, is_Active),
    updated_at = NOW() 
    WHERE id=$5 RETURNING *
      `,
    [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
  );
  return result;
};

const deleteUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
    DELETE FROM users WHERE id=$1  
      `,
    [id],
  );
  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateUserFromDB,
  deleteUserFromDB,
};
