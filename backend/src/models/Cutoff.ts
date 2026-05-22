import mongoose, { Schema, Document } from 'mongoose';

export interface ICutoff extends Document {
  collegeId: mongoose.Types.ObjectId;
  collegeName: string;
  branch: string;
  category: string; // OPEN, OBC, SC, ST, NT, EWS, TFWS, etc.
  seatType: string; // GOPENH, GOPENO, LOPENH, LOPENO, EWS, TFWS, etc.
  percentile: number;
  rank: number;
  round: number; // 1, 2, 3
  year: number; // 2023, 2024, 2025
  examType: 'MHT-CET' | 'JEE';
  createdAt: Date;
}

const CutoffSchema = new Schema<ICutoff>({
  collegeId: { type: Schema.Types.ObjectId, ref: 'College', required: true },
  collegeName: { type: String, required: true },
  branch: { type: String, required: true },
  category: { type: String, required: true },
  seatType: { type: String, required: true },
  percentile: { type: Number, required: true },
  rank: { type: Number, required: true },
  round: { type: Number, required: true },
  year: { type: Number, required: true },
  examType: { type: String, enum: ['MHT-CET', 'JEE'], required: true },
  createdAt: { type: Date, default: Date.now },
});

// Indexing for faster predictor queries
CutoffSchema.index({ percentile: 1, examType: 1, category: 1, round: 1 });

export default mongoose.models.Cutoff || mongoose.model<ICutoff>('Cutoff', CutoffSchema);
