import jwt from 'jsonwebtoken';

export default function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    req.userId = payload.userId;
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  next();
}