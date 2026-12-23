import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: 'Too many attempts. Try again in 15 minutes' },
});

const ONE_DAY = 24 * 60 * 60 * 1000;

function setLoginCookie(res, user) {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: ONE_DAY,
  });
}

router.post('/register', loginLimiter , async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!isText(name) || !isText(email) || !isText(password)) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }
  // bcrypt only reads the first 72 bytes of a password
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Password must be 8 to 72 characters' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await User.create({ name, email, passwordHash });
    setLoginCookie(res, user);
    res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (error) {
    // 11000 is MongoDB's code for "this value must be unique"
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email is already used' });
    }
    throw error;
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordMatches) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  setLoginCookie(res, user);
  res.json({ id: user._id, name: user.name, email: user.email });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    return res.status(401).json({ error: 'Please log in' });
  }

  res.json({ id: user._id, name: user.name, email: user.email });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.status(204).end();
});

export default router;