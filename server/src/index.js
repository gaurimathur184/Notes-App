import mongoose from 'mongoose';
import app from './app.js';

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is missing. Add it to server/.env');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Add it to server/.env');
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server running at http://localhost:${port}`);
});