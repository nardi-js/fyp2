import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import skillRoutes from './routes/skill.js';
import missionRoutes from './routes/mission.js';
import jobRoutes from './routes/job.js';
import logger from './utils/logger.js';

// Import models to register schemas
import './models/User.js';
import './models/Skill.js';
import './models/Mission.js';
import './models/UserMission.js';
import './models/Achievement.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillquest')
  .then(() => logger.success('MongoDB connected'))
  .catch(err => logger.error('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/jobs', jobRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Skill Quest API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.success(`Server running on port ${PORT}`);
});
