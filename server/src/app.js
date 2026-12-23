import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import notesRoutes from './routes/notes.js';

const app = express();

// The folder that "npm run build" creates in client
const clientDist = path.join(import.meta.dirname, '../../client/dist');

// How many proxies the host puts in front of us, so req.ip is the visitor's address
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 0));

app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use(express.static(clientDist));
app.get('/{*splat}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));

app.use(errorHandler); 

export default app;