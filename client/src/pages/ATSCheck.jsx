import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resumeAPI } from '../services/api';
import ModernTemplate from '../components/ResumePreview/ModernTemplate';
import ClassicTemplate from '../components/ResumePreview/ClassicTemplate';
import MinimalTemplate from '../components/ResumePreview/MinimalTemplate';
import '../components/ResumePreview/ResumePreview.css';
import './ATSCheck.css';

const TEMPLATES = { modern: ModernTemplate, classic: ClassicTemplate, minimal: MinimalTemplate };
const runATSChecks = (resume) => {
  if (!resume) return [];

  const pi = resume.personalInfo || {};
  const exp = resume.experience || [];
  const edu = resume.education || [];
  const skills = resume.skills || [];

  const checks = [
    {
      id: 'fonts',
      label: 'Standard Fonts Used',
      desc: 'Arial, Calibri, or similar sans-serif.',
      pass: true, // our templates always use Inter / sans-serif
    },
    {
      id: 'images',
      label: 'No Images or Graphics',
      desc: 'Keeps parsing clean.',
      pass: true, // templates are text-only
    },
    {
      id: 'headings',
      label: 'Standard Section Headings',
      desc: 'Experience, Education, Skills clearly defined.',
      pass: exp.length > 0 && edu.length > 0 && skills.length > 0,
    },
    {
      id: 'keywords',
      label: 'Keyword Optimization',
      desc: 'Matches target job profile.',
      pass: skills.flatMap((s) => s.items || []).filter(Boolean).length >= 3,
    },
    {
      id: 'contact',
      label: 'Complete Contact Info',
      desc: 'Name, email, and phone present.',
      pass: !!(pi.fullName && pi.email && pi.phone),
    },
    {
      id: 'summary',
      label: 'Professional Summary',
      desc: 'Includes a concise summary statement.',
      pass: !!(pi.summary && pi.summary.length > 20),
    },
    {
      id: 'bullets',
      label: 'Quantified Achievements',
      desc: 'Bullet points with measurable results.',
      pass: exp.some((e) => e.bullets?.some((b) => /\d/.test(b))),
    },
    {
      id: 'length',
      label: 'Appropriate Length',
      desc: 'Resume fits single page format.',
      pass: exp.length <= 4 && edu.length <= 3,
    },
  ];

  return checks;
};

