import mongoose, { Schema, Document } from 'mongoose';

export interface ICollege extends Document {
  name: string;
  code: string;
  location: string;
  type: string; // e.g. Govt, Private, University Dept
  autonomous: boolean;
  fees: number; // annual fees in INR
  hostelFees: number;
  placements: {
    highestPackage: number; // in LPA
    averagePackage: number; // in LPA
    placementRate: number; // in %
  };
  ranking: {
    state?: number;
    national?: number;
  };
  facilities: string[];
  logo?: string;
  image?: string;
  seatMatrix: {
    branch: string;
    intake: number;
  }[];
  rating: number;
  reviewsCount: number;
  description: string;
  website: string;
  createdAt: Date;
}

const CollegeSchema = new Schema<ICollege>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  location: { type: String, required: true }, // e.g. Pune, Mumbai
  type: { type: String, required: true },
  autonomous: { type: Boolean, default: false },
  fees: { type: Number, required: true },
  hostelFees: { type: Number, default: 0 },
  placements: {
    highestPackage: { type: Number, default: 0 },
    averagePackage: { type: Number, default: 0 },
    placementRate: { type: Number, default: 0 },
  },
  ranking: {
    state: { type: Number },
    national: { type: Number },
  },
  facilities: [{ type: String }],
  logo: { type: String },
  image: { type: String },
  seatMatrix: [{
    branch: { type: String, required: true },
    intake: { type: Number, required: true },
  }],
  rating: { type: Number, default: 4.0 },
  reviewsCount: { type: Number, default: 0 },
  description: { type: String, default: '' },
  website: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.College || mongoose.model<ICollege>('College', CollegeSchema);
