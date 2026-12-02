import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.ts";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  if (err instanceof SyntaxError && (err as any).status === 400) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  if (err?.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "Resource already exists",
    });
  }

  if (
    err?.code === "22P02" ||
    err?.code === "23502" ||
    err?.code === "23514" ||
    err?.code === "22007"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid input data",
    });
  }

  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};
export default globalErrorHandler;
