import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page flex items-center justify-center">
            <div className="container" style={{ maxWidth: '500px' }}>
                <div className="glass-card">
                    <div className="text-center mb-4">
                        <h1 className="text-gradient">Welcome Back</h1>
                        <p className="text-muted">Sign in to your account</p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                className="form-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="Enter your email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input
                                type="password"
                                id="password"
                                className="form-input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Enter your password"
                                minLength={6}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="text-center mt-3">
                        <p className="text-muted">
                            Don't have an account?{' '}
                            <Link to="/register" style={{ fontWeight: 600 }}>
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="mt-4 text-center text-muted" style={{ fontSize: '0.875rem' }}>
                    <p>Demo Credentials:</p>
                    <p><strong>Contributor:</strong> contributor@test.com / password123</p>
                    <p><strong>Reviewer:</strong> reviewer@test.com / password123</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
