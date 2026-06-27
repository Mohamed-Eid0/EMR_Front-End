import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
    const { currentUser, logout } = useAuth();
    const location = useLocation();

    const receptionistLinks = [
        { path: '/receptionist', label: 'Dashboard', icon: '🏠' },
        { path: '/receptionist/register', label: 'New Patient', icon: '➕' },
    ];

    const doctorLinks = [
        { path: '/doctor', label: 'Dashboard', icon: '🏠' },
        { path: '/doctor/patients', label: 'All Patients', icon: '👥' },
        { path: '/doctor/appointments', label: 'Appointments', icon: '📅' },
    ];

    const links = currentUser?.role === 'receptionist' ? receptionistLinks : doctorLinks;

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h2 className="sidebar-logo">EMR System</h2>
                <div className="sidebar-role">
                    {currentUser?.role === 'receptionist' && '📋 Receptionist'}
                    {currentUser?.role === 'doctor' && '👨‍⚕️ Doctor'}
                    {currentUser?.role === 'assistant' && '👩‍⚕️ Assistant Doctor'}
                </div>
            </div>

            <nav className="sidebar-nav">
                {links.map((link) => (
                    <Link
                        key={link.path}
                        to={link.path}
                        className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
                    >
                        <span className="sidebar-icon">{link.icon}</span>
                        <span className="sidebar-label">{link.label}</span>
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="user-avatar">
                        {currentUser?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="user-info">
                        <div className="user-name">{currentUser?.username || 'User'}</div>
                        <div className="user-role-text">{currentUser?.role}</div>
                    </div>
                </div>
                <button className="logout-btn" onClick={logout}>
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
