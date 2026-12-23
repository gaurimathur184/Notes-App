import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Notes from './pages/Notes.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  const { user, loading } = useAuth();

  // Wait for the answer from /me, so the login page doesn't flash on refresh
  if (loading) return <p className="loading">Loading...</p>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/notes" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/notes" replace /> : <Register />} />
      <Route path="/notes" element={user ? <Notes /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/notes" replace />} />
    </Routes>
  );
}
