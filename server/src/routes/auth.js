import { Router } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';

const router = Router();

const isText = (value) => typeof value === 'string' && value.trim() !== '';

router.post('/register', async (req, res) => {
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
    res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (error) {
    // 11000 is MongoDB's code for "this value must be unique"
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email is already used' });
    }
    throw error;
  }
});

export default router;