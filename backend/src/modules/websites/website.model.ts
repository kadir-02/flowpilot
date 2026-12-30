import mongoose, { Schema } from "mongoose";

export interface IWebsite {
  user: mongoose.Types.ObjectId;
  name: string;
  url: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const websiteSchema = new Schema<IWebsite>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: [true, "Website name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    url: {
      type: String,
      required: [true, "Website URL is required"],
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

websiteSchema.index({ user: 1, createdAt: -1 });

const Website = mongoose.model<IWebsite>("Website", websiteSchema);

export default Website;
