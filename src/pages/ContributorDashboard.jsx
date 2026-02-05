import { useState, useEffect } from 'react';
import { submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ContributorDashboard = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSubmission, setEditingSubmission] = useState(null);
    const [formData, setFormData] = useState({ title: '', description: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { user } = useAuth();

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            const response = await submissionsAPI.getAll();
            setSubmissions(response.data);
        } catch (err) {
            setError('Failed to fetch submissions');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (editingSubmission) {
                // Resubmit
                await submissionsAPI.resubmit(editingSubmission._id, formData);
                setSuccess('Submission resubmitted successfully!');
            } else {
                // New submission
                await submissionsAPI.create(formData);
                setSuccess('Submission created successfully!');
            }

            setFormData({ title: '', description: '' });
            setShowForm(false);
            setEditingSubmission(null);
            fetchSubmissions();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit');
        }
    };

    const handleResubmit = (submission) => {
        setEditingSubmission(submission);
        setFormData({ title: submission.title, description: submission.description });
        setShowForm(true);
        setError('');
        setSuccess('');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this submission?')) return;

        try {
            await submissionsAPI.delete(id);
            setSuccess('Submission deleted successfully');
            fetchSubmissions();
        } catch (err) {
            setError('Failed to delete submission');
        }
    };

    const canResubmit = (submission) => {
        return submission.status === 'REJECTED' && submission.resubmissionCount < 2;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1>Contributor Dashboard</h1>
                        <p className="text-muted">Welcome back, {user.name}!</p>
                    </div>
                    <button
                        onClick={() => {
                            setShowForm(!showForm);
                            setEditingSubmission(null);
                            setFormData({ title: '', description: '' });
                            setError('');
                            setSuccess('');
                        }}
                        className="btn btn-primary"
                    >
                        {showForm ? 'Cancel' : '+ New Submission'}
                    </button>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {showForm && (
                    <div className="glass-card mb-4">
                        <h3>{editingSubmission ? 'Resubmit Entry' : 'Create New Submission'}</h3>
                        {editingSubmission && (
                            <div className="alert alert-warning mb-3">
                                Resubmission {editingSubmission.resubmissionCount + 1} of 2
                                (You have {2 - editingSubmission.resubmissionCount} resubmission{2 - editingSubmission.resubmissionCount !== 1 ? 's' : ''} remaining)
                            </div>
                        )}
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="title" className="form-label">Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    className="form-input"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="Enter submission title"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="description" className="form-label">Description</label>
                                <textarea
                                    id="description"
                                    className="form-textarea"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                    placeholder="Enter detailed description"
                                    rows={6}
                                />
                            </div>

                            <div className="flex gap-2">
                                <button type="submit" className="btn btn-primary">
                                    {editingSubmission ? 'Resubmit' : 'Submit'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingSubmission(null);
                                        setFormData({ title: '', description: '' });
                                    }}
                                    className="btn btn-outline"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <h2 className="mb-3">My Submissions</h2>

                {submissions.length === 0 ? (
                    <div className="glass-card text-center">
                        <p className="text-muted">No submissions yet. Create your first submission!</p>
                    </div>
                ) : (
                    <div className="card-grid">
                        {submissions.map((submission) => (
                            <div key={submission._id} className="submission-card">
                                <div className="card-header">
                                    <div>
                                        <h3 className="card-title">{submission.title}</h3>
                                        <span className={`badge badge-${submission.status.toLowerCase()}`}>
                                            {submission.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="card-meta">
                                    <span>📅 {new Date(submission.submittedAt).toLocaleDateString()}</span>
                                    <span>🔄 Resubmissions: {submission.resubmissionCount}/2</span>
                                </div>

                                <p className="card-description">{submission.description}</p>

                                {submission.reviewerNotes && (
                                    <div className="alert alert-info">
                                        <strong>Reviewer Notes:</strong>
                                        <p style={{ marginTop: '0.5rem', marginBottom: 0 }}>{submission.reviewerNotes}</p>
                                    </div>
                                )}

                                {submission.reviewedAt && (
                                    <div className="card-meta">
                                        <span>✅ Reviewed: {new Date(submission.reviewedAt).toLocaleDateString()}</span>
                                        {submission.reviewerName && <span>👤 By: {submission.reviewerName}</span>}
                                    </div>
                                )}

                                <div className="card-actions">
                                    {canResubmit(submission) ? (
                                        <button
                                            onClick={() => handleResubmit(submission)}
                                            className="btn btn-primary"
                                        >
                                            🔄 Resubmit ({2 - submission.resubmissionCount} left)
                                        </button>
                                    ) : submission.status === 'REJECTED' && submission.resubmissionCount >= 2 ? (
                                        <div className="alert alert-error" style={{ margin: 0 }}>
                                            Maximum resubmission limit reached
                                        </div>
                                    ) : null}

                                    {submission.status === 'PENDING' && (
                                        <button
                                            onClick={() => handleDelete(submission._id)}
                                            className="btn btn-danger"
                                        >
                                            🗑️ Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContributorDashboard;
