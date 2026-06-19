import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resumeAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchResumes();
  }, []);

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
      const res = await resumeAPI.create({
        title: 'Untitled Resume',
        template: 'modern'
      });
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
      setResumes(prev => prev.filter(r => r._id !== id));
      success('Resume deleted');
      setDeleteId(null);
    } catch (err) {
      error('Failed to delete resume');
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  const templateColors = {
    modern: { bg: 'rgba(99, 102, 241, 0.15)', border: 'rgba(99, 102, 241, 0.3)', label: 'Modern' },
    classic: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', label: 'Classic' },
    minimal: { bg: 'rgba(6, 182, 212, 0.15)', border: 'rgba(6, 182, 212, 0.3)', label: 'Minimal' },
  };

  return (
    <div className="dashboard" id="dashboard-page">
      <div className="dashboard-bg">
        <div className="dashboard-bg-orb dashboard-bg-orb-1"></div>
        <div className="dashboard-bg-orb dashboard-bg-orb-2"></div>
      </div>

      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header animate-fade-in-down">
          <div>
            <h1 className="dashboard-title">
              Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'User'}</span>
            </h1>
            <p className="dashboard-subtitle">Manage your resumes and create new ones</p>
          </div>
          <button
            className="dashboard-create-btn"
            onClick={handleCreate}
            disabled={creating}
            id="create-resume-btn"
          >
            {creating ? (
              <span className="auth-spinner" style={{ width: 18, height: 18 }}></span>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                New Resume
              </>
            )}
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="dashboard-loading">
            <div className="dashboard-loader"></div>
            <p>Loading your resumes...</p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="dashboard-empty animate-fade-in-up">
            <div className="dashboard-empty-icon">📄</div>
            <h2 className="dashboard-empty-title">No resumes yet</h2>
            <p className="dashboard-empty-desc">Create your first AI-powered resume and land your dream job!</p>
            <button className="dashboard-create-btn" onClick={handleCreate} disabled={creating} id="create-first-resume">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Create Your First Resume
            </button>
          </div>
        ) : (
          <div className="dashboard-grid">
            {resumes.map((resume, index) => {
              const tmpl = templateColors[resume.template] || templateColors.modern;
              return (
                <div
                  key={resume._id}
                  className="resume-card glass-card animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  <div className="resume-card-header">
                    <div className="resume-card-template" style={{ background: tmpl.bg, border: `1px solid ${tmpl.border}` }}>
                      {tmpl.label}
                    </div>
                    <div className="resume-card-menu">
                      <button
                        className="resume-card-delete"
                        onClick={() => setDeleteId(resume._id)}
                        title="Delete resume"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="resume-card-preview">
                    <div className="resume-card-icon">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10 9 9 9 8 9"/>
                      </svg>
                    </div>
                  </div>

                  <div className="resume-card-body">
                    <h3 className="resume-card-title">{resume.title}</h3>
                    <p className="resume-card-name">{resume.personalInfo?.fullName || 'No name set'}</p>
                    <p className="resume-card-date">Updated {formatDate(resume.updatedAt)}</p>
                  </div>

                  <Link to={`/builder/${resume._id}`} className="resume-card-action" id={`edit-resume-${resume._id}`}>
                    Edit Resume
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </Link>

                  {/* Delete Confirmation Overlay */}
                  {deleteId === resume._id && (
                    <div className="resume-card-delete-overlay">
                      <p>Delete this resume?</p>
                      <div className="resume-card-delete-actions">
                        <button onClick={() => setDeleteId(null)} className="delete-cancel">Cancel</button>
                        <button onClick={() => handleDelete(resume._id)} className="delete-confirm">Delete</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
