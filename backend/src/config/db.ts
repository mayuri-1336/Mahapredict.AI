import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college-predictor';

export let isOfflineMode = false;

export const connectDB = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 3000 // 3 seconds timeout
    });
    console.log('MongoDB Connected successfully!');
    isOfflineMode = false;
  } catch (err: any) {
    console.warn('\n================================================================');
    console.warn('⚠️ WARNING: Failed to connect to MongoDB database.');
    console.warn('Starting Express Server in OFFLINE MOCK MODE.');
    console.warn('The API will serve prediction results from in-memory mock data.');
    console.warn('================================================================\n');
    isOfflineMode = true;
  }
};
