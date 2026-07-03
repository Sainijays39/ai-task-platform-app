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
      <div className="page-header">
        <h1>Task Dashboard</h1>
        <p>Submit text-processing jobs and watch them run in real time.</p>
      </div>
      {error && <div className="error">{error}</div>}
      <div className="dashboard-grid">
        <div className="sticky">
          <TaskForm onCreated={handleCreated} />
        </div>
        <div>
          <TaskList tasks={tasks} />
        </div>
      </div>
    </div>
  );
}
