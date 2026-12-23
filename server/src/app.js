import express from 'express';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import notesRoutes from './routes/notes.js';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use(errorHandler); 

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

export default app;