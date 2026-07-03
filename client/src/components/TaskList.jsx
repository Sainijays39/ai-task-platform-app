import React, { useState } from 'react';

export default function TaskList({ tasks }) {
  const [expandedId, setExpandedId] = useState(null);

  if (tasks.length === 0) {
    return <p>No tasks yet. Create one above.</p>;
  }

  return (
    <div>
      {tasks.map((task) => (
        <div className="card" key={task._id}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>{task.title}</strong>
            <span className={`status status-${task.status}`}>{task.status}</span>
          </div>
          <p style={{ color: '#666', margin: '8px 0' }}>{task.operationType}</p>
          {task.result != null && (
            <p><strong>Result:</strong> {task.result}</p>
          )}
          {task.errorMessage && (
            <p className="error">{task.errorMessage}</p>
          )}
          <button onClick={() => setExpandedId(expandedId === task._id ? null : task._id)}>
            {expandedId === task._id ? 'Hide logs' : 'View logs'}
          </button>
          {expandedId === task._id && (
            <ul>
              {(task.logs || []).map((log, i) => <li key={i}>{log}</li>)}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
