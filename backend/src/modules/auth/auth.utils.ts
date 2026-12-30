import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

const getAccessSecret = (): string => {
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) {
    throw new Error("JWT_ACCESS_SECRET is missing");
  }

  return secret;
};

const getRefreshSecret = (): string => {
  const secret = process.env.JWT_REFRESH_SECRET;

  if (!secret) {
    throw new Error("JWT_REFRESH_SECRET is missing");
  }

  return secret;
};

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, getAccessSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, getRefreshSecret(), {
    expiresIn: REFRESH_TOKEN_EXPIRY,
  });
};

export const verifyAccessToken = (token: string): jwt.JwtPayload => {
  const decoded = jwt.verify(token, getAccessSecret());

  if (typeof decoded === "string") {
    throw new Error("Invalid access token");
  }

  return decoded;
};

export const verifyRefreshToken = (token: string): jwt.JwtPayload => {
  const decoded = jwt.verify(token, getRefreshSecret());

  if (typeof decoded === "string") {
    throw new Error("Invalid refresh token");
  }

  return decoded;
};

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const generateRandomToken = (): string => {
  return crypto.randomBytes(32).toString("hex");
};

export const generateOTP = (): string => {
  return crypto.randomInt(100000, 1000000).toString();
};
