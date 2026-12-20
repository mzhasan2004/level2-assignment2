import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import jwt, { type JwtPayload } from "jsonwebtoken";
import env from "../../config/env";

import type { IUser } from "./user.interface";

const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
  INSERT INTO users (name,email,password,role) VALUES
  ($1,$2,$3,COALESCE($4,'attendee')) RETURNING * 
    `,
    [name, email, hashPassword, role ?? null],
  );

  const { password: _, ...userWithoutPassword } = result.rows[0];
  return userWithoutPassword;
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [email],
  );

  if (user.rowCount === 0) {
    throw new Error("Invalid credentials!!");
  }

  console.log(user.rows[0]);

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error("Invalid credentials!!");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const token = jwt.sign(jwtPayload, env.jwt_secret, {
    expiresIn: env.jwt_expires_in as NonNullable<jwt.SignOptions["expiresIn"]>,
  });

  return {
    token,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    },
  };
};

export const authService = {
  createUserIntoDB,
  loginUserIntoDB,
};
