import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Notes() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="card">
      <h1>Hello, {user.name}</h1>
      <p>Your notes will appear here on Day 5.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button onClick={handleLogout}>Log out</button>
    </main>
  );
}
