// frontend/src/pages/TaskDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskAPI } from '../services/api';
import { Task, TaskUpdate } from '../types/task';
import './TaskDetail.css';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<TaskUpdate>({});

  useEffect(() => {
    if (id) {
      fetchTask(parseInt(id));
    }
  }, [id]);

  const fetchTask = async (taskId: number) => {
    try {
      setLoading(true);
      const response = await taskAPI.getTask(taskId);
      setTask(response.data);
      setFormData({
        title: response.data.title,
        description: response.data.description,
        priority: response.data.priority,
        status: response.data.status,
      });
    } catch (err) {
      console.error('Failed to fetch task', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id) return;
    
    try {
      await taskAPI.updateTask(parseInt(id), formData);
      fetchTask(parseInt(id));
      setEditing(false);
    } catch (err) {
      console.error('Failed to update task', err);
    }
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await taskAPI.deleteTask(parseInt(id));
      navigate('/');
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  if (loading) return <div className="loading">Loading task details...</div>;
  if (!task) return <div className="not-found">Task not found</div>;

  return (
    <div className="task-detail-container">
      <button onClick={() => navigate('/')} className="back-button">
        ← Back to Tasks
      </button>

      <div className="task-detail">
        {editing ? (
          <div className="edit-form">
            <div className="form-group">
              <label htmlFor="edit-title">Title:</label>
              <input
                id="edit-title"
                type="text"
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                aria-label="Task title"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="edit-description">Description:</label>
              <textarea
                id="edit-description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                placeholder="Enter task description"
                aria-label="Task description"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="edit-priority">Priority (1-5):</label>
              <input
                id="edit-priority"
                type="number"
                min="1"
                max="5"
                value={formData.priority || 1}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                aria-label="Task priority"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="edit-status">Status:</label>
              <select
                id="edit-status"
                value={formData.status || 'todo'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                aria-label="Task status"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            
            <div className="form-actions">
              <button onClick={handleSave} className="save-button">Save</button>
              <button onClick={() => setEditing(false)} className="cancel-button">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="task-view">
            <div className="task-header">
              <h2>{task.title}</h2>
              <span className={`status-badge status-${task.status}`}>
                {task.status_display}
              </span>
            </div>
            
            <div className="task-meta">
              <p><strong>Priority:</strong> <span className={`priority-badge priority-${task.priority}`}>{task.priority}/5</span></p>
              <p><strong>Created:</strong> {new Date(task.created_at).toLocaleString()}</p>
              <p><strong>Updated:</strong> {new Date(task.updated_at).toLocaleString()}</p>
              {task.due_date && (
                <p><strong>Due Date:</strong> {new Date(task.due_date).toLocaleDateString()}</p>
              )}
              {task.completed_at && (
                <p><strong>Completed:</strong> {new Date(task.completed_at).toLocaleDateString()}</p>
              )}
            </div>
            
            <div className="task-description">
              <h3>Description</h3>
              <p>{task.description || 'No description provided'}</p>
            </div>
            
            <div className="task-actions">
              <button onClick={() => setEditing(true)} className="edit-button">Edit</button>
              <button onClick={handleDelete} className="delete-button">Delete</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetail;