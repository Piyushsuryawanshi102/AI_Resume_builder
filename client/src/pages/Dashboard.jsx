import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resumeAPI } from '../services/api';
import './Dashboard.css';

/* ─── helpers ─── */
const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
};

/* ─── Animated SVG ring ─── */
const ScoreRing = ({ score, size = 130, strokeWidth = 10 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <svg width={size} height={size} className="score-ring" viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="score-ring-progress"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="score-ring-value">
        {score}
      </text>
      <text x="50%" y="64%" dominantBaseline="central" textAnchor="middle" className="score-ring-label">
        / 100
      </text>
    </svg>
  );
};

/* ═══════════════════════════════════════════════
   DASHBOARD
   ═══════════════════════════════════════════════ */
const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  useEffect(() => { fetchResumes(); }, []);

  const fetchResumes = async () => {
    try {
      const res = await resumeAPI.getAll();
      setResumes(res.data);
    } catch (err) {
      error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await resumeAPI.create({ title: 'Untitled Resume', template: 'modern' });
      success('New resume created!');
      navigate(`/builder/${res.data._id}`);
    } catch (err) {
      error('Failed to create resume');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await resumeAPI.delete(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
      success('Resume deleted');
      setDeleteId(null);
    } catch (err) {
      error('Failed to delete resume');
    }
  };

  /* ─── derived data ─── */
  const atsScore = useMemo(() => {
    if (resumes.length === 0) return 0;
    // Simulate score based on resume completeness
    const filled = resumes.filter((r) => r.personalInfo?.fullName).length;
    return Math.min(95, Math.round((filled / resumes.length) * 80 + resumes.length * 5));
  }, [resumes]);

  const optimizationTasks = useMemo(() => {
    const tasks = [];
    resumes.forEach((r) => {
      if (!r.personalInfo?.fullName) tasks.push({ icon: '⚠️', text: `Add your name to "${r.title}"` });
    });
    if (resumes.length < 2) tasks.push({ icon: '💡', text: 'Create multiple resumes for different roles' });
    if (tasks.length === 0) tasks.push({ icon: '✅', text: 'All resumes are looking great!' });
    return tasks.slice(0, 3);
  }, [resumes]);

  const templateMeta = {
    modern: { color: '#6366f1', label: 'Modern' },
    classic: { color: '#10b981', label: 'Classic' },
    minimal: { color: '#06b6d4', label: 'Minimal' },
  };

  const firstName = user?.name?.split(' ')[0] || 'User';

  /* ─── render ─── */
  return (
    <div className="dash" id="dashboard-page">
      {/* Background blobs */}
      <div className="dash-bg" aria-hidden="true">
        <div className="dash-blob dash-blob--1" />
        <div className="dash-blob dash-blob--2" />
        <div className="dash-blob dash-blob--3" />
      </div>

      <div className="dash-container">
        {/* ── HEADER ── */}
        <header className="dash-header animate-fade-in-down">
          <div className="dash-header__left">
            <h1 className="dash-header__title">
              Welcome back, <span className="gradient-text">{firstName}</span>.
            </h1>
            <p className="dash-header__sub">Here is an overview of your professional assets.</p>
          </div>
          <button
            className="dash-header__new-btn"
            onClick={handleCreate}
            disabled={creating}
            id="create-resume-btn"
          >
            {creating ? (
              <span className="spinner spinner--sm" />
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New Resume
              </>
            )}
          </button>
        </header>

        {/* ── MAIN GRID (2-col) ── */}
        <div className="dash-main">
          {/* ─── LEFT COLUMN ─── */}
          <div className="dash-col-left">
            {/* ATS Health + Optimization Tasks */}
            <section className="dash-card glass-panel animate-fade-in-up" id="ats-health-section">
              <div className="ats-row">
                {/* Score ring */}
                <div className="ats-score">
                  <h3 className="ats-score__heading">Global ATS Health</h3>
                  <p className="ats-score__desc">Based on your primary resume against targeted roles.</p>
                  <ScoreRing score={atsScore} />
                  <button className="ats-score__link">
                    View Analysis →
                  </button>
                </div>

                {/* Optimization Tasks */}
                <div className="ats-tasks">
                  <h3 className="ats-tasks__heading">
                    <span className="ats-tasks__icon">⚡</span>
                    Optimization Tasks
                  </h3>
                  <ul className="ats-tasks__list">
                    {optimizationTasks.map((t, i) => (
                      <li key={i} className="ats-tasks__item">
                        <span className="ats-tasks__item-icon">{t.icon}</span>
                        <span>{t.text}</span>
                      </li>
                    ))}
                  </ul>
                  <button className="ats-tasks__run">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Run Global Scan
                  </button>
                </div>
              </div>
            </section>

            {/* ── YOUR RESUMES ── */}
            <section className="dash-card glass-panel animate-fade-in-up" style={{ animationDelay: '.12s' }} id="your-resumes-section">
              <div className="resumes-header">
                <h2 className="resumes-header__title">Your Resumes</h2>
                <button className="resumes-header__filter" title="Filter resumes">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              {loading ? (
                <div className="dash-loading">
                  <div className="dash-loader" />
                  <p>Loading your resumes…</p>
                </div>
              ) : resumes.length === 0 ? (
                <div className="dash-empty">
                  <div className="dash-empty__icon">📄</div>
                  <h3>No resumes yet</h3>
                  <p>Create your first AI-powered resume and land your dream job!</p>
                  <button className="dash-header__new-btn" onClick={handleCreate} disabled={creating} id="create-first-resume">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Create First Resume
                  </button>
                </div>
              ) : (
                <div className="resumes-grid">
                  {resumes.map((resume, idx) => {
                    const meta = templateMeta[resume.template] || templateMeta.modern;
                    const hasName = !!resume.personalInfo?.fullName;
                    const status = hasName ? 'READY' : 'DRAFT';
                    return (
                      <div
                        key={resume._id}
                        className="rcard"
                        style={{ animationDelay: `${idx * 0.06}s` }}
                      >
                        {/* Status badge */}
                        <span className={`rcard__badge rcard__badge--${status.toLowerCase()}`}>
                          {status === 'READY' ? '✓' : '✎'} {status}
                        </span>

                        {/* 3-dot menu */}
                        <button
                          className="rcard__menu"
                          onClick={() => setDeleteId(deleteId === resume._id ? null : resume._id)}
                          title="Options"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
                          </svg>
                        </button>

                        <h4 className="rcard__title">{resume.title}</h4>
                        <p className="rcard__date">Updated {timeAgo(resume.updatedAt)}</p>

                        {/* Tags */}
                        <div className="rcard__tags">
                          <span className="rcard__tag" style={{ '--tag-color': meta.color }}>
                            {meta.label}
                          </span>
                        </div>

                        {/* ATS mini score */}
                        <div className="rcard__footer">
                          <span className="rcard__ats">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
                            </svg>
                            ATS: {hasName ? Math.floor(Math.random() * 15) + 80 : Math.floor(Math.random() * 20) + 50}
                          </span>
                          <Link to={`/builder/${resume._id}`} className="rcard__edit" id={`edit-resume-${resume._id}`}>
                            Edit
                          </Link>
                        </div>

                        {/* Delete overlay */}
                        {deleteId === resume._id && (
                          <div className="rcard__delete-overlay">
                            <p>Delete this resume?</p>
                            <div className="rcard__delete-actions">
                              <button onClick={() => setDeleteId(null)} className="delete-cancel">Cancel</button>
                              <button onClick={() => handleDelete(resume._id)} className="delete-confirm">Delete</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Create Blank card */}
                  <button className="rcard rcard--create" onClick={handleCreate} disabled={creating} id="create-blank-card">
                    <div className="rcard__create-icon">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
                      </svg>
                    </div>
                    <span className="rcard__create-label">Create Blank</span>
                    <span className="rcard__create-sub">Start from scratch or import LinkedIn</span>
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* ─── RIGHT COLUMN ─── */}
          <aside className="dash-col-right">
            {/* Job Suggestions */}
            <section className="dash-card glass-panel animate-fade-in-up" style={{ animationDelay: '.06s' }} id="job-suggestions-section">
              <div className="jobs-header">
                <h3 className="jobs-header__title">
                  <span className="jobs-header__icon">💼</span>
                  Recent Job Suggestions
                </h3>
                <button className="jobs-header__info" title="About suggestions">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><path d="M12 16v-4m0-4h.01" />
                  </svg>
                </button>
              </div>

              <div className="jobs-list">
                {[
                  { role: 'Staff Software Engineer', company: 'TechCorp Inc.', location: 'Remote', match: 94, color: '#6366f1' },
                  { role: 'Lead Web Developer', company: 'GlobalFin', location: 'New York, NY', match: 88, color: '#3b82f6' },
                  { role: 'Frontend Architect', company: 'StartupX', location: 'San Francisco, CA', match: 72, color: '#8b5cf6' },
                ].map((job, i) => (
                  <div key={i} className="job-item" style={{ animationDelay: `${0.15 + i * 0.08}s` }}>
                    <div className="job-item__avatar" style={{ background: job.color }}>
                      {job.company.charAt(0)}
                    </div>
                    <div className="job-item__info">
                      <h4 className="job-item__role">{job.role}</h4>
                      <p className="job-item__company">{job.company} • {job.location}</p>
                    </div>
                    <span className={`job-item__match ${job.match >= 80 ? 'high' : 'mid'}`}>
                      {job.match >= 80 ? '🔥' : '〰️'} {job.match}% Match
                    </span>
                  </div>
                ))}
              </div>

              <button className="jobs-view-all">View All Matches</button>
            </section>

            {/* Pro CTA */}
            <section className="dash-card glass-panel dash-pro animate-fade-in-up" style={{ animationDelay: '.18s' }} id="pro-cta-section">
              <div className="pro-badge">🔓 Unlock Pro</div>
              <h4 className="pro-title">AI Resume Builder Pro</h4>
              <p className="pro-desc">Get unlimited AI cover letters, deep ATS keyword analysis, and premium templates.</p>
              <button className="pro-btn">
                Upgrade Now
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </section>
          </aside>
        </div>

        {/* ── FOOTER ── */}
        <footer className="dash-footer animate-fade-in-up" style={{ animationDelay: '.24s' }}>
          <div className="dash-footer__left">
            <span className="dash-footer__brand">AI Resume<span className="gradient-text">Builder</span></span>
            <span className="dash-footer__copy">© {new Date().getFullYear()} Precision-engineered for professional growth.</span>
          </div>
          <div className="dash-footer__links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Help Center</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Dashboard;
