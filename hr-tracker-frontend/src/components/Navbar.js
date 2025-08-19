import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  LogOut, 
  User 
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <User className="brand-icon" />
        <span>HR Tracker</span>
      </div>

      <div className="nav-links">
        <Link 
          to="/dashboard" 
          className={isActive('/dashboard') ? 'nav-link active' : 'nav-link'}
        >
          <LayoutDashboard />
          Dashboard
        </Link>
        
        <Link 
          to="/candidates" 
          className={isActive('/candidates') ? 'nav-link active' : 'nav-link'}
        >
          <Users />
          Candidates
        </Link>
        
        <Link 
          to="/reports" 
          className={isActive('/reports') ? 'nav-link active' : 'nav-link'}
        >
          <BarChart3 />
          Reports
        </Link>
      </div>

      <div className="nav-user">
        <span className="user-email">{user?.email}</span>
        <button onClick={logout} className="logout-button">
          <LogOut />
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
