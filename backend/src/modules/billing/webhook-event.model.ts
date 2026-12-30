import { Schema, model } from "mongoose";

export interface IWebhookEvent {
  eventId: string;
  event: string;
  processedAt: Date;
}

const webhookEventSchema = new Schema<IWebhookEvent>(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
    },
    event: {
      type: String,
      required: true,
    },
    processedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const WebhookEvent = model<IWebhookEvent>("WebhookEvent", webhookEventSchema);

export default WebhookEvent;
