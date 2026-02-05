import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <Link to="/" className="navbar-brand">
                    📋 Submission Review System
                </Link>

                <div className="navbar-menu">
                    <div className="navbar-user">
                        <div className="user-avatar">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style={{ fontWeight: 600 }}>{user.name}</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                <span className={`badge badge-${user.role.toLowerCase()}`}>
                                    {user.role}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="btn btn-outline">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
