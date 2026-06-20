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
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="url(#grad1)"/>
              <path d="M2 17L12 22L22 17" stroke="url(#grad2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="url(#grad3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="grad1" x1="2" y1="2" x2="22" y2="12">
                  <stop stopColor="#6366f1"/><stop offset="1" stopColor="#a855f7"/>
                </linearGradient>
                <linearGradient id="grad2" x1="2" y1="17" x2="22" y2="22">
                  <stop stopColor="#6366f1"/><stop offset="1" stopColor="#a855f7"/>
                </linearGradient>
                <linearGradient id="grad3" x1="2" y1="12" x2="22" y2="17">
                  <stop stopColor="#6366f1"/><stop offset="1" stopColor="#a855f7"/>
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
