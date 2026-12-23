import { Router } from 'express';
import mongoose from 'mongoose';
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

// When editing, either field can be left out
const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().max(10000).optional(),
});

// Runs first for every route that has :id in it
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Note not found' });
  }
  next();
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

router.patch('/:id', async (req, res) => {
  const result = updateSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: 'Title must be 1 to 200 characters, content up to 10,000' });
  }

  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    result.data,
    { returnDocument: 'after' }
  );

  if (!note) {
    return res.status(404).json({ error: 'Note not found' });
  }

  res.json(note);
});

router.delete('/:id', async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.userId });

  if (!note) {
    return res.status(404).json({ error: 'Note not found' });
  }

  res.status(204).end();
});

export default router;