import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import messageRoutes from './routes/messages.js';
import userRoutes from './routes/users.js';
import concurrencyRoutes from './routes/concurrency.js';
import performanceRoutes from './routes/performance.js';
import { performanceLogger } from './middleware/performanceLogger.js';

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' })); // Support large audio files
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use(performanceLogger);

// Routes
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);
app.use('/api/concurrency', concurrencyRoutes);
app.use('/api/performance', performanceRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'API Gateway' });
});

// Start server
app.listen(PORT, () => {
  console.log(`API Gateway running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST /api/messages/text');
  console.log('  POST /api/messages/audio');
  console.log('  POST /api/users/language');
  console.log('  GET  /api/messages/history');
  console.log('  POST /api/concurrency/demo');
  console.log('  GET  /api/performance/comparison');
  console.log('  GET  /api/performance/metrics');
});

