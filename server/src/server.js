 import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { clerkMiddleware } from '@clerk/express';

import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';

const app = express();

const PORT = process.env.PORT || 5000;

// Trust proxy (useful for cloud deployments)
app.set('trust proxy', 1);

// 1. Security headers
app.use(helmet());

// 2. CORS configuration
const allowedOrigins = [
  process.env.CLIENT_URL?.trim().replace(/\/+$/, ''),
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175'
].filter(Boolean);

console.log('Allowed CORS origins:', allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error('Blocked CORS origin:', origin);
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// 3. Parse JSON requests
app.use(express.json({ limit: '1mb' }));

// 4. HTTP request logging
app.use(morgan('dev'));

// 5. Initialize Clerk authentication
app.use(clerkMiddleware());

// 6. API rate limiting
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// 7. Health check (public)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'mock-interview-api'
  });
});

// 8. API routes
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);

// 9. 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

// 10. Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
});

// 11. Connect database and start server
async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`API listening on port ${PORT}`);
      console.log('Clerk middleware initialized');
    });
  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
}

startServer();