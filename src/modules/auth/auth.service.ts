import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import jwt, { type JwtPayload } from "jsonwebtoken";
//import config from "../../config/env";
import env from "../../config/env";


import type { IUser } from "./user.interface";


const createUserIntoDB = async (payload: IUser) => {

  //   console.log(req.body);
  const { name, email, password, role } = payload;
  //   console.log(password);

  const hashPassword = await bcrypt.hash(password, 10);
  // console.log(hashPassword);

  const result = await pool.query(
    `
  INSERT INTO users (name,email,password,role) VALUES
  ($1,$2,$3,COALESCE($4,'attendee')) RETURNING * 
    `,
    [name, email, hashPassword, role ?? null],
  );

  // console.log(result);
  //delete result.rows[0].password;
  //return result;

  const { password: _, ...userWithoutPassword } = result.rows[0];
  return userWithoutPassword;
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  // Check if the user exist -> Done
  // Check if the password match -> Done
  // Check the user status -> Done
  // If pass all then generate jwt token -> Done

  const { email, password } = payload;

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [email],
  );
  //   console.log(user.rows[0]);
  if (user.rowCount === 0) {
    throw new Error("Invalid credentials!!");
  }

  console.log(user.rows[0]);

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error("Invalid credentials!!");
  }
  
  //  console.log(user.rows[0].is_Active);
  /*if (!user.rows[0].is_active) {
    throw new Error("Access denied!!");
  }*/

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const token = jwt.sign(jwtPayload, env.jwt_secret, {
    //expiresIn: env.jwt_expires_in as jwt.SignOptions["expiresIn"],
    expiresIn: env.jwt_expires_in as NonNullable<jwt.SignOptions["expiresIn"]>,
  });

  /*const refreshToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "10d",
  });*/

  return { token, user: {
    id: user.rows[0].id,
    name: user.rows[0].name, 
    email: user.rows[0].email,
    role: user.rows[0].role,
  },
};
}

/*const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized access!!");
  }
  const decode = jwt.verify(
    token as string,
    config.jwt_secret,
  ) as JwtPayload;
  // console.log(decode);

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
    `,
    [decode.email],
  );
  //   console.log(user.rows[0]);
  if (user.rowCount === 0) {
    throw new Error("User not found!!");
  }
  if (!user.rows[0].is_active) {
    throw new Error("Forbidden!!");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1h",
  });

  return { accessToken };
};*/

export const authService = {
  createUserIntoDB,
  loginUserIntoDB,
  //generateAccessToken,
};
