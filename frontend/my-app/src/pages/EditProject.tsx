import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './EditProject.css';

const EditProject: React.FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const [projectName, setProjectName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProject();
    }, [projectId]);

    const fetchProject = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/projects/getProjectById/${projectId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (data.success && data.data) {
                setProjectName(data.data.name);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch project');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/projects/updateProject`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    projectId,
                    name: projectName,
                }),
            });

            const data = await response.json();

            if (data.success) {
                navigate(`/projects/${projectId}`);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to update project');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !projectName) return <div className="loader">Loading...</div>;

    return (
        <div className="edit-project-container">
            <div className="edit-project-card">
                <div className="card-header">
                    <button onClick={() => navigate(`/projects/${projectId}`)} className="back-btn">
                        ← Back to Project
                    </button>
                    <h1>Edit Project</h1>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit} className="edit-project-form">
                    <div className="form-group">
                        <label htmlFor="projectName">Project Name</label>
                        <input
                            type="text"
                            id="projectName"
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" onClick={() => navigate(`/projects/${projectId}`)} className="cancel-btn">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className="submit-btn">
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProject;