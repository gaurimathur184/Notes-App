import { Router } from 'express';
import { z } from 'zod';
import Note from '../models/Note.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();

// Every route below needs a logged-in user
router.use(requireAuth);

const noteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().max(10000).default(''),
});

router.get('/', async (req, res) => {
  const notes = await Note.find({ user: req.userId }).sort({ updatedAt: -1 });
  res.json(notes);
});

router.post('/', async (req, res) => {
  const result = noteSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: 'Title is required (up to 200 characters), content up to 10,000' });
  }

  const note = await Note.create({ ...result.data, user: req.userId });
  res.status(201).json(note);
});

export default router;