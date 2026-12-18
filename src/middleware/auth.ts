import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
//import config from "../config/db";
import { pool } from "../config/db";
import type { Role } from "../types";
import env from "../config/env";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : req.headers.authorization;

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Missing or invalid token",
        });
      }

      let decoded: JwtPayload;

      try {
        decoded = jwt.verify(token, env.jwt_secret) as JwtPayload;
      } catch (error) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired token",
        });
      }

      const result = await pool.query(
        `SELECT id, role FROM users WHERE id = $1`,
        [decoded.id],
      );

      if (result.rowCount === 0) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const user = result.rows[0];

      if (roles.length && !roles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "User is not an organizer",
        });
      }

      req.user = {
        id: user.id,
        role: user.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;

/*const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // console.log(roles); ["admin"]
      // 1-> Check if the token exists
      // 2-> Verify Token
      // 3-> Check if the user exists
      // 4-> Is the user status Active

      //console.log(req.headers.authorization);
      const token = req.headers.authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!!",
        });
      }
      const decode = jwt.verify(token as string, env.jwt_secret) as JwtPayload;
      // console.log(decode);

      const user = await pool.query(
        `
    SELECT * FROM users WHERE email=$1
    `,
        [decode.email],
      );
      //   console.log(user.rows[0]);
      if (user.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found!!",
        });
      }
      if (!user.rows[0].is_active) {
        return res.status(403).json({
          success: false,
          message: "Forbidden!!",
        });
      }

      // roles = ["admin", "agent", "user"]
      // user.role = "admin"
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access!!",
        });
      }

      //console.log(req);  req : { body : ""}
      req.user = decode;
      //console.log(req);  req : { body : "", user : ""}

      next();
    } catch (error) {
      next(error);
    }
  };
};*/
