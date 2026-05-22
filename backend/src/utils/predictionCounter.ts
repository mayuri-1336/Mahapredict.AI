import fs from 'fs';
import path from 'path';

const counterFilePath = path.join(process.cwd(), 'prediction_counter.json');
const INITIAL_COUNT = 0;

export const getPredictionCount = (): number => {
  try {
    if (fs.existsSync(counterFilePath)) {
      const data = fs.readFileSync(counterFilePath, 'utf-8');
      const json = JSON.parse(data);
      if (json && typeof json.count === 'number') {
        return json.count;
      }
    }
  } catch (err) {
    console.error('Error reading prediction counter:', err);
  }

  // Initialize if not found or corrupt
  savePredictionCount(INITIAL_COUNT);
  return INITIAL_COUNT;
};

export const savePredictionCount = (count: number): void => {
  try {
    fs.writeFileSync(counterFilePath, JSON.stringify({ count }, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing prediction counter:', err);
  }
};

export const incrementPredictionCount = (): number => {
  const current = getPredictionCount();
  const next = current + 1;
  savePredictionCount(next);
  return next;
};
