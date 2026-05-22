import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import errorHandler from './utils/errorHandler.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import userRoutes from './routes/userRoutes.js';

// ─── Load environment variables ─────────────────────────
dotenv.config();

// ─── Connect to MongoDB ─────────────────────────────────
connectDB();

// ─── Initialise Express ─────────────────────────────────
const app = express();

// ─── Middleware ──────────────────────────────────────────
app.use(cors());                 // Enable CORS for frontend
app.use(express.json());         // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ─────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);

// ─── Health check ───────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 handler ────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ─── Global error handler ───────────────────────────────
app.use(errorHandler);

// ─── Start server ───────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 TaskMind server running on port ${PORT}`);
  console.log(`   API base: http://localhost:${PORT}/api`);
});
