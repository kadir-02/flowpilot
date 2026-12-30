import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../modules/auth/auth.utils.js";
import { AppError } from "../utils/app-error.js";
import User from "../modules/users/user.model.js";
import type { AuthenticatedUser } from "../modules/auth/auth.types.js";

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

const authMiddleware = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new AppError("Invalid access token", 401);
    }

    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new AppError("Invalid or expired access token", 401);
    }

    if (!decoded.userId) {
      throw new AppError("Invalid access token", 401);
    }

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      throw new AppError("Account is unavailable", 401);
    }

    req.user = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export default authMiddleware;
