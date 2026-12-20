import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sencResponse";

const createUser = async (req: Request, res: Response) => {
  console.log(req.body);

  try {
    const result = await authService.createUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      //data: result.rows[0],
      data: result,
    });
  } catch (error: unknown) {
    const returnedError = error as {
      code?: string;
      constraint?: string;
    };

    console.log(error);
    console.log(returnedError);

    if (
      returnedError.code === "23505" &&
      returnedError.constraint === "users_email_key"
    ) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    } else {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Something went wrong",
      });
    }
  }
};

const loginUser = async (req: Request, res: Response) => {
  console.log(req.body);

  try {
    const result = await authService.loginUserIntoDB(req.body);
    console.log(result);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful!",
      data: result,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message == "Invalid credentials!!") {
      sendResponse(res, {
        statusCode: 401,
        success: false,
        message: "Invalid email or password",
      });
    } else {
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message:
          error instanceof Error ? error.message : "Something went wrong",
      });
    }
  }
};

export const authController = {
  createUser,
  loginUser,
};
