import mongoose, { Schema, Model, Types } from "mongoose";

export interface StayImage {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface BlockedRange {
  start: Date;
  end: Date;
  reason?: string;
}

export interface IStay {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  ownerId: Types.ObjectId;
  images: StayImage[];
  price: number;
  fees: {
    cleaningFee: number;
    extraGuestFee: number;
    baseGuests: number;
  };
  capacity: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  location: string;
  rules: string[];
  minNights: number;
  blockedDates: BlockedRange[];
  published: boolean;
  featured: boolean;
  rating: {
    average: number;
    count: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const StaySchema = new Schema<IStay>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
        alt: { type: String },
      },
    ],
    price: { type: Number, required: true, min: 0 },
    fees: {
      cleaningFee: { type: Number, default: 0, min: 0 },
      extraGuestFee: { type: Number, default: 0, min: 0 },
      baseGuests: { type: Number, default: 2, min: 1 },
    },
    capacity: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, required: true, min: 0 },
    beds: { type: Number, required: true, min: 1 },
    bathrooms: { type: Number, required: true, min: 1 },
    amenities: [{ type: String, trim: true }],
    location: { type: String, required: true, default: "Jaipur, Rajasthan, India" },
    rules: [{ type: String, trim: true }],
    minNights: { type: Number, default: 1, min: 1 },
    blockedDates: [
      {
        start: { type: Date, required: true },
        end: { type: Date, required: true },
        reason: { type: String, trim: true },
      },
    ],
    published: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
    rating: {
      average: { type: Number, default: 4.9, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true }
);

export const Stay: Model<IStay> =
  mongoose.models.Stay ?? mongoose.model<IStay>("Stay", StaySchema);
