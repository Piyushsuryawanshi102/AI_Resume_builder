import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Jobs.css';

/* ── Mock Job Data ── */
const MOCK_JOBS = [
  {
    id: 1,
    role: 'Senior Product Designer',
    company: 'Acme Corp',
    location: 'San Francisco, CA (Hybrid)',
    type: 'Full-time',
    salary: '$140k – $180k',
    match: 92,
    tags: ['Figma', 'Design Systems'],
    color: '#ef4444',
    portal: 'LINKEDIN',
    featured: true,
  },
  {
    id: 2,
    role: 'Frontend Architect',
    company: 'Nexus Technologies',
    location: 'Remote',
    type: 'Full-time',
    salary: '$130k – $170k',
    match: 85,
    tags: ['React', 'TypeScript'],
    color: '#3b82f6',
    portal: null,
    featured: false,
  },
  {
    id: 3,
    role: 'UX Researcher',
    company: 'Global Solutions Inc.',
    location: 'New York, NY',
    type: 'Contract',
    salary: '$80k – $120k',
    match: 72,
    tags: ['User Testing', 'Data Analysis'],
    color: '#10b981',
    portal: 'NAUKRI',
    featured: false,
  },
  {
    id: 4,
    role: 'Full Stack Engineer',
    company: 'InnovateTech',
    location: 'Remote',
    type: 'Full-time',
    salary: '$120k – $160k',
    match: 88,
    tags: ['Node.js', 'React', 'MongoDB'],
    color: '#8b5cf6',
    portal: 'LINKEDIN',
    featured: false,
  },
  {
    id: 5,
    role: 'Data Scientist',
    company: 'AnalyticsPro',
    location: 'Chicago, IL',
    type: 'Full-time',
    salary: '$110k – $150k',
    match: 68,
    tags: ['Python', 'ML', 'TensorFlow'],
    color: '#f59e0b',
    portal: null,
    featured: false,
  },
  {
    id: 6,
    role: 'DevOps Lead',
    company: 'CloudStack Labs',
    location: 'Austin, TX (Hybrid)',
    type: 'Full-time',
    salary: '$135k – $175k',
    match: 79,
    tags: ['AWS', 'Docker', 'K8s'],
    color: '#06b6d4',
    portal: 'LINKEDIN',
    featured: false,
  },
];

