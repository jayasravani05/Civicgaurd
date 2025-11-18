import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';

import connectDB from './config/database';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import issueRoutes from './routes/issues';
import communityRoutes from './routes/community';
import updateRoutes from './routes/updates';
import safetyRoutes from './routes/safety';
import adminRoutes from './routes/admin';
import { errorHandler } from './middleware/errorHandler';
import { setupSocketHandlers } from './config/socket';

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5177", "http://localhost:5176"],
    methods: ["GET", "POST"]
  }
});

// Connect to MongoDB
connectDB();

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5177", "http://localhost:5176"],
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(limiter);

// Serve static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve API tester page for development
if (process.env.NODE_ENV === 'development') {
  app.use('/test', express.static(path.join(__dirname, '..')));
  
  app.get('/tester', (req, res) => {
    res.sendFile(path.join(__dirname, '../api-tester.html'));
  });

  app.get('/simple-test', (req, res) => {
    res.sendFile(path.join(__dirname, '../simple-registration-test.html'));
  });
}

// Make io accessible to routes
app.set('socketio', io);

// Root route - Welcome page
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Welcome to CivicVoice API Server! 🏛️',
    version: '1.0.0',
    description: 'A comprehensive civic engagement platform backend',
    endpoints: {
      documentation: '/api',
      health: '/api/health'
    },
    links: {
      'API Documentation': `http://localhost:${process.env.PORT || 5000}/api`,
      'Health Check': `http://localhost:${process.env.PORT || 5000}/api/health`
    },
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/updates', updateRoutes);
app.use('/api/safety', safetyRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CivicVoice API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'CivicVoice API Documentation',
    version: '1.0.0',
    endpoints: {
      authentication: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'User login',
        'GET /api/auth/profile': 'Get user profile (requires auth)',
        'PUT /api/auth/profile': 'Update profile (requires auth)',
        'PUT /api/auth/change-password': 'Change password (requires auth)'
      },
      issues: {
        'GET /api/issues': 'List all issues',
        'POST /api/issues': 'Create new issue (requires auth)',
        'GET /api/issues/:id': 'Get issue details',
        'PUT /api/issues/:id': 'Update issue (requires auth)',
        'POST /api/issues/:id/vote': 'Vote on issue (requires auth)',
        'POST /api/issues/:id/comments': 'Add comment (requires auth)'
      },
      community: {
        'GET /api/community/polls': 'List polls',
        'POST /api/community/polls': 'Create poll (requires auth)',
        'POST /api/community/polls/:id/vote': 'Vote on poll (requires auth)',
        'GET /api/community/discussions': 'List discussions',
        'POST /api/community/discussions': 'Create discussion (requires auth)'
      },
      updates: {
        'GET /api/updates': 'Get updates and alerts',
        'POST /api/updates': 'Create update (admin only)',
        'GET /api/updates/emergency': 'Get emergency notifications'
      },
      safety: {
        'POST /api/safety/sos': 'Send emergency SOS',
        'GET /api/safety/helplines': 'Get helpline numbers'
      },
      admin: {
        'GET /api/admin/dashboard': 'Admin dashboard stats (admin only)',
        'GET /api/admin/users': 'Manage users (admin only)',
        'PUT /api/admin/issues/:id/status': 'Update issue status (admin only)'
      },
      other: {
        'GET /api/health': 'API health check',
        'GET /api': 'This documentation'
      }
    },
    baseUrl: `http://localhost:${process.env.PORT || 5000}/api`,
    websocket: `ws://localhost:${process.env.PORT || 5000}`,
    documentation: 'Visit the endpoints above to interact with the API'
  });
});

// 404 handler - catch all unmatched routes
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

// Setup Socket.IO handlers
setupSocketHandlers(io);

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`🚀 CivicVoice API Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api`);
  console.log(`🌐 Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});

export default app;