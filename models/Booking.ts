import mongoose, { Schema, Model, Types } from "mongoose";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface PriceBreakdown {
  nights: number;
  nightlyRate: number;
  subtotal: number;
  cleaningFee: number;
  extraGuests: number;
  extraGuestFee: number;
  total: number;
}

export interface IBooking {
  _id: Types.ObjectId;
  reference: string;
  stayId: Types.ObjectId;
  userId: Types.ObjectId;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  priceBreakdown: PriceBreakdown;
  status: BookingStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    stayId: { type: Schema.Types.ObjectId, ref: "Stay", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    guestName: { type: String, required: true, trim: true },
    guestEmail: { type: String, required: true, trim: true, lowercase: true },
    guestPhone: { type: String, required: true, trim: true },
    checkIn: { type: Date, required: true, index: true },
    checkOut: { type: Date, required: true, index: true },
    guests: { type: Number, required: true, min: 1 },
    priceBreakdown: {
      nights: { type: Number, required: true },
      nightlyRate: { type: Number, required: true },
      subtotal: { type: Number, required: true },
      cleaningFee: { type: Number, required: true },
      extraGuests: { type: Number, required: true },
      extraGuestFee: { type: Number, required: true },
      total: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
      required: true,
      index: true,
    },
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

export const Booking: Model<IBooking> =
  mongoose.models.Booking ?? mongoose.model<IBooking>("Booking", BookingSchema);
