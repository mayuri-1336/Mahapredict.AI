import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { isOfflineMode } from '../config/db.js';

const counterFilePath = path.join(process.cwd(), 'prediction_counter.json');

// Local in-memory count fallback
let localInMemoryCount = 1250; // Premium starter count

// Mongoose schema for persistent counters
const CounterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  count: { type: Number, required: true, default: 0 }
});

const Counter = mongoose.models.Counter || mongoose.model('Counter', CounterSchema);

export const getPredictionCount = async (): Promise<number> => {
  if (!isOfflineMode) {
    try {
      const counter = await Counter.findOne({ name: 'predictions' });
      if (counter) {
        return counter.count;
      }
      // Initialize if not exists in DB
      const newCounter = new Counter({ name: 'predictions', count: localInMemoryCount });
      await newCounter.save();
      return localInMemoryCount;
    } catch (err) {
      console.error('Error reading prediction count from MongoDB:', err);
    }
  }

  // Fallback to local file in offline mode
  try {
    if (fs.existsSync(counterFilePath)) {
      const data = fs.readFileSync(counterFilePath, 'utf-8');
      const json = JSON.parse(data);
      if (json && typeof json.count === 'number') {
        return json.count;
      }
    }
  } catch (err) {
    console.error('Error reading prediction counter file:', err);
  }

  return localInMemoryCount;
};

export const savePredictionCount = async (count: number): Promise<void> => {
  if (!isOfflineMode) {
    try {
      await Counter.findOneAndUpdate(
        { name: 'predictions' },
        { count },
        { upsert: true }
      );
      return;
    } catch (err) {
      console.error('Error writing prediction count to MongoDB:', err);
    }
  }

  // Fallback to local file in offline mode
  try {
    fs.writeFileSync(counterFilePath, JSON.stringify({ count }, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing prediction counter file:', err);
  }
  localInMemoryCount = count;
};

export const incrementPredictionCount = async (): Promise<number> => {
  if (!isOfflineMode) {
    try {
      const counter = await Counter.findOneAndUpdate(
        { name: 'predictions' },
        { $inc: { count: 1 } },
        { upsert: true, new: true }
      );
      return counter.count;
    } catch (err) {
      console.error('Error incrementing prediction count in MongoDB:', err);
    }
  }

  const current = await getPredictionCount();
  const next = current + 1;
  await savePredictionCount(next);
  return next;
};
