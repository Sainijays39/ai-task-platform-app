import React, { useCallback, useEffect, useRef, useState } from 'react';
import apiClient from '../api/client.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

const POLL_INTERVAL_MS = 3000;

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/tasks');
      setTasks(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    intervalRef.current = setInterval(fetchTasks, POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [fetchTasks]);

  const handleCreated = (task) => {
    setTasks((prev) => [task, ...prev]);
  };

  return (
    <div className="container">
      {error && <div className="error">{error}</div>}
      <TaskForm onCreated={handleCreated} />
      <h3>Your Tasks</h3>
      <TaskList tasks={tasks} />
    </div>
  );
}
