import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Stethoscope, Users, LogOut, Heart, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  
  // Reading standard user details from localStorage
  const role = localStorage.getItem('role') || 'ADMIN';
  const username = role === 'ADMIN' ? 'Admin User' : 'Doctor User';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Heart size={18} />
        </div>
        <span className="sidebar-title">DPMS Clinic</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>
        <NavLink to="/doctors" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Stethoscope size={20} />
          Doctors List
        </NavLink>
        <NavLink to="/patients" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Users size={20} />
          Patients List
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        {/* Theme Toggle Switcher */}
        <button 
          onClick={toggleTheme} 
          className="btn-secondary" 
          style={{ width: '100%', justifyContent: 'center', marginBottom: '0.5rem' }}
          title="Toggle UI Theme"
        >
          {theme === 'light' ? (
            <>
              <Moon size={16} />
              Dark Mode
            </>
          ) : (
            <>
              <Sun size={16} />
              Light Mode
            </>
          )}
        </button>

        {/* User Profile Info */}
        <div className="user-profile">
          <div className="avatar">{username.charAt(0)}</div>
          <div className="user-info">
            <div className="user-name">{username}</div>
            <div className="user-role">{role.toLowerCase()} Panel</div>
          </div>
          <button onClick={handleLogout} className="modal-close" title="Sign Out">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
