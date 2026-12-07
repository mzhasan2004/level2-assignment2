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
        message: "Email already rgistered",
      });
    } else {
      res.status(400).json({
        success: false,
        //message: error?.message,
        message:
          error instanceof Error ? error.message : "Something went wrong",
        error: error,
      });
    }
  }
};

const loginUser = async (req: Request, res: Response) => {
  console.log(req.body);

  try {
    const result = await authService.loginUserIntoDB(req.body);
    console.log(result);

    //const { refreshToken } = result;

    /*res.cookie("refreshToken", refreshToken, {
      secure: false, // http -> false , https -> true / In Production -> true
      httpOnly: true, // Prevent XSS attack
      sameSite: "lax", // "none" , "strict", "lax" -> CSRF
      // maxAge
      path: "/",
      domain: "localhost", // .example.com
    });*/

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful!",
      data: result,
    });
  } catch (error: unknown) {
    //catch (error: any) {
    if (error instanceof Error && error.message == "Invalid credentials!!") {
      sendResponse(res, {
        //statusCode: 500,
        statusCode: 401,
        success: false,
        //message: error?.message,
        message: "Invalid email or password",
        error: error,
      });
    } else {
      sendResponse(res, {
        //statusCode: 500,
        statusCode: 400,
        success: false,
        //message: error?.message,
        message:
          error instanceof Error ? error.message : "Something went wrong",
        error: error,
      });
    }
  }
};

/*const generateToken = async (req: Request, res: Response) => {
  try {
    // console.log(req.cookies.refreshToken);
    const result = await authService.generateAccessToken(
      req.cookies.refreshToken,
    );

    res.status(200).json({
      success: true,
      message: "Access token generated successfully!",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};*/

export const authController = {
  createUser,
  loginUser,
  //generateToken,
};
