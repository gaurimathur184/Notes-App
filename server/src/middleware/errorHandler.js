// Express knows this is an error handler because it has four parameters
export default function errorHandler(err, req, res, next) {
  // For example, JSON with a missing quote or bracket
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Invalid request' });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}