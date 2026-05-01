import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './TaskDetails.css';

interface Task {
    id: string;
    title: string;
    description: string | null;
    status: string;
    dueDate: string;
    assignedTo: string | null;
    projectId: string;
    project?: {
        id: string;
        name: string;
    };
    assignee?: {
        id: string;
        name: string;
        email: string;
    };
}

const TaskDetails: React.FC = () => {
    const { taskId } = useParams<{ taskId: string }>();
    const navigate = useNavigate();
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        fetchTaskDetails();
    }, [taskId]);

    const fetchTaskDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/tasks/getTaskById/${taskId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (data.success && data.data) {
                setTask(data.data);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch task details');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateTask = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/tasks/updateTask`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    taskId,
                    title: formData.get('title'),
                    description: formData.get('description'),
                    status: formData.get('status'),
                    dueDate: formData.get('dueDate'),
                    assignedTo: formData.get('assignedTo') || null,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setIsEditing(false);
                fetchTaskDetails();
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to update task');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'TODO': return 'status-todo';
            case 'IN_PROGRESS': return 'status-progress';
            case 'DONE': return 'status-done';
            default: return '';
        }
    };

    if (loading) return <div className="loader">Loading...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!task) return <div className="error-message">Task not found</div>;

    return (
        <div className="task-details-container">
            <div className="task-details-nav">
                <button onClick={() => navigate(`/projects/${task.projectId}`)} className="back-btn">
                    ← Back to Project
                </button>
                {!isEditing && (
                    <button onClick={() => setIsEditing(true)} className="edit-btn">
                        Edit Task
                    </button>
                )}
            </div>

            {!isEditing ? (
                <div className="task-details-card">
                    <div className="task-header">
                        <h1>{task.title}</h1>
                        <span className={`status-badge ${getStatusColor(task.status)}`}>
                            {task.status.replace('_', ' ')}
                        </span>
                    </div>

                    <div className="task-info">
                        <div className="info-row">
                            <strong>Project:</strong>
                            <span>{task.project?.name || 'Unknown'}</span>
                        </div>
                        <div className="info-row">
                            <strong>Status:</strong>
                            <span>{task.status}</span>
                        </div>
                        <div className="info-row">
                            <strong>Due Date:</strong>
                            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div className="info-row">
                            <strong>Assignee:</strong>
                            <span>{task.assignee?.name || 'Unassigned'}</span>
                        </div>
                        {task.assignee?.email && (
                            <div className="info-row">
                                <strong>Assignee Email:</strong>
                                <span>{task.assignee.email}</span>
                            </div>
                        )}
                    </div>

                    {task.description && (
                        <div className="task-description-section">
                            <h3>Description</h3>
                            <p>{task.description}</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="task-edit-card">
                    <h2>Edit Task</h2>
                    <form onSubmit={handleUpdateTask}>
                        <div className="form-group">
                            <label>Title</label>
                            <input type="text" name="title" defaultValue={task.title} required />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea name="description" defaultValue={task.description || ''} rows={4} />
                        </div>
                        <div className="form-group">
                            <label>Status</label>
                            <select name="status" defaultValue={task.status}>
                                <option value="TODO">To Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="DONE">Done</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Due Date</label>
                            <input type="date" name="dueDate" defaultValue={task.dueDate.split('T')[0]} required />
                        </div>
                        <div className="form-group">
                            <label>Assignee Email (Optional)</label>
                            <input type="email" name="assignedTo" defaultValue={task.assignee?.email || ''} />
                        </div>
                        <div className="form-actions">
                            <button type="button" onClick={() => setIsEditing(false)} className="cancel-btn">
                                Cancel
                            </button>
                            <button type="submit" className="save-btn">
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default TaskDetails;