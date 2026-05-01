import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

interface Project {
    id: string;
    name: string;
    createdBy: string;
    members: Array<{ userId: string; role: string }>;
    tasks: Array<any>;
    createdAt: string;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (!token) {
            navigate('/login');
            return;
        }

        if (userData) {
            setUser(JSON.parse(userData));
        }

        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/projects/getUserProjects`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data: ApiResponse<Project[]> = await response.json();

            if (data.success && data.data) {
                setProjects(data.data);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleCreateProject = () => {
        navigate('/projects/create');
    };

    const handleProjectClick = (projectId: string) => {
        navigate(`/projects/${projectId}`);
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="loader">Loading...</div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <h2>Project Manager</h2>
                </div>
                <div className="nav-user">
                    <span>Welcome, {user?.name || 'User'}</span>
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>My Projects</h1>
                    <button onClick={handleCreateProject} className="create-project-btn">
                        + Create New Project
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                {projects.length === 0 ? (
                    <div className="empty-state">
                        <p>No projects yet. Create your first project!</p>
                    </div>
                ) : (
                    <div className="projects-grid">
                        {projects.map((project) => (
                            <div
                                key={project.id}
                                className="project-card"
                                onClick={() => handleProjectClick(project.id)}
                            >
                                <div className="project-card-header">
                                    <h3>{project.name}</h3>
                                    <span className="member-count">
                                        {project.members.length} member{project.members.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <div className="project-card-body">
                                    <p>Tasks: {project.tasks.length}</p>
                                    <p>Created: {new Date(project.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="project-card-footer">
                                    <span className="view-details">View Details →</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;