import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import apiRouter from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database (attempts Mongo, falls back to offline in-memory mock mode on failure)
connectDB();

// Middlewares
app.use(cors({
  origin: '*', // Dynamic local development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Base Route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Maharashtra Engineering College Predictor API Server.',
    status: 'online',
    timestamp: new Date()
  });
});

// API Router Mount
app.use('/api', apiRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Express Error Handler:', err);
  res.status(500).json({ message: 'Internal server error happened on the API side.' });
});

// Start Server Listener
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 College Predictor Express server running on: http://localhost:${PORT}`);
  });
}

export default app;