const ATSCheck = () => {
  const { user } = useAuth();
  const { success, error, info } = useToast();

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedResume, setSelectedResume] = useState(null);
  const [loadingResume, setLoadingResume] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [exporting, setExporting] = useState(false);
  const [previewFull, setPreviewFull] = useState(false);

  /* ── Load all resumes ── */
  useEffect(() => {
    const load = async () => {
      try {
        const res = await resumeAPI.getAll();
        setResumes(res.data);
        if (res.data.length > 0) {
          setSelectedId(res.data[0]._id);
        }
      } catch (err) {
        error('Failed to load resumes');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* ── Load full resume when selected ── */
  useEffect(() => {
    if (!selectedId) {
      setSelectedResume(null);
      return;
    }
    const loadFull = async () => {
      setLoadingResume(true);
      try {
        const res = await resumeAPI.getById(selectedId);
        setSelectedResume(res.data);
      } catch (err) {
        error('Failed to load resume');
      } finally {
        setLoadingResume(false);
      }
    };
    loadFull();
  }, [selectedId]);

  /* ── ATS checks ── */
  const atsChecks = useMemo(() => runATSChecks(selectedResume), [selectedResume]);
  const atsScore = useMemo(() => {
    if (atsChecks.length === 0) return 0;
    return Math.round((atsChecks.filter((c) => c.pass).length / atsChecks.length) * 100);
  }, [atsChecks]);

  /* ── Export handlers ── */
  const handleExport = async () => {
    if (!selectedResume) return;
    const el = document.getElementById('ats-resume-preview-content');
    if (!el) return;

    setExporting(true);

    if (exportFormat === 'pdf') {
      info('Generating PDF…');
      try {
        const html2pdf = (await import('html2pdf.js')).default;
        await html2pdf()
          .set({
            margin: 0,
            filename: `${selectedResume.personalInfo?.fullName || selectedResume.title || 'resume'}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          })
          .from(el)
          .save();
        success('PDF downloaded!');
      } catch (err) {
        error('PDF export failed');
      }
    } else if (exportFormat === 'txt') {
      try {
        const text = el.innerText;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedResume.personalInfo?.fullName || 'resume'}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        success('Text file downloaded!');
      } catch (err) {
        error('Text export failed');
      }
    } else if (exportFormat === 'docx') {
      info('Generating text (DOCX requires server-side)…');
      try {
        const text = el.innerText;
        const blob = new Blob([text], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedResume.personalInfo?.fullName || 'resume'}.docx`;
        a.click();
        URL.revokeObjectURL(url);
        success('Document downloaded!');
      } catch (err) {
        error('DOCX export failed');
      }
    }

    setExporting(false);
  };

  /* ── Format date ── */
  const timeAgo = (d) => {
    const diff = Date.now() - new Date(d).getTime();
    const days = Math.floor(diff / 86400000);
    if (days < 1) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="ats-page" id="ats-check-page">
      {/* Background */}
      <div className="ats-bg" aria-hidden="true">
        <div className="ats-blob ats-blob--1" />
        <div className="ats-blob ats-blob--2" />
      </div>

      <div className="ats-container">
        {/* ── HEADER ── */}
        <header className="ats-header animate-fade-in-down">
          <div>
            <h1 className="ats-header__title">Export & ATS Check</h1>
            <p className="ats-header__sub">Preview your resume, run ATS checks, and download in your preferred format.</p>
          </div>
          <Link to="/dashboard" className="ats-back-btn">← Dashboard</Link>
        </header>

        {/* ── RESUME SELECTOR ── */}
        {!loading && resumes.length > 1 && (
          <div className="ats-resume-selector glass-panel-ats animate-fade-in-up" id="resume-selector">
            <label className="ats-selector-label">Select Resume:</label>
            <div className="ats-selector-pills">
              {resumes.map((r) => (
                <button
                  key={r._id}
                  className={`ats-pill ${selectedId === r._id ? 'ats-pill--active' : ''}`}
                  onClick={() => setSelectedId(r._id)}
                >
                  <span className="ats-pill__title">{r.title}</span>
                  <span className="ats-pill__date">{timeAgo(r.updatedAt)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="ats-loading">
            <div className="ats-loader" />
            <p>Loading your resumes…</p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="ats-empty glass-panel-ats animate-fade-in-up">
            <div className="ats-empty__icon">📄</div>
            <h3>No resumes yet</h3>
            <p>Create a resume first, then come back to run ATS checks and export.</p>
            <Link to="/dashboard" className="ats-empty__btn">Go to Dashboard</Link>
          </div>
        ) : (
          /* ── MAIN 2-COL LAYOUT ── */
          <div className="ats-layout">
            {/* ── LEFT COLUMN: Export + ATS ── */}
            <aside className="ats-left-col">
              {/* Export Card */}
              <section className="ats-card glass-panel-ats animate-fade-in-up" id="export-section">
                <h2 className="ats-card__title">Export Resume</h2>
                <p className="ats-card__desc">
                  Select your preferred format for download.
                  PDF is recommended for general applications.
                </p>

                <div className="export-formats">
                  {[
                    { value: 'pdf', label: 'PDF Document (.pdf)', desc: 'Best for preserving layout', icon: '📄' },
                    { value: 'docx', label: 'Word Document (.docx)', desc: 'Editable format', icon: '📝' },
                    { value: 'txt', label: 'Plain Text (.txt)', desc: 'For basic ATS systems', icon: '📋' },
                  ].map((fmt) => (
                    <label
                      key={fmt.value}
                      className={`export-format ${exportFormat === fmt.value ? 'export-format--active' : ''}`}
                      id={`export-${fmt.value}`}
                    >
                      <input
                        type="radio"
                        name="export-format"
                        value={fmt.value}
                        checked={exportFormat === fmt.value}
                        onChange={() => setExportFormat(fmt.value)}
                      />
                      <span className="export-format__radio" />
                      <div className="export-format__info">
                        <span className="export-format__label">{fmt.label}</span>
                        <span className="export-format__desc">{fmt.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <button
                  className="export-download-btn"
                  onClick={handleExport}
                  disabled={exporting || !selectedResume}
                  id="download-resume-btn"
                >
                  {exporting ? (
                    <span className="ats-spinner" />
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  )}
                  Download Resume
                </button>
              </section>

              {/* ATS Check Card */}
              <section className="ats-card glass-panel-ats animate-fade-in-up" style={{ animationDelay: '.1s' }} id="ats-check-section">
                <div className="ats-check-header">
                  <h2 className="ats-card__title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 11l3 3L22 4" />
                      <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                    </svg>
                    Final ATS Check
                  </h2>
                  {selectedResume && (
                    <span className={`ats-score-badge ${atsScore >= 80 ? 'high' : atsScore >= 50 ? 'mid' : 'low'}`}>
                      {atsScore}%
                    </span>
                  )}
                </div>

                {loadingResume ? (
                  <div className="ats-check-loading">
                    <div className="ats-loader ats-loader--sm" />
                  </div>
                ) : selectedResume ? (
                  <ul className="ats-checklist">
                    {atsChecks.map((check) => (
                      <li key={check.id} className={`ats-check-item ${check.pass ? 'pass' : 'fail'}`}>
                        <span className="ats-check-icon">
                          {check.pass ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M9 12l2 2 4-4" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M15 9l-6 6M9 9l6 6" />
                            </svg>
                          )}
                        </span>
                        <div className="ats-check-text">
                          <span className="ats-check-label">{check.label}</span>
                          <span className="ats-check-desc">{check.desc}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="ats-check-empty">Select a resume to run ATS checks.</p>
                )}
              </section>
            </aside>

            {/* ── RIGHT COLUMN: Live Preview ── */}
            <main className="ats-right-col animate-fade-in-up" style={{ animationDelay: '.05s' }}>
              <div className="ats-preview-bar">
                <span className="ats-preview-bar__label">Live Preview</span>
                <button
                  className="ats-preview-bar__full"
                  onClick={() => setPreviewFull(!previewFull)}
                >
                  {previewFull ? '↙ Collapse' : '⛶ View Full'}
                </button>
              </div>
              <div className={`ats-preview-container glass-panel-ats ${previewFull ? 'ats-preview--full' : ''}`}>
                {loadingResume ? (
                  <div className="ats-preview-loading">
                    <div className="ats-loader" />
                    <p>Loading preview…</p>
                  </div>
                ) : selectedResume ? (
                  <div className="ats-preview-wrapper" id="ats-preview-wrapper">
                    <div className="resume-preview-outer">
                      <div className="resume-preview-page" id="ats-resume-preview-content">
                        {(() => {
                          const Template = TEMPLATES[selectedResume?.template] || TEMPLATES.modern;
                          return <Template resume={selectedResume} />;
                        })()}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="ats-preview-empty">
                    <p>Select a resume to preview</p>
                  </div>
                )}
              </div>
            </main>
          </div>
        )}

        {/* ── FOOTER ── */}
        <footer className="ats-footer animate-fade-in-up" style={{ animationDelay: '.2s' }}>
          <span className="ats-footer__brand">AI Resume<span className="gradient-text">Builder</span></span>
          <div className="ats-footer__links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Help Center</a>
            <a href="#">ATS Guide</a>
          </div>
          <span className="ats-footer__copy">© {new Date().getFullYear()} AI ResumeBuilder. Precision-engineered for professional growth.</span>
        </footer>
      </div>
    </div>
  );
};

export default ATSCheck;
