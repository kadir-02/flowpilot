import "dotenv/config";
import mongoose from "mongoose";

import User from "../modules/users/user.model.js";
import { hashPassword } from "../modules/auth/auth.utils.js";
import { createFreeSubscription } from "../modules/subscriptions/subscription.service.js";
import connectDatabase from "../config/database.js";

const seedAdmin = async (): Promise<void> => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Admin environment variables are missing");
    }

    if (password.length < 8) {
      throw new Error("Admin password must contain at least 8 characters");
    }

    await connectDatabase();

    const hashedPassword = await hashPassword(password);

    let admin = await User.findOne({ email });

    if (admin) {
      admin.name = name;
      admin.password = hashedPassword;
      admin.role = "admin";
      admin.isActive = true;

      await admin.save();

      console.log("Existing user promoted to admin.");
    } else {
      admin = await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
        isActive: true,
      });

      console.log("Admin account created.");
    }

    await createFreeSubscription(admin.id);

    console.log(`Admin seeded successfully: ${admin.email}`);
  } catch (error) {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void seedAdmin();
