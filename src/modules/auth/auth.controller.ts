import type { NextFunction, Request, Response } from "express";
import { userAuthService } from "./auth.service.ts";

const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await userAuthService.createUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

const signInUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body ?? {};
    const result = await userAuthService.loginUserIntoDB(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const userAuthController = {
  createUser,
  signInUser,
};
