import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import bookingRoutes from './routes/bookings.js';
import workerRoutes from './routes/workers.js';

dotenv.config();

const app = express();
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDirectory = path.resolve(serverDirectory, '../../client/dist');

app.use(cors({
  origin: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(clientBuildDirectory));

app.get('/', (req, res) => res.json({ name: 'CoopServe API', status: 'running', version: '1.0.0' }));
app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
}));
app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.get('*', (req, res, next) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) return next();
  if (!req.accepts('html')) return next();

  res.sendFile(path.join(clientBuildDirectory, 'index.html'), (error) => {
    if (error) next(error);
  });
});
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log('MongoDB connection unavailable:', err.message, '\nServer will still start; database endpoints require MongoDB.'));
app.listen(PORT, () => console.log(`CoopServe API listening on port ${PORT}`));
