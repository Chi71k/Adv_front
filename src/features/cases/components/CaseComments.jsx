import { useState } from 'react';
import PropTypes from 'prop-types';
import { Button } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/format';
import { analystShape, commentShape } from './propTypes';

export function CaseComments({ comments, analystsById, onAdd, busy }) {
  const [text, setText] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    try {
      await onAdd(text.trim());
      setText(''); // clear only after the server accepted the comment
    } catch {
      // error is shown by the container from the store
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {comments.length === 0 ? (
        <p className="text-sm text-slate-500">No comments yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {comments.map((c) => (
            <li key={c.id} className="rounded-md bg-slate-50 p-2 text-sm dark:bg-slate-800">
              <p className="text-xs text-slate-500">
                {analystsById[c.authorId]?.name ?? 'Unknown'} · {formatDateTime(c.createdAt)}
              </p>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="case-comment" className="text-sm font-medium">
          Add comment
        </label>
        <textarea
          id="case-comment"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <Button type="submit" size="sm" disabled={busy || !text.trim()} className="self-start">
          Add comment
        </Button>
      </form>
    </div>
  );
}

CaseComments.propTypes = {
  comments: PropTypes.arrayOf(commentShape).isRequired,
  analystsById: PropTypes.objectOf(analystShape).isRequired,
  onAdd: PropTypes.func.isRequired,
  busy: PropTypes.bool,
};
