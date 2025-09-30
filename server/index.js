import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import questionSetRoutes from './routes/questionSet.js';
import resumeRoutes from './routes/resume.js';
import candidateRoutes from './routes/candidate.js';
import sessionRoutes from './routes/session.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});

app.use(cors());
app.use(express.json());
app.use(limiter);

app.use('/api', questionSetRoutes);
app.use('/api', resumeRoutes);
app.use('/api', candidateRoutes);
app.use('/api', sessionRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);

  if (err.message === 'File too large') {
    return res.status(400).json({ error: 'File size exceeds 5MB limit' });
  }

  if (err.message.includes('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

export default app;