import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, cycleTheme, THEME_META } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  const meta = THEME_META[theme];

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" id="nav-logo">
          <div className="navbar-logo-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="url(#orange-grad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="3" stroke="url(#orange-grad)" strokeWidth="1.5" />
              <path d="M6 8h4l2 2v4" />
              <circle cx="12" cy="14" r="1.5" fill="#f97316" stroke="none" />
              <path d="M18 16h-4l-2-2V8" />
              <circle cx="12" cy="8" r="1.5" fill="#ea580c" stroke="none" />
              <path d="M2 14h4l2-2" />
              <circle cx="8" cy="12" r="1.5" fill="#f97316" stroke="none" />
              <path d="M22 10h-4l-2 2" />
              <circle cx="16" cy="12" r="1.5" fill="#ea580c" stroke="none" />
              <defs>
                <linearGradient id="orange-grad" x1="0" y1="0" x2="24" y2="24">
                  <stop stopColor="#fbbf24" />
                  <stop offset="0.5" stopColor="#f97316" />
                  <stop offset="1" stopColor="#ea580c" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="navbar-logo-text">
            AI Resume<span className="navbar-logo-accent">Builder</span>
          </span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'active' : ''}`}>
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
                id="nav-dashboard"
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/builder"
                className={`navbar-link ${location.pathname.startsWith('/builder') ? 'active' : ''}`}
                id="nav-builder"
                onClick={() => setMobileOpen(false)}
              >
                Builder
              </Link>
              <Link
                to="/jobs"
                className={`navbar-link ${isActive('/jobs') ? 'active' : ''}`}
                id="nav-jobs"
                onClick={() => setMobileOpen(false)}
              >
                Jobs
              </Link>
              <Link
                to="/ats-check"
                className={`navbar-link ${isActive('/ats-check') ? 'active' : ''}`}
                id="nav-ats-check"
                onClick={() => setMobileOpen(false)}
              >
                ATS Check
              </Link>

              {/* Theme toggle */}
              <button
                className="navbar-theme-btn"
                onClick={cycleTheme}
                title={`Theme: ${meta.label} — click to switch`}
                id="nav-theme-toggle"
              >
                <span className="navbar-theme-icon">{meta.icon}</span>
              </button>

              <div className="navbar-user">
                <div className="navbar-avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="navbar-username">{user?.name}</span>
              </div>
              <button className="navbar-btn navbar-btn-ghost" onClick={handleLogout} id="nav-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Theme toggle for guests too */}
              <button
                className="navbar-theme-btn"
                onClick={cycleTheme}
                title={`Theme: ${meta.label} — click to switch`}
                id="nav-theme-toggle-guest"
              >
                <span className="navbar-theme-icon">{meta.icon}</span>
              </button>

              <Link
                to="/login"
                className="navbar-btn navbar-btn-ghost"
                id="nav-login"
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="navbar-btn navbar-btn-primary"
                id="nav-register"
                onClick={() => setMobileOpen(false)}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className={`navbar-hamburger ${mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          id="nav-hamburger"
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
