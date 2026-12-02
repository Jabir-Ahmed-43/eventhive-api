import type { Request, Response } from "express";
import { userAuthService } from "./auth.service.ts";

const createUser = async (req: Request, res: Response) => {
  try {
    const result = await userAuthService.createUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User is created!",
      data: result,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error?.message || "Failed to create user",
    });
  }
};

const signInUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};
    const result = await userAuthService.loginUserIntoDB(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: error?.message || "Authentication failed",
    });
  }
};

export const userAuthController = {
  createUser,
  signInUser,
};
