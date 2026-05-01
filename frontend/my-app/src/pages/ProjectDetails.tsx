import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProjectDetails.css';

interface Task {
    id: string;
    title: string;
    description: string | null;
    status: string;
    dueDate: string;
    assignedTo: string | null;
    assignee?: {
        id: string;
        name: string;
        email: string;
    };
}

interface Member {
    userId: string;
    role: string;
    user?: {
        id: string;
        name: string;
        email: string;
    };
}

interface Project {
    id: string;
    name: string;
    createdBy: string;
    members: Member[];
    tasks: Task[];
}

const ProjectDetails: React.FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddMember, setShowAddMember] = useState(false);
    const [showCreateTask, setShowCreateTask] = useState(false);
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [newMemberRole, setNewMemberRole] = useState('MEMBER');
    const [userRole, setUserRole] = useState<string>('');

    useEffect(() => {
        fetchProjectDetails();
    }, [projectId]);

    const fetchProjectDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/projects/getProjectById/${projectId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (data.success && data.data) {
                setProject(data.data);
                // Get current user's role
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                const member = data.data.members.find((m: Member) => m.userId === currentUser.id);
                setUserRole(member?.role || '');
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch project details');
        } finally {
            setLoading(false);
        }
    };

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/projects/addMember`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    projectId,
                    email: newMemberEmail,
                    role: newMemberRole,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setShowAddMember(false);
                setNewMemberEmail('');
                fetchProjectDetails();
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to add member');
        }
    };

    const handleCreateTask = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/tasks/createTask`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: formData.get('title'),
                    description: formData.get('description'),
                    dueDate: formData.get('dueDate'),
                    projectId,
                    assignedTo: formData.get('assignedTo') || null,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setShowCreateTask(false);
                fetchProjectDetails();
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to create task');
        }
    };

    const handleDeleteProject = async () => {
        if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/projects/deleteProject/${projectId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (data.success) {
                navigate('/dashboard');
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to delete project');
        }
    };

    const handleUpdateTaskStatus = async (taskId: string, newStatus: string) => {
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
                    status: newStatus,
                }),
            });

            const data = await response.json();

            if (data.success) {
                fetchProjectDetails();
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to update task');
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/tasks/deleteTask/${taskId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (data.success) {
                fetchProjectDetails();
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert('Failed to delete task');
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
    if (!project) return <div className="error-message">Project not found</div>;

    return (
        <div className="project-details-container">
            <nav className="project-nav">
                <button onClick={() => navigate('/dashboard')} className="back-btn">
                    ← Back to Dashboard
                </button>
                <div className="project-actions">
                    {userRole === 'ADMIN' && (
                        <>
                            <button onClick={() => setShowAddMember(true)} className="action-btn">
                                + Add Member
                            </button>
                            <button onClick={handleDeleteProject} className="delete-btn">
                                Delete Project
                            </button>
                        </>
                    )}
                </div>
            </nav>

            <div className="project-header">
                <h1>{project.name}</h1>
            </div>

            <div className="project-stats">
                <div className="stat-card">
                    <h3>Members</h3>
                    <p>{project.members.length}</p>
                </div>
                <div className="stat-card">
                    <h3>Tasks</h3>
                    <p>{project.tasks.length}</p>
                </div>
            </div>

            <div className="project-sections">
                <div className="members-section">
                    <h2>Team Members</h2>
                    <div className="members-list">
                        {project.members.map((member) => (
                            <div key={member.userId} className="member-card">
                                <div className="member-info">
                                    <strong>{member.user?.name || 'User'}</strong>
                                    <span className={`role-badge ${member.role.toLowerCase()}`}>
                                        {member.role}
                                    </span>
                                </div>
                                <div className="member-email">{member.user?.email}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="tasks-section">
                    <div className="tasks-header">
                        <h2>Tasks</h2>
                        <button onClick={() => setShowCreateTask(true)} className="create-task-btn">
                            + Create Task
                        </button>
                    </div>

                    {project.tasks.length === 0 ? (
                        <div className="empty-state">No tasks yet. Create your first task!</div>
                    ) : (
                        <div className="tasks-list">
                            {project.tasks.map((task) => (
                                <div key={task.id} className="task-card">
                                    <div className="task-header">
                                        <h3>{task.title}</h3>
                                        <select
                                            value={task.status}
                                            onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value)}
                                            className={`status-select ${getStatusColor(task.status)}`}
                                        >
                                            <option value="TODO">To Do</option>
                                            <option value="IN_PROGRESS">In Progress</option>
                                            <option value="DONE">Done</option>
                                        </select>
                                    </div>
                                    {task.description && (
                                        <p className="task-description">{task.description}</p>
                                    )}
                                    <div className="task-meta">
                                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                        <span>Assignee: {task.assignee?.name || 'Unassigned'}</span>
                                    </div>
                                    {userRole === 'ADMIN' && (
                                        <button onClick={() => handleDeleteTask(task.id)} className="delete-task-btn">
                                            Delete
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Add Member Modal */}
            {showAddMember && (
                <div className="modal-overlay" onClick={() => setShowAddMember(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Add Team Member</h2>
                        <form onSubmit={handleAddMember}>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={newMemberEmail}
                                    onChange={(e) => setNewMemberEmail(e.target.value)}
                                    required
                                    placeholder="user@example.com"
                                />
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value)}>
                                    <option value="MEMBER">Member</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowAddMember(false)}>Cancel</button>
                                <button type="submit">Add Member</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Task Modal */}
            {showCreateTask && (
                <div className="modal-overlay" onClick={() => setShowCreateTask(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Create New Task</h2>
                        <form onSubmit={handleCreateTask}>
                            <div className="form-group">
                                <label>Title</label>
                                <input type="text" name="title" required />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea name="description" rows={3}></textarea>
                            </div>
                            <div className="form-group">
                                <label>Due Date</label>
                                <input type="date" name="dueDate" required />
                            </div>
                            <div className="form-group">
                                <label>Assign To (Email)</label>
                                <input type="email" name="assignedTo" placeholder="Optional" />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCreateTask(false)}>Cancel</button>
                                <button type="submit">Create Task</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetails;