import type { Request, Response } from "express";
import { userAuthService } from "./auth.service.ts";

const createUser = async (req: Request, res: Response) => {
  try {
    // const { email, password } = req.body;

    const result = await userAuthService.createUserIntoDB(req.body);

    delete result.rows[0].password;

    res.status(201).json({
      success: true,
      message: "User is created!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const signInUser = async (req: Request, res: Response) => {
  const result = await userAuthService.loginUserIntoDB(
    req.body.email,
    req.body.password,
  );
  try {
    res.status(200).json({
      success: true,
      message: "User logged in successfully!",
      data: result,
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const userAuthController = {
  createUser,
  signInUser,
};
