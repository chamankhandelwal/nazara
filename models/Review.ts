import mongoose, { Schema, Model, Types } from "mongoose";

export interface IReview {
  _id: Types.ObjectId;
  stayId: Types.ObjectId;
  userId?: Types.ObjectId;
  authorName: string;
  rating: number;
  comment: string;
  isPlayfulBadReview: boolean;
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    stayId: { type: Schema.Types.ObjectId, ref: "Stay", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String, required: true, trim: true, maxlength: 80 },
    rating: { type: Number, required: true, min: 0, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1200 },
    isPlayfulBadReview: { type: Boolean, default: false },
    approved: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Review: Model<IReview> =
  mongoose.models.Review ?? mongoose.model<IReview>("Review", ReviewSchema);
