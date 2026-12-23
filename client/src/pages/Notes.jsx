import { useEffect, useState } from 'react';
import * as api from '../api.js';
import NoteForm from '../components/NoteForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Notes() {
  const { user, logout, sessionExpired } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  // Load the notes when the page opens, and again when the search changes
  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        const found = await api.getNotes(search);
        if (ignore) return;
        setNotes(found);
        setLoadFailed(false);
        setError('');
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) return sessionExpired();
        setLoadFailed(true);
        setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, search ? 300 : 0);

    // Runs before the next search: stop the old timer and ignore old answers
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when search changes
  }, [search]);

  // If the login has expired, go to the login page. Otherwise pass the error on.
  function checkLogin(err) {
    if (err.status === 401) sessionExpired();
    throw err;
  }

  async function handleCreate(details) {
    const note = await api.createNote(details).catch(checkLogin);
    setNotes((current) => [note, ...current]);
    setSearch(''); // show all notes, so the new one is visible
  }

  async function handleUpdate(id, details) {
    const note = await api.updateNote(id, details).catch(checkLogin);
    // The note you just changed moves to the top, as it does on the server
    setNotes((current) => [note, ...current.filter((item) => item._id !== id)]);
    setEditingId(null);
  }

  async function handleDelete(note) {
    if (!window.confirm(`Delete "${note.title}"? This can't be undone.`)) return;
    setError('');

    try {
      await api.deleteNote(note._id).catch(checkLogin);
      setNotes((current) => current.filter((item) => item._id !== note._id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogout() {
    setError('');

    try {
      await logout();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="notes">
      <header>
        <h1>{user.name}'s notes</h1>
        <button className="secondary" onClick={handleLogout}>Log out</button>
      </header>

      <NoteForm onSave={handleCreate} />

      <input
        className="search"
        type="search"
        aria-label="Search notes by title"
        placeholder="Search notes by title"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Loading your notes...</p>}
      {!loading && !loadFailed && notes.length === 0 && (
        <p>{search ? 'No notes match your search.' : 'No notes yet. Write your first one above.'}</p>
      )}

      <ul>
        {notes.map((note) => (
          <li key={note._id}>
            {editingId === note._id ? (
              <NoteForm
                note={note}
                onSave={(details) => handleUpdate(note._id, details)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <article className="note">
                <h2>{note.title}</h2>
                {note.content && <p className="content">{note.content}</p>}
                <div className="actions">
                  <button className="secondary" onClick={() => setEditingId(note._id)}>
                    Edit
                  </button>
                  <button className="danger" onClick={() => handleDelete(note)}>
                    Delete
                  </button>
                </div>
              </article>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
