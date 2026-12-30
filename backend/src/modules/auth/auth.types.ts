import type { Request } from "express";
import type { UserRole } from "../users/user.types.js";

export interface AuthTokenPayload {
  userId: string;
}

export interface AuthenticatedUser {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
