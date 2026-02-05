import { useState, useEffect } from 'react';
import { submissionsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ReviewerDashboard = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [reviewingSubmission, setReviewingSubmission] = useState(null);
    const [reviewNotes, setReviewNotes] = useState('');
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

    const handleReview = async (submissionId, status) => {
        setError('');
        setSuccess('');

        try {
            await submissionsAPI.review(submissionId, {
                status,
                reviewerNotes: reviewNotes
            });

            setSuccess(`Submission ${status.toLowerCase()} successfully!`);
            setReviewingSubmission(null);
            setReviewNotes('');
            fetchSubmissions();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to review submission');
        }
    };

    const filteredSubmissions = submissions.filter(sub => {
        if (filter === 'ALL') return true;
        return sub.status === filter;
    });

    const stats = {
        total: submissions.length,
        pending: submissions.filter(s => s.status === 'PENDING').length,
        approved: submissions.filter(s => s.status === 'APPROVED').length,
        rejected: submissions.filter(s => s.status === 'REJECTED').length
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
                <div className="mb-4">
                    <h1>Reviewer Dashboard</h1>
                    <p className="text-muted">Welcome back, {user.name}!</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {/* Statistics */}
                <div className="card-grid mb-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                    <div className="glass-card text-center">
                        <h3 style={{ fontSize: '2.5rem', margin: 0 }}>{stats.total}</h3>
                        <p className="text-muted">Total Submissions</p>
                    </div>
                    <div className="glass-card text-center">
                        <h3 style={{ fontSize: '2.5rem', margin: 0, color: '#ffa726' }}>{stats.pending}</h3>
                        <p className="text-muted">Pending Review</p>
                    </div>
                    <div className="glass-card text-center">
                        <h3 style={{ fontSize: '2.5rem', margin: 0, color: '#00f2fe' }}>{stats.approved}</h3>
                        <p className="text-muted">Approved</p>
                    </div>
                    <div className="glass-card text-center">
                        <h3 style={{ fontSize: '2.5rem', margin: 0, color: '#f5576c' }}>{stats.rejected}</h3>
                        <p className="text-muted">Rejected</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => setFilter('ALL')}
                        className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
                    >
                        All ({stats.total})
                    </button>
                    <button
                        onClick={() => setFilter('PENDING')}
                        className={`btn ${filter === 'PENDING' ? 'btn-primary' : 'btn-outline'}`}
                    >
                        Pending ({stats.pending})
                    </button>
                    <button
                        onClick={() => setFilter('APPROVED')}
                        className={`btn ${filter === 'APPROVED' ? 'btn-primary' : 'btn-outline'}`}
                    >
                        Approved ({stats.approved})
                    </button>
                    <button
                        onClick={() => setFilter('REJECTED')}
                        className={`btn ${filter === 'REJECTED' ? 'btn-primary' : 'btn-outline'}`}
                    >
                        Rejected ({stats.rejected})
                    </button>
                </div>

                {/* Submissions List */}
                {filteredSubmissions.length === 0 ? (
                    <div className="glass-card text-center">
                        <p className="text-muted">No submissions found for this filter.</p>
                    </div>
                ) : (
                    <div className="card-grid">
                        {filteredSubmissions.map((submission) => (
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
                                    <span>👤 {submission.contributorName}</span>
                                    <span>📅 {new Date(submission.submittedAt).toLocaleDateString()}</span>
                                    <span>🔄 Attempt: {submission.resubmissionCount + 1}/3</span>
                                </div>

                                <p className="card-description">{submission.description}</p>

                                {submission.reviewerNotes && (
                                    <div className="alert alert-info">
                                        <strong>Previous Review Notes:</strong>
                                        <p style={{ marginTop: '0.5rem', marginBottom: 0 }}>{submission.reviewerNotes}</p>
                                    </div>
                                )}

                                {submission.reviewedAt && (
                                    <div className="card-meta">
                                        <span>✅ Reviewed: {new Date(submission.reviewedAt).toLocaleDateString()}</span>
                                        {submission.reviewerName && <span>By: {submission.reviewerName}</span>}
                                    </div>
                                )}

                                {submission.status === 'PENDING' && (
                                    <div className="card-actions">
                                        {reviewingSubmission === submission._id ? (
                                            <div style={{ width: '100%' }}>
                                                <div className="form-group">
                                                    <label className="form-label">Review Notes (Optional)</label>
                                                    <textarea
                                                        className="form-textarea"
                                                        value={reviewNotes}
                                                        onChange={(e) => setReviewNotes(e.target.value)}
                                                        placeholder="Add notes for the contributor..."
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleReview(submission._id, 'APPROVED')}
                                                        className="btn btn-success"
                                                    >
                                                        ✅ Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReview(submission._id, 'REJECTED')}
                                                        className="btn btn-secondary"
                                                    >
                                                        ❌ Reject
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setReviewingSubmission(null);
                                                            setReviewNotes('');
                                                        }}
                                                        className="btn btn-outline"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setReviewingSubmission(submission._id)}
                                                className="btn btn-primary"
                                            >
                                                📝 Review
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReviewerDashboard;
