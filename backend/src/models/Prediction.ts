import mongoose, { Schema, Document } from 'mongoose';

export interface IPrediction extends Document {
  userId?: mongoose.Types.ObjectId;
  examType: 'MHT-CET' | 'JEE';
  percentile: number;
  category: string;
  gender: string;
  homeUniversity: string;
  results: {
    collegeId: mongoose.Types.ObjectId;
    collegeName: string;
    branch: string;
    cutoffPercentile: number;
    rank: number;
    round: number;
    year: number;
    probability: number;
    status: 'Safe' | 'Moderate' | 'Dream';
  }[];
  createdAt: Date;
}

const PredictionSchema = new Schema<IPrediction>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  examType: { type: String, enum: ['MHT-CET', 'JEE'], required: true },
  percentile: { type: Number, required: true },
  category: { type: String, required: true },
  gender: { type: String, required: true },
  homeUniversity: { type: String, required: true },
  results: [{
    collegeId: { type: Schema.Types.ObjectId, ref: 'College', required: true },
    collegeName: { type: String, required: true },
    branch: { type: String, required: true },
    cutoffPercentile: { type: Number, required: true },
    rank: { type: Number, required: true },
    round: { type: Number, required: true },
    year: { type: Number, required: true },
    probability: { type: Number, required: true },
    status: { type: String, enum: ['Safe', 'Moderate', 'Dream'], required: true },
  }],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Prediction || mongoose.model<IPrediction>('Prediction', PredictionSchema);
