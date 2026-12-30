import { Response } from "express";

interface ApiResponseOptions<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  options: ApiResponseOptions<T>,
) => {
  return res.status(statusCode).json({
    success: options.success,
    message: options.message,
    data: options.data ?? null,
  });
};

export const sendSuccess = <T>(
  res: Response,
  message: string,
  data: T | null = null,
  statusCode = 200,
) => {
  return sendResponse(res, statusCode, {
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res: Response,
  message: string,
  statusCode = 500,
  data: unknown = null,
) => {
  return sendResponse(res, statusCode, {
    success: false,
    message,
    data,
  });
};
