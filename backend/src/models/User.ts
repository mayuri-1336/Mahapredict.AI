import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  cetPercentile?: number;
  jeePercentile?: number;
  category: string;
  gender: string;
  homeUniversity: string;
  tfws: boolean;
  ews: boolean;
  minority: boolean;
  savedColleges: mongoose.Types.ObjectId[];
  role: 'user' | 'admin';
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  cetPercentile: { type: Number, default: null },
  jeePercentile: { type: Number, default: null },
  category: { type: String, default: 'OPEN' },
  gender: { type: String, default: 'Male' },
  homeUniversity: { type: String, default: 'Pune' }, // E.g., Pune (SPPU), Mumbai (MU)
  tfws: { type: Boolean, default: false },
  ews: { type: Boolean, default: false },
  minority: { type: Boolean, default: false },
  savedColleges: [{ type: Schema.Types.ObjectId, ref: 'College' }],
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