const Jobs = () => {
  const { isAuthenticated } = useAuth();

  /* ── Filter state ── */
  const [filters, setFilters] = useState({
    jobType: ['Full-time', 'Remote'],
    salary: '$80K - $120K',
    location: '',
    sortBy: 'matchScore',
  });

  const [expandedJob, setExpandedJob] = useState(null);

  const toggleJobType = (type) => {
    setFilters((prev) => ({
      ...prev,
      jobType: prev.jobType.includes(type)
        ? prev.jobType.filter((t) => t !== type)
        : [...prev.jobType, type],
    }));
  };

  const clearFilters = () => {
    setFilters({ jobType: [], salary: '', location: '', sortBy: 'matchScore' });
  };

  /* ── Sorted jobs ── */
  const sortedJobs = useMemo(() => {
    const copy = [...MOCK_JOBS];
    if (filters.sortBy === 'matchScore') copy.sort((a, b) => b.match - a.match);
    else if (filters.sortBy === 'salary') copy.sort((a, b) => b.salary.localeCompare(a.salary));
    else if (filters.sortBy === 'recent') copy.sort((a, b) => b.id - a.id);
    return copy;
  }, [filters.sortBy]);

  return (
    <div className="jobs-page" id="jobs-page">
      {/* Background blobs */}
      <div className="jobs-page-bg" aria-hidden="true">
        <div className="jobs-blob jobs-blob--1" />
        <div className="jobs-blob jobs-blob--2" />
      </div>

      <div className="jobs-container">
        {/* ── HEADER ── */}
        <header className="jobs-page-header animate-fade-in-down">
          <div>
            <h1 className="jobs-page-title">Recommended Opportunities</h1>
            <p className="jobs-page-sub">
              Curated roles aggregated from across the web, matched to your latest resume profile.
            </p>
          </div>
          {isAuthenticated && (
            <Link to="/dashboard" className="jobs-back-btn">
              ← Back to Dashboard
            </Link>
          )}
        </header>

        {/* ── MAIN LAYOUT ── */}
        <div className="jobs-layout">
          {/* ─── LEFT: FILTERS ─── */}
          <aside className="jobs-filters glass-panel-jobs animate-fade-in-up" id="jobs-filters">
            <h3 className="filters-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
              </svg>
              Filters
            </h3>

            {/* Job Type */}
            <div className="filter-group">
              <label className="filter-label">Job Type</label>
              {['Full-time', 'Contract', 'Remote'].map((type) => (
                <label key={type} className="filter-checkbox" id={`filter-${type.toLowerCase()}`}>
                  <input
                    type="checkbox"
                    checked={filters.jobType.includes(type)}
                    onChange={() => toggleJobType(type)}
                  />
                  <span className="filter-checkmark" />
                  <span>{type}</span>
                </label>
              ))}
            </div>

            {/* Location */}
            <div className="filter-group">
              <label className="filter-label">Location</label>
              <div className="filter-search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="City, state, or country"
                  value={filters.location}
                  onChange={(e) => setFilters((p) => ({ ...p, location: e.target.value }))}
                  id="filter-location-input"
                />
              </div>
            </div>

            {/* Salary */}
            <div className="filter-group">
              <label className="filter-label">Salary Estimate</label>
              {['$50K - $80K', '$80K - $120K', '$120K+'].map((range) => (
                <label key={range} className="filter-radio" id={`filter-salary-${range.replace(/[^a-zA-Z0-9]/g, '')}`}>
                  <input
                    type="radio"
                    name="salary"
                    checked={filters.salary === range}
                    onChange={() => setFilters((p) => ({ ...p, salary: range }))}
                  />
                  <span className="filter-radio-mark" />
                  <span>{range}</span>
                </label>
              ))}
            </div>

            <button className="filter-clear" onClick={clearFilters} id="filter-clear-btn">
              Clear Filters
            </button>
          </aside>

          {/* ─── RIGHT: JOB LISTINGS ─── */}
          <main className="jobs-results">
            {/* Results bar */}
            <div className="results-bar glass-panel-jobs animate-fade-in-up">
              <span className="results-count">
                Showing <strong>{sortedJobs.length}</strong> matches
              </span>
              <div className="results-sort">
                <span>Sort By</span>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters((p) => ({ ...p, sortBy: e.target.value }))}
                  id="sort-select"
                >
                  <option value="matchScore">Match Score</option>
                  <option value="salary">Salary</option>
                  <option value="recent">Most Recent</option>
                </select>
              </div>
            </div>

            {/* Job cards */}
            <div className="jobs-list-cards">
              {sortedJobs.map((job, idx) => (
                <div
                  key={job.id}
                  className={`jcard glass-panel-jobs animate-fade-in-up ${expandedJob === job.id ? 'jcard--expanded' : ''}`}
                  style={{ animationDelay: `${0.05 + idx * 0.06}s` }}
                  id={`job-card-${job.id}`}
                >
                  <div className="jcard__main">
                    {/* Company avatar */}
                    <div className="jcard__avatar" style={{ background: job.color }}>
                      {job.company.charAt(0)}
                    </div>

                    {/* Info */}
                    <div className="jcard__info">
                      <h3 className="jcard__role">{job.role}</h3>
                      <p className="jcard__company">
                        {job.company} &nbsp;•&nbsp;
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
                        </svg>
                        &nbsp;{job.location}
                      </p>
                      <div className="jcard__tags">
                        {job.tags.map((tag) => (
                          <span key={tag} className="jcard__tag">{tag}</span>
                        ))}
                        {job.salary && <span className="jcard__salary">{job.salary}</span>}
                      </div>
                    </div>

                    {/* Match ring */}
                    <div className="jcard__match-wrap">
                      <div className={`jcard__match-ring ${job.match >= 80 ? 'high' : job.match >= 60 ? 'mid' : 'low'}`}>
                        <span className="jcard__match-val">{job.match}%</span>
                      </div>
                      <span className="jcard__match-label">Match</span>
                    </div>

                    {/* Action */}
                    <div className="jcard__actions">
                      {job.portal && (
                        <span className="jcard__portal-badge">{job.portal}</span>
                      )}
                      <button
                        className={`jcard__apply-btn ${job.featured ? 'jcard__apply-btn--featured' : ''}`}
                        onClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
                      >
                        {job.featured ? 'Quick Apply' : 'View Details'}
                      </button>
                      <button
                        className="jcard__dismiss"
                        title="Dismiss"
                        onClick={(e) => { e.stopPropagation(); }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {expandedJob === job.id && (
                    <div className="jcard__details">
                      <div className="jcard__detail-grid">
                        <div className="jcard__detail-item">
                          <span className="jcard__detail-label">Type</span>
                          <span className="jcard__detail-value">{job.type}</span>
                        </div>
                        <div className="jcard__detail-item">
                          <span className="jcard__detail-label">Salary</span>
                          <span className="jcard__detail-value">{job.salary}</span>
                        </div>
                        <div className="jcard__detail-item">
                          <span className="jcard__detail-label">Location</span>
                          <span className="jcard__detail-value">{job.location}</span>
                        </div>
                        <div className="jcard__detail-item">
                          <span className="jcard__detail-label">Match</span>
                          <span className="jcard__detail-value">{job.match}%</span>
                        </div>
                      </div>
                      <p className="jcard__detail-desc">
                        We're looking for a talented {job.role} to join {job.company}.
                        You'll collaborate with cross-functional teams to deliver world-class experiences.
                        Your resume profile matches {job.match}% of the requirements for this role.
                      </p>
                      <div className="jcard__detail-actions">
                        <button className="jcard__apply-full">
                          Apply via {job.portal || 'Portal'}
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </button>
                        <button className="jcard__save-btn">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                          </svg>
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </main>
        </div>

        {/* ── FOOTER ── */}
        <footer className="jobs-footer animate-fade-in-up" style={{ animationDelay: '.3s' }}>
          <div className="jobs-footer__left">
            <span className="jobs-footer__brand">AI Resume<span className="gradient-text">Builder</span></span>
          </div>
          <div className="jobs-footer__links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Help Center</a>
            <a href="#">ATS Guide</a>
          </div>
          <span className="jobs-footer__copy">© {new Date().getFullYear()} AI ResumeBuilder. Precision-engineered for professional growth.</span>
        </footer>
      </div>
    </div>
  );
};

export default Jobs;
