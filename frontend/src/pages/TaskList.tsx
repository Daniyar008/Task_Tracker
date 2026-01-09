// frontend/src/pages/TaskList.tsx
import React, { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';
import { Task, TaskCreate } from '../types/task';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './TaskList.css';

const TaskList: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTask, setNewTask] = useState<TaskCreate>({
    title: '',
    description: '',
    priority: 1,
  });
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await taskAPI.getTasks(params);
      setTasks(response.data);
      setError('');
    } catch (err: any) {
      setError('Failed to fetch tasks');
      console.error('Fetch tasks error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId: number, newStatus: 'todo' | 'in-progress' | 'done') => {
    try {
      if (newStatus === 'in-progress') {
        await taskAPI.markInProgress(taskId);
      } else if (newStatus === 'done') {
        await taskAPI.markDone(taskId);
      } else if (newStatus === 'todo') {
        await taskAPI.markTodo(taskId);
      }
      fetchTasks();
    } catch (err) {
      console.error('Failed to update task status', err);
    }
  };

  const handleDelete = async (taskId: number) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.deleteTask(taskId);
        fetchTasks();
      } catch (err) {
        console.error('Failed to delete task', err);
      }
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) {
      alert('Title is required');
      return;
    }

    try {
      console.log('Creating task:', newTask);
      await taskAPI.createTask(newTask);
      setNewTask({ title: '', description: '', priority: 1 });
      setShowCreateForm(false);
      fetchTasks();
    } catch (err: any) {
      console.error('Failed to create task:', err);
      alert(`Failed to create task: ${err.message}`);
    }
  };

  const testAPI = async () => {
    console.log('Testing API connection...');
    console.log('Access token:', localStorage.getItem('access_token'));
    console.log('User:', localStorage.getItem('user'));
    
    try {
      const response = await taskAPI.getTasks();
      console.log('API test - getTasks success:', response.data.length, 'tasks');
      
      const testTask = {
        title: 'Test Task ' + Date.now(),
        description: 'This is a test task',
        priority: 1
      };
      
      console.log('Creating test task:', testTask);
      const createResponse = await taskAPI.createTask(testTask);
      console.log('Create task success:', createResponse.data);
      
      alert('API test successful!');
      fetchTasks();
    } catch (error: any) {
      console.error('API test failed:', error);
      console.error('Error response:', error.response?.data);
      alert(`API test failed: ${error.message}`);
    }
  };

  if (loading) return <div className="loading">Loading tasks...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="task-list-container">
      <header className="header">
        <h1>Task Tracker</h1>
        <div className="user-info">
          <span>Welcome, {user?.username}!</span>
          <button onClick={logout} className="logout-button">Logout</button>
          <button 
  onClick={testAPI} 
  className="test-button"
>
  Test API
</button>
        </div>
      </header>

      <div className="create-task-section">
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="create-task-button"
        >
          {showCreateForm ? 'Cancel' : '+ Create New Task'}
        </button>

        {showCreateForm && (
          <div className="create-task-form">
            <h3>Create New Task</h3>
            <div className="form-group">
              <label htmlFor="title">Title:</label>
              <input
                id="title"
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                placeholder="Enter task title"
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description:</label>
              <textarea
                id="description"
                value={newTask.description}
                onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                placeholder="Enter task description"
                rows={3}
              />
            </div>
            <div className="form-group">
              <label htmlFor="priority">Priority (1-5):</label>
              <input
                id="priority"
                type="number"
                min="1"
                max="5"
                value={newTask.priority}
                onChange={(e) => setNewTask({...newTask, priority: parseInt(e.target.value) || 1})}
              />
            </div>
            <button onClick={handleCreateTask} className="submit-button">
              Create Task
            </button>
          </div>
        )}
      </div>

      <div className="filters">
        <button 
          className={filter === 'all' ? 'active' : ''} 
          onClick={() => setFilter('all')}
        >
          All Tasks
        </button>
        <button 
          className={filter === 'todo' ? 'active' : ''} 
          onClick={() => setFilter('todo')}
        >
          To Do
        </button>
        <button 
          className={filter === 'in-progress' ? 'active' : ''} 
          onClick={() => setFilter('in-progress')}
        >
          In Progress
        </button>
        <button 
          className={filter === 'done' ? 'active' : ''} 
          onClick={() => setFilter('done')}
        >
          Done
        </button>
      </div>

      <div className="tasks-grid">
        {tasks.map((task) => (
          <div key={task.id} className="task-card">
            <div className="task-header">
              <h3>{task.title}</h3>
              <span className={`priority-badge priority-${task.priority}`}>
                Priority: {task.priority}
              </span>
            </div>
            
            <p className="task-description">{task.description || 'No description'}</p>
            
            <div className="task-footer">
              <div className="status-buttons">
                <button
                  className={task.status === 'todo' ? 'active' : ''}
                  onClick={() => handleStatusChange(task.id, 'todo')}
                >
                  To Do
                </button>
                <button
                  className={task.status === 'in-progress' ? 'active' : ''}
                  onClick={() => handleStatusChange(task.id, 'in-progress')}
                >
                  In Progress
                </button>
                <button
                  className={task.status === 'done' ? 'active' : ''}
                  onClick={() => handleStatusChange(task.id, 'done')}
                >
                  Done
                </button>
              </div>
              
              <div className="task-actions">
                <Link to={`/tasks/${task.id}`} className="edit-button">Edit</Link>
                <button 
                  onClick={() => handleDelete(task.id)}
                  className="delete-button"
                >
                  Delete
                </button>
              </div>
            </div>
            
            <div className="task-meta">
              <small>Created: {new Date(task.created_at).toLocaleDateString()}</small>
              {task.due_date && (
                <small className="due-date">
                  Due: {new Date(task.due_date).toLocaleDateString()}
                </small>
              )}
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="empty-state">
          <p>No tasks found. Create your first task!</p>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="create-button"
          >
            Create Task
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskList;