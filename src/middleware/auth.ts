import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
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
