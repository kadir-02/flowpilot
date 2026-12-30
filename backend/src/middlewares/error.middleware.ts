import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/app-error.js";
import { sendError } from "../utils/api-response.js";

const errorMiddleware = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(error);

  if (error instanceof AppError) {
    sendError(res, error.message, error.statusCode);
    return;
  }

  sendError(res, "Internal server error", 500);
};

export default errorMiddleware;
