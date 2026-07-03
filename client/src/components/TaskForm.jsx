import React, { useState } from 'react';
import apiClient from '../api/client.js';

const OPERATIONS = [
  { value: 'UPPERCASE', label: 'Uppercase' },
  { value: 'LOWERCASE', label: 'Lowercase' },
  { value: 'REVERSE_STRING', label: 'Reverse String' },
  { value: 'WORD_COUNT', label: 'Word Count' },
];

export default function TaskForm({ onCreated }) {
  const [title, setTitle] = useState('');
  const [inputText, setInputText] = useState('');
  const [operationType, setOperationType] = useState(OPERATIONS[0].value);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await apiClient.post('/tasks', { title, inputText, operationType });
      setTitle('');
      setInputText('');
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>New Task</h3>
      {error && <div className="error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <label>
          Task Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Input Text
          <textarea rows={4} value={inputText} onChange={(e) => setInputText(e.target.value)} required />
        </label>
        <label>
          Operation Type
          <select value={operationType} onChange={(e) => setOperationType(e.target.value)}>
            {OPERATIONS.map((op) => (
              <option key={op.value} value={op.value}>{op.label}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={loading}>{loading ? 'Running...' : 'Run Task'}</button>
      </form>
    </div>
  );
}
