// server/index.js
// Express + Socket.io server - Main entry point
// Now with modular architecture

import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';

// Database
import { db } from './db/database.js';

// Mock data generator
import { DroneDetectionGenerator } from './mockData/generator.js';

// Middleware
import { createRateLimiter, securityHeaders, createCorsOptions } from './middleware/index.js';

// Routes
import { createApiRouter } from './routes/index.js';

// Socket handlers
import { initializeSocketHandlers, ensureStarLayout } from './sockets/index.js';

// Services
import { startPeriodicTasks, initializeSeedData, notificationService } from './services/index.js';

// ===========================================
// Configuration
// ===========================================

const PORT = process.env.PORT || 4000;
const isProduction = process.env.NODE_ENV === 'production';

// Parse allowed origins from environment or use defaults
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:3000'];

// Rate limiting configuration
const RATE_LIMIT_WINDOW = parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000;
const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100;

// ===========================================
// Application Setup
// ===========================================

const app = express();
const server = http.createServer(app);
const corsOptions = createCorsOptions(allowedOrigins);

// Socket.io server
const io = new Server(server, { cors: corsOptions });

// ===========================================
// Middleware Stack
// ===========================================

app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));
app.use(securityHeaders(isProduction));
app.use(createRateLimiter(RATE_LIMIT_WINDOW, RATE_LIMIT_MAX));

// ===========================================
// Routes
// ===========================================

// Health check (public)
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: '2.1.0', // Added AI Advisor and Notifications
  });
});

// Mount all API routes (pass io for gateway real-time broadcasts)
app.use('/api', createApiRouter(io));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ===========================================
// Server Initialization
// ===========================================

let detectionGenerator;
let periodicTasks;

async function startServer() {
  try {
    console.log('🚀 Starting Drone Defense System server...');

    // Initialize database
    await db.init();
    console.log('✅ Database initialized');

    // Initialize detection generator
    detectionGenerator = new DroneDetectionGenerator();

    // Seed initial data if needed
    await initializeSeedData(detectionGenerator);
    console.log('✅ Seed data checked');

    // Initialize WebSocket handlers
    initializeSocketHandlers(io);
    console.log('✅ WebSocket handlers initialized');

    // Initialize notification service with Socket.io
    notificationService.initialize(io);
    console.log('✅ Notification service initialized');

    // Ensure star layout for stations
    await ensureStarLayout(io);

    // Start periodic background tasks
    periodicTasks = startPeriodicTasks(io, detectionGenerator);

    // Start listening
    server.listen(PORT, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════════════╗');
      console.log('║       DRONE DEFENSE SYSTEM - SERVER              ║');
      console.log('╠══════════════════════════════════════════════════╣');
      console.log(`║  🌐 HTTP:      http://localhost:${PORT}             ║`);
      console.log(`║  🔌 WebSocket: ws://localhost:${PORT}               ║`);
      console.log(`║  📊 Mode:      ${isProduction ? 'Production' : 'Development'}                   ║`);
      console.log('╚══════════════════════════════════════════════════╝');
      console.log('');
    });

    // Error handling
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error('   Please stop the other server or use a different port.');
      } else {
        console.error('❌ Server error:', error);
      }
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  if (periodicTasks) periodicTasks.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, shutting down gracefully...');
  if (periodicTasks) periodicTasks.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Start the server
startServer();
