import crypto from "node:crypto";
import User from "../users/user.model.js";
import RefreshToken from "../../models/refresh-token.model.js";
import { AppError } from "../../utils/app-error.js";
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  hashPassword,
  hashToken,
  verifyRefreshToken,
} from "./auth.utils.js";
import type { TokenPair } from "./auth.types.js";
import PasswordResetOTP from "./password-reset-otp.model.js";
import { generateOTP } from "./auth.utils.js";
import { createFreeSubscription } from "../subscriptions/subscription.service.js";
import { sendEmail } from "../email/email.service.js";
import {
  welcomeEmailTemplate,
  passwordResetEmailTemplate,
} from "../email/email.templates.js";

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

const createTokenPair = (userId: string): TokenPair => ({
  accessToken: generateAccessToken(userId),
  refreshToken: generateRefreshToken(userId),
});

const saveRefreshToken = async (
  userId: string,
  refreshToken: string,
  family: string,
): Promise<void> => {
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  );

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(refreshToken),
    family,
    expiresAt,
  });
};

export const registerUser = async (input: {
  name: string;
  email: string;
  password: string;
}): Promise<{
  user: { id: string; name: string; email: string; role: string };
  tokens: TokenPair;
}> => {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2 || name.length > 50) {
    throw new AppError("Name must be between 2 and 50 characters", 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }

  if (input.password.length < 8) {
    throw new AppError("Password must contain at least 8 characters", 400);
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  const hashedPassword: string = await hashPassword(input.password);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });
  await createFreeSubscription(user.id);
  try {
    const email = welcomeEmailTemplate(user.name);

    await sendEmail({
      to: user.email,
      ...email,
    });
  } catch (error) {
    console.error("Welcome email failed:", error);
  }
  const tokens = createTokenPair(user.id);
  const family = crypto.randomUUID();

  await saveRefreshToken(user.id, tokens.refreshToken, family);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    tokens,
  };
};

export const loginUser = async (input: {
  email: string;
  password: string;
}): Promise<{
  user: { id: string; name: string; email: string; role: string };
  tokens: TokenPair;
}> => {
  const email = input.email.trim().toLowerCase();

  if (!email || !input.password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await comparePassword(input.password, user.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been disabled", 403);
  }

  const tokens = createTokenPair(user.id);
  const family = crypto.randomUUID();

  await saveRefreshToken(user.id, tokens.refreshToken, family);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    tokens,
  };
};

export const refreshUserSession = async (
  refreshToken: string,
): Promise<TokenPair> => {
  if (!refreshToken) {
    throw new AppError("Refresh token is required", 400);
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const tokenHash = hashToken(refreshToken);

  const existingToken = await RefreshToken.findOne({ tokenHash });

  if (!existingToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (existingToken.revokedAt || existingToken.replacedByTokenHash) {
    await RefreshToken.updateMany(
      { family: existingToken.family, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );

    throw new AppError(
      "Refresh token reuse detected. Please log in again.",
      401,
    );
  }

  if (existingToken.expiresAt <= new Date()) {
    throw new AppError("Refresh token has expired", 401);
  }

  if (existingToken.user.toString() !== decoded.userId) {
    throw new AppError("Invalid refresh token", 401);
  }

  const user = await User.findById(decoded.userId);

  if (!user || !user.isActive) {
    throw new AppError("Account is unavailable", 401);
  }

  const newTokens = createTokenPair(user.id);
  const newTokenHash = hashToken(newTokens.refreshToken);
  const now = new Date();

  const revokedToken = await RefreshToken.findOneAndUpdate(
    {
      _id: existingToken._id,
      revokedAt: null,
      replacedByTokenHash: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        revokedAt: now,
        replacedByTokenHash: newTokenHash,
      },
    },
    { returnDocument: "after" },
  );

  if (!revokedToken) {
    await RefreshToken.updateMany(
      { family: existingToken.family, revokedAt: null },
      { $set: { revokedAt: now } },
    );

    throw new AppError("Refresh token is no longer valid", 401);
  }

  await saveRefreshToken(user.id, newTokens.refreshToken, existingToken.family);

  return newTokens;
};

export const logoutUser = async (refreshToken: string): Promise<void> => {
  if (!refreshToken) {
    throw new AppError("Refresh token is required", 400);
  }

  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const tokenHash = hashToken(refreshToken);

  const existingToken = await RefreshToken.findOne({ tokenHash });

  if (!existingToken) {
    throw new AppError("Refresh token not found", 404);
  }

  if (existingToken.user.toString() !== decoded.userId) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (existingToken.revokedAt) {
    return;
  }

  await RefreshToken.updateOne(
    {
      _id: existingToken._id,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );
};

export const forgotPassword = async (emailInput: string): Promise<void> => {
  const email = emailInput?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }

  const user = await User.findOne({ email, isActive: true });

  if (!user) return;

  const now = new Date();

  const existingOTP = await PasswordResetOTP.findOne({
    user: user._id,
  });

  if (existingOTP && existingOTP.resendAfter > now) {
    return;
  }

  if (existingOTP) {
    await existingOTP.deleteOne();
  }

  const otp = generateOTP();
  const otpHash = await hashPassword(otp);

  await PasswordResetOTP.create({
    user: user._id,
    otpHash,
    expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
    attempts: 0,
    resendAfter: new Date(now.getTime() + 60 * 1000),
  });

  const emailContent = passwordResetEmailTemplate(user.name, otp);

  await sendEmail({
    to: user.email,
    ...emailContent,
  });
};

export const verifyPasswordResetOTP = async (
  emailInput: string,
  otp: string,
): Promise<{ resetToken: string }> => {
  const email = emailInput?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Invalid email or OTP", 400);
  }

  if (!/^\d{6}$/.test(otp || "")) {
    throw new AppError("Invalid email or OTP", 400);
  }

  const user = await User.findOne({ email, isActive: true });

  if (!user) {
    throw new AppError("Invalid email or OTP", 400);
  }

  const otpRecord = await PasswordResetOTP.findOne({
    user: user._id,
    consumedAt: null,
    verifiedAt: null,
  });

  if (!otpRecord || otpRecord.expiresAt <= new Date()) {
    throw new AppError("OTP is invalid or expired", 400);
  }

  if (otpRecord.attempts >= 5) {
    await otpRecord.deleteOne();
    throw new AppError(
      "Maximum OTP attempts exceeded. Request a new OTP.",
      429,
    );
  }

  const isValidOTP = await comparePassword(otp, otpRecord.otpHash);

  if (!isValidOTP) {
    otpRecord.attempts += 1;
    await otpRecord.save();

    if (otpRecord.attempts >= 5) {
      await otpRecord.deleteOne();
      throw new AppError(
        "Maximum OTP attempts exceeded. Request a new OTP.",
        429,
      );
    }

    throw new AppError("Invalid email or OTP", 400);
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  otpRecord.verifiedAt = new Date();
  otpRecord.resetTokenHash = hashToken(resetToken);
  otpRecord.resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await otpRecord.save();

  return { resetToken };
};

export const resetPassword = async (
  emailInput: string,
  resetToken: string,
  newPassword: string,
): Promise<void> => {
  const email = emailInput?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Invalid password reset request", 400);
  }

  if (!resetToken || !newPassword || newPassword.length < 8) {
    throw new AppError(
      "Reset token and a password of at least 8 characters are required",
      400,
    );
  }

  const user = await User.findOne({ email, isActive: true });

  if (!user) {
    throw new AppError("Invalid password reset request", 400);
  }

  const otpRecord = await PasswordResetOTP.findOne({
    user: user._id,
    verifiedAt: { $ne: null },
    consumedAt: null,
  });

  if (
    !otpRecord ||
    !otpRecord.resetTokenHash ||
    !otpRecord.resetTokenExpiresAt ||
    otpRecord.resetTokenExpiresAt <= new Date()
  ) {
    throw new AppError("Reset token is invalid or expired", 400);
  }

  const suppliedTokenHash = hashToken(resetToken);

  if (suppliedTokenHash !== otpRecord.resetTokenHash) {
    throw new AppError("Invalid password reset request", 400);
  }

  const hashedPassword = await hashPassword(newPassword);
  const now = new Date();

  const consumedRecord = await PasswordResetOTP.findOneAndUpdate(
    {
      _id: otpRecord._id,
      consumedAt: null,
      resetTokenHash: suppliedTokenHash,
      resetTokenExpiresAt: { $gt: now },
    },
    {
      $set: {
        consumedAt: now,
      },
    },
    { returnDocument: "after" },
  );

  if (!consumedRecord) {
    throw new AppError("Reset token is invalid or expired", 400);
  }

  user.password = hashedPassword;
  await user.save();

  await RefreshToken.updateMany(
    {
      user: user._id,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: now,
      },
    },
  );
};
