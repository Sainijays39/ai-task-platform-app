import React, { useState } from 'react';

const OPERATION_ICONS = {
  UPPERCASE: '⬆️',
  LOWERCASE: '⬇️',
  REVERSE_STRING: '🔁',
  WORD_COUNT: '#️⃣',
};

const OPERATION_LABELS = {
  UPPERCASE: 'Uppercase',
  LOWERCASE: 'Lowercase',
  REVERSE_STRING: 'Reverse String',
  WORD_COUNT: 'Word Count',
};

function formatTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TaskList({ tasks }) {
  const [expandedId, setExpandedId] = useState(null);

  if (tasks.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-icon">🗂️</div>
        <p>No tasks yet — create one to get started.</p>
      </div>
    );
  }

  return (
    <div>
      {tasks.map((task) => (
        <div className="card task-card" key={task._id}>
          <div className="task-icon">{OPERATION_ICONS[task.operationType] || '⚙️'}</div>
          <div className="task-body">
            <div className="task-top-row">
              <div>
                <div className="task-title">{task.title}</div>
                <p className="task-meta">
                  {OPERATION_LABELS[task.operationType] || task.operationType}
                  {task.createdAt ? ` · ${formatTime(task.createdAt)}` : ''}
                </p>
              </div>
              <span className={`status status-${task.status}`}>{task.status}</span>
            </div>

            {task.result != null && (
              <div className="task-result">{task.result}</div>
            )}
            {task.errorMessage && (
              <div className="error" style={{ marginBottom: 10 }}>{task.errorMessage}</div>
            )}

            <button className="secondary" onClick={() => setExpandedId(expandedId === task._id ? null : task._id)}>
              {expandedId === task._id ? 'Hide logs' : `View logs (${(task.logs || []).length})`}
            </button>
            {expandedId === task._id && (
              <ul className="task-logs">
                {(task.logs || []).map((log, i) => <li key={i}>{log}</li>)}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
