import { useState } from 'react';

// Used for both new notes and editing. onSave does the saving.
export default function NoteForm({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await onSave({ title, content });
      // Empty the form, ready for another new note
      if (!note) {
        setTitle('');
        setContent('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="note" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
        />
      </label>
      <label>
        Content
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={10000}
          rows={4}
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button disabled={saving}>
          {saving ? 'Saving...' : note ? 'Save changes' : 'Add note'}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
