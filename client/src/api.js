async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  // Logout sends an empty reply, so there may be no JSON to read
  const data = await res.json().catch(() => null);

  // fetch does not throw on 401 or 500, so we check it ourselves
  if (!res.ok) {
    const error = new Error(data?.error ?? 'Something went wrong. Please try again.');
    error.status = res.status;
    throw error;
  }

  return data;
}

export const getMe = () => request('/auth/me');

export const login = (details) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(details) });

export const register = (details) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(details) });

export const logout = () => request('/auth/logout', { method: 'POST' });

export const getNotes = (search = '') =>
  request(`/notes?search=${encodeURIComponent(search)}`);

export const createNote = (note) =>
  request('/notes', { method: 'POST', body: JSON.stringify(note) });

export const updateNote = (id, note) =>
  request(`/notes/${id}`, { method: 'PATCH', body: JSON.stringify(note) });

export const deleteNote = (id) => request(`/notes/${id}`, { method: 'DELETE' });
