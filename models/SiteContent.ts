import mongoose, { Schema, Model, Types } from "mongoose";

export interface ISiteContent {
  _id: Types.ObjectId;
  key: string;
  value: Record<string, unknown>;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SiteContentSchema = new Schema<ISiteContent>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const SiteContent: Model<ISiteContent> =
  mongoose.models.SiteContent ?? mongoose.model<ISiteContent>("SiteContent", SiteContentSchema);
