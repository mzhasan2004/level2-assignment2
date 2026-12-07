import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();
// /api/v1/auth/login


router.post("/signup", authController.createUser);

router.post("/login",authController.loginUser)

//router.post("/login", userController.createUser);

//router.post("/refresh-token", authController.generateToken)


export const authRoute = router;
