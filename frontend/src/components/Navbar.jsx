import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Activity, Package, Users, Compass, LogIn } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Package className="logo-icon" />
          <span>Courier<span>Track</span></span>
        </Link>

        <div className="nav-menu">
          <Link to="/track" className={isActive('/track')}>
            <Compass size={18} />
            <span>Track Parcel</span>
          </Link>

          {user && (
            <>
              {user.role === 'ADMIN' && (
                <>
                  <Link to="/dashboard" className={isActive('/dashboard')}>
                    <Activity size={18} />
                    <span>Analytics</span>
                  </Link>
                  <Link to="/couriers" className={isActive('/couriers')}>
                    <Package size={18} />
                    <span>Shipments</span>
                  </Link>
                  <Link to="/agents" className={isActive('/agents')}>
                    <Users size={18} />
                    <span>Agents</span>
                  </Link>
                </>
              )}
              {user.role === 'CUSTOMER' && (
                <Link to="/couriers" className={isActive('/couriers')}>
                  <Package size={18} />
                  <span>My Orders</span>
                </Link>
              )}
              {user.role === 'AGENT' && (
                <Link to="/couriers" className={isActive('/couriers')}>
                  <Package size={18} />
                  <span>Assigned Deliveries</span>
                </Link>
              )}
            </>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="user-profile-menu">
              <Link to="/profile" className="profile-btn">
                <User size={16} />
                <span>{user.name}</span>
                <span className="user-role-tag">{user.role}</span>
              </Link>
              <button onClick={handleLogout} className="logout-btn" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-nav-btn">
              <LogIn size={18} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
