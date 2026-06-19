import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { resumeAPI, aiAPI } from '../services/api';
import ResumePreview from '../components/ResumePreview/ResumePreview';
import './Builder.css';

const emptyResume = {
  title: 'Untitled Resume',
  template: 'modern',
  personalInfo: { fullName: '', email: '', phone: '', location: '', linkedin: '', website: '', summary: '' },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: []
};

const Builder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error, info } = useToast();
  const [resume, setResume] = useState(emptyResume);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('personal');
  const [aiLoading, setAiLoading] = useState({});
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (id) {
      resumeAPI.getById(id).then(res => {
        setResume(res.data);
        setLoading(false);
      }).catch(() => {
        error('Resume not found');
        navigate('/dashboard');
      });
    }
  }, [id]);

  const updateResume = useCallback((field, value) => {
    setResume(prev => ({ ...prev, [field]: value }));
  }, []);

  const updatePersonalInfo = useCallback((field, value) => {
    setResume(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value }
    }));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (id) {
        await resumeAPI.update(id, resume);
      } else {
        const res = await resumeAPI.create(resume);
        navigate(`/builder/${res.data._id}`, { replace: true });
      }
      success('Resume saved!');
    } catch (err) {
      error('Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPDF = async () => {
    info('Generating PDF...');
    const element = document.getElementById('resume-preview-content');
    if (!element) return;
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const opt = {
        margin: 0,
        filename: `${resume.personalInfo?.fullName || resume.title || 'resume'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      await html2pdf().set(opt).from(element).save();
      success('PDF downloaded!');
    } catch (err) {
      error('PDF export failed');
    }
  };

  // AI Functions
  const enhanceBullet = async (expIndex, bulletIndex) => {
    const key = `bullet-${expIndex}-${bulletIndex}`;
    setAiLoading(prev => ({ ...prev, [key]: true }));
    try {
      const exp = resume.experience[expIndex];
      const res = await aiAPI.enhanceBullet({
        bullet: exp.bullets[bulletIndex],
        jobTitle: exp.position,
        company: exp.company
      });
      const newExp = [...resume.experience];
      newExp[expIndex].bullets[bulletIndex] = res.data.enhanced;
      updateResume('experience', newExp);
      success('Bullet point enhanced!');
    } catch (err) {
      error(err.response?.data?.message || 'AI enhancement failed');
    } finally {
      setAiLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const generateSummary = async () => {
    setAiLoading(prev => ({ ...prev, summary: true }));
    try {
      const res = await aiAPI.generateSummary({
        personalInfo: resume.personalInfo,
        experience: resume.experience,
        skills: resume.skills
      });
      updatePersonalInfo('summary', res.data.summary);
      success('Summary generated!');
    } catch (err) {
      error(err.response?.data?.message || 'AI summary failed');
    } finally {
      setAiLoading(prev => ({ ...prev, summary: false }));
    }
  };

  const suggestSkills = async () => {
    const jobTitle = resume.experience?.[0]?.position || '';
    if (!jobTitle) {
      error('Add a job title in experience first');
      return;
    }
    setAiLoading(prev => ({ ...prev, skills: true }));
    try {
      const currentSkills = resume.skills.flatMap(s => s.items || []);
      const res = await aiAPI.suggestSkills({ jobTitle, currentSkills });
      const suggestions = res.data.suggestions;
      const newSkills = [...resume.skills];
      if (suggestions.technical?.length) {
        const techIdx = newSkills.findIndex(s => s.category?.toLowerCase() === 'technical');
        if (techIdx >= 0) {
          newSkills[techIdx].items = [...new Set([...newSkills[techIdx].items, ...suggestions.technical])];
        } else {
          newSkills.push({ category: 'Technical', items: suggestions.technical });
        }
      }
      if (suggestions.soft?.length) {
        const softIdx = newSkills.findIndex(s => s.category?.toLowerCase() === 'soft');
        if (softIdx >= 0) {
          newSkills[softIdx].items = [...new Set([...newSkills[softIdx].items, ...suggestions.soft])];
        } else {
          newSkills.push({ category: 'Soft Skills', items: suggestions.soft });
        }
      }
      updateResume('skills', newSkills);
      success('Skills suggested by AI!');
    } catch (err) {
      error(err.response?.data?.message || 'AI skill suggestion failed');
    } finally {
      setAiLoading(prev => ({ ...prev, skills: false }));
    }
  };

  // Array helpers
  const addItem = (field, item) => {
    updateResume(field, [...(resume[field] || []), item]);
  };

  const removeItem = (field, index) => {
    updateResume(field, resume[field].filter((_, i) => i !== index));
  };

  const updateItem = (field, index, value) => {
    const arr = [...resume[field]];
    arr[index] = { ...arr[index], ...value };
    updateResume(field, arr);
  };

  const sections = [
    { id: 'personal', label: 'Personal Info', icon: '👤' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'skills', label: 'Skills', icon: '⚡' },
    { id: 'projects', label: 'Projects', icon: '🚀' },
    { id: 'certifications', label: 'Certifications', icon: '🏆' },
  ];

  if (loading) {
    return (
      <div className="builder-loading">
        <div className="dashboard-loader"></div>
        <p>Loading resume...</p>
      </div>
    );
  }

  return (
    <div className="builder" id="builder-page">
      {/* Top Bar */}
      <div className="builder-topbar">
        <div className="builder-topbar-left">
          <button className="builder-back-btn" onClick={() => navigate('/dashboard')} id="builder-back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <input
            className="builder-title-input"
            value={resume.title}
            onChange={(e) => updateResume('title', e.target.value)}
            placeholder="Resume Title"
            id="builder-title"
          />
        </div>
        <div className="builder-topbar-right">
          <div className="builder-template-select">
            <label className="builder-template-label">Template:</label>
            <select
              value={resume.template}
              onChange={(e) => updateResume('template', e.target.value)}
              className="builder-select"
              id="template-select"
            >
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>
          <button className="builder-preview-toggle" onClick={() => setShowPreview(!showPreview)} id="toggle-preview">
            {showPreview ? '📝 Edit' : '👁️ Preview'}
          </button>
          <button className="builder-save-btn" onClick={handleSave} disabled={saving} id="save-resume">
            {saving ? '...' : '💾 Save'}
          </button>
          <button className="builder-export-btn" onClick={handleExportPDF} id="export-pdf">
            📄 PDF
          </button>
        </div>
      </div>

      <div className="builder-content">
        {/* Sidebar Sections Nav */}
        <div className={`builder-sidebar ${showPreview ? 'hidden-mobile' : ''}`}>
          {sections.map(section => (
            <button
              key={section.id}
              className={`builder-section-btn ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => setActiveSection(section.id)}
              id={`section-${section.id}`}
            >
              <span className="builder-section-icon">{section.icon}</span>
              <span className="builder-section-label">{section.label}</span>
            </button>
          ))}
        </div>

        {/* Form Panel */}
        <div className={`builder-form-panel ${showPreview ? 'hidden-mobile' : ''}`}>
          <div className="builder-form-inner">
            {/* PERSONAL INFO */}
            {activeSection === 'personal' && (
              <div className="form-section animate-fade-in" id="form-personal">
                <h2 className="form-section-title">Personal Information</h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" value={resume.personalInfo.fullName} onChange={e => updatePersonalInfo('fullName', e.target.value)} placeholder="John Doe" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={resume.personalInfo.email} onChange={e => updatePersonalInfo('email', e.target.value)} placeholder="john@example.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={resume.personalInfo.phone} onChange={e => updatePersonalInfo('phone', e.target.value)} placeholder="+1 (555) 000-0000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input className="form-input" value={resume.personalInfo.location} onChange={e => updatePersonalInfo('location', e.target.value)} placeholder="San Francisco, CA" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">LinkedIn</label>
                    <input className="form-input" value={resume.personalInfo.linkedin} onChange={e => updatePersonalInfo('linkedin', e.target.value)} placeholder="linkedin.com/in/johndoe" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input className="form-input" value={resume.personalInfo.website} onChange={e => updatePersonalInfo('website', e.target.value)} placeholder="johndoe.com" />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                  <div className="form-label-row">
                    <label className="form-label">Professional Summary</label>
                    <button className="ai-btn" onClick={generateSummary} disabled={aiLoading.summary} id="ai-generate-summary">
                      {aiLoading.summary ? <span className="ai-spinner"></span> : '✨'} AI Generate
                    </button>
                  </div>
                  <textarea className="form-textarea" rows={4} value={resume.personalInfo.summary} onChange={e => updatePersonalInfo('summary', e.target.value)} placeholder="A brief professional summary..." />
                </div>
              </div>
            )}

            {/* EXPERIENCE */}
            {activeSection === 'experience' && (
              <div className="form-section animate-fade-in" id="form-experience">
                <div className="form-section-header">
                  <h2 className="form-section-title">Work Experience</h2>
                  <button className="add-btn" onClick={() => addItem('experience', { company: '', position: '', startDate: '', endDate: '', current: false, bullets: [''] })} id="add-experience">
                    + Add Experience
                  </button>
                </div>
                {resume.experience.map((exp, i) => (
                  <div key={i} className="form-card">
                    <div className="form-card-header">
                      <span className="form-card-num">#{i + 1}</span>
                      <button className="remove-btn" onClick={() => removeItem('experience', i)}>✕ Remove</button>
                    </div>
                    <div className="form-grid">
                      <div className="form-group"><label className="form-label">Company</label><input className="form-input" value={exp.company} onChange={e => updateItem('experience', i, { company: e.target.value })} placeholder="Company name" /></div>
                      <div className="form-group"><label className="form-label">Position</label><input className="form-input" value={exp.position} onChange={e => updateItem('experience', i, { position: e.target.value })} placeholder="Job title" /></div>
                      <div className="form-group"><label className="form-label">Start Date</label><input className="form-input" value={exp.startDate} onChange={e => updateItem('experience', i, { startDate: e.target.value })} placeholder="Jan 2023" /></div>
                      <div className="form-group">
                        <label className="form-label">End Date</label>
                        <input className="form-input" value={exp.current ? 'Present' : exp.endDate} onChange={e => updateItem('experience', i, { endDate: e.target.value })} placeholder="Present" disabled={exp.current} />
                        <label className="form-checkbox"><input type="checkbox" checked={exp.current} onChange={e => updateItem('experience', i, { current: e.target.checked, endDate: '' })} /> Currently working here</label>
                      </div>
                    </div>
                    <div className="form-bullets">
                      <label className="form-label">Bullet Points</label>
                      {exp.bullets?.map((bullet, bi) => (
                        <div key={bi} className="form-bullet-row">
                          <span className="bullet-dot">•</span>
                          <input className="form-input form-bullet-input" value={bullet} onChange={e => {
                            const newExp = [...resume.experience];
                            newExp[i].bullets[bi] = e.target.value;
                            updateResume('experience', newExp);
                          }} placeholder="Describe your achievement..." />
                          <button className="ai-btn ai-btn-sm" onClick={() => enhanceBullet(i, bi)} disabled={aiLoading[`bullet-${i}-${bi}`]} title="AI Enhance">
                            {aiLoading[`bullet-${i}-${bi}`] ? <span className="ai-spinner"></span> : '✨'}
                          </button>
                          <button className="remove-btn-sm" onClick={() => {
                            const newExp = [...resume.experience];
                            newExp[i].bullets = newExp[i].bullets.filter((_, idx) => idx !== bi);
                            updateResume('experience', newExp);
                          }}>✕</button>
                        </div>
                      ))}
                      <button className="add-btn-sm" onClick={() => {
                        const newExp = [...resume.experience];
                        newExp[i].bullets = [...(newExp[i].bullets || []), ''];
                        updateResume('experience', newExp);
                      }}>+ Add Bullet</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* EDUCATION */}
            {activeSection === 'education' && (
              <div className="form-section animate-fade-in" id="form-education">
                <div className="form-section-header">
                  <h2 className="form-section-title">Education</h2>
                  <button className="add-btn" onClick={() => addItem('education', { school: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' })} id="add-education">
                    + Add Education
                  </button>
                </div>
                {resume.education.map((edu, i) => (
                  <div key={i} className="form-card">
                    <div className="form-card-header">
                      <span className="form-card-num">#{i + 1}</span>
                      <button className="remove-btn" onClick={() => removeItem('education', i)}>✕ Remove</button>
                    </div>
                    <div className="form-grid">
                      <div className="form-group"><label className="form-label">School</label><input className="form-input" value={edu.school} onChange={e => updateItem('education', i, { school: e.target.value })} placeholder="University name" /></div>
                      <div className="form-group"><label className="form-label">Degree</label><input className="form-input" value={edu.degree} onChange={e => updateItem('education', i, { degree: e.target.value })} placeholder="Bachelor's" /></div>
                      <div className="form-group"><label className="form-label">Field of Study</label><input className="form-input" value={edu.field} onChange={e => updateItem('education', i, { field: e.target.value })} placeholder="Computer Science" /></div>
                      <div className="form-group"><label className="form-label">GPA</label><input className="form-input" value={edu.gpa} onChange={e => updateItem('education', i, { gpa: e.target.value })} placeholder="3.8/4.0" /></div>
                      <div className="form-group"><label className="form-label">Start Date</label><input className="form-input" value={edu.startDate} onChange={e => updateItem('education', i, { startDate: e.target.value })} placeholder="Sep 2019" /></div>
                      <div className="form-group"><label className="form-label">End Date</label><input className="form-input" value={edu.endDate} onChange={e => updateItem('education', i, { endDate: e.target.value })} placeholder="Jun 2023" /></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* SKILLS */}
            {activeSection === 'skills' && (
              <div className="form-section animate-fade-in" id="form-skills">
                <div className="form-section-header">
                  <h2 className="form-section-title">Skills</h2>
                  <div className="form-section-actions">
                    <button className="ai-btn" onClick={suggestSkills} disabled={aiLoading.skills} id="ai-suggest-skills">
                      {aiLoading.skills ? <span className="ai-spinner"></span> : '✨'} AI Suggest
                    </button>
                    <button className="add-btn" onClick={() => addItem('skills', { category: '', items: [''] })} id="add-skill-category">
                      + Add Category
                    </button>
                  </div>
                </div>
                {resume.skills.map((skill, i) => (
                  <div key={i} className="form-card">
                    <div className="form-card-header">
                      <input className="form-input form-card-title-input" value={skill.category} onChange={e => updateItem('skills', i, { category: e.target.value })} placeholder="Category (e.g. Technical)" />
                      <button className="remove-btn" onClick={() => removeItem('skills', i)}>✕ Remove</button>
                    </div>
                    <div className="skills-tags">
                      {skill.items?.map((item, si) => (
                        <div key={si} className="skill-tag">
                          <input className="skill-tag-input" value={item} onChange={e => {
                            const newSkills = [...resume.skills];
                            newSkills[i].items[si] = e.target.value;
                            updateResume('skills', newSkills);
                          }} placeholder="Skill" />
                          <button className="skill-tag-remove" onClick={() => {
                            const newSkills = [...resume.skills];
                            newSkills[i].items = newSkills[i].items.filter((_, idx) => idx !== si);
                            updateResume('skills', newSkills);
                          }}>×</button>
                        </div>
                      ))}
                      <button className="add-btn-sm" onClick={() => {
                        const newSkills = [...resume.skills];
                        newSkills[i].items = [...(newSkills[i].items || []), ''];
                        updateResume('skills', newSkills);
                      }}>+ Add Skill</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PROJECTS */}
            {activeSection === 'projects' && (
              <div className="form-section animate-fade-in" id="form-projects">
                <div className="form-section-header">
                  <h2 className="form-section-title">Projects</h2>
                  <button className="add-btn" onClick={() => addItem('projects', { name: '', description: '', technologies: [], link: '' })} id="add-project">
                    + Add Project
                  </button>
                </div>
                {resume.projects.map((proj, i) => (
                  <div key={i} className="form-card">
                    <div className="form-card-header">
                      <span className="form-card-num">#{i + 1}</span>
                      <button className="remove-btn" onClick={() => removeItem('projects', i)}>✕ Remove</button>
                    </div>
                    <div className="form-grid">
                      <div className="form-group"><label className="form-label">Project Name</label><input className="form-input" value={proj.name} onChange={e => updateItem('projects', i, { name: e.target.value })} placeholder="Project name" /></div>
                      <div className="form-group"><label className="form-label">Link</label><input className="form-input" value={proj.link} onChange={e => updateItem('projects', i, { link: e.target.value })} placeholder="https://..." /></div>
                    </div>
                    <div className="form-group" style={{ marginTop: 'var(--space-3)' }}>
                      <label className="form-label">Description</label>
                      <textarea className="form-textarea" rows={3} value={proj.description} onChange={e => updateItem('projects', i, { description: e.target.value })} placeholder="Describe the project..." />
                    </div>
                    <div className="form-group" style={{ marginTop: 'var(--space-3)' }}>
                      <label className="form-label">Technologies (comma-separated)</label>
                      <input className="form-input" value={proj.technologies?.join(', ')} onChange={e => updateItem('projects', i, { technologies: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })} placeholder="React, Node.js, MongoDB" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CERTIFICATIONS */}
            {activeSection === 'certifications' && (
              <div className="form-section animate-fade-in" id="form-certifications">
                <div className="form-section-header">
                  <h2 className="form-section-title">Certifications</h2>
                  <button className="add-btn" onClick={() => addItem('certifications', { name: '', issuer: '', date: '' })} id="add-certification">
                    + Add Certification
                  </button>
                </div>
                {resume.certifications.map((cert, i) => (
                  <div key={i} className="form-card">
                    <div className="form-card-header">
                      <span className="form-card-num">#{i + 1}</span>
                      <button className="remove-btn" onClick={() => removeItem('certifications', i)}>✕ Remove</button>
                    </div>
                    <div className="form-grid form-grid-3">
                      <div className="form-group"><label className="form-label">Certification Name</label><input className="form-input" value={cert.name} onChange={e => updateItem('certifications', i, { name: e.target.value })} placeholder="AWS Solutions Architect" /></div>
                      <div className="form-group"><label className="form-label">Issuer</label><input className="form-input" value={cert.issuer} onChange={e => updateItem('certifications', i, { issuer: e.target.value })} placeholder="Amazon Web Services" /></div>
                      <div className="form-group"><label className="form-label">Date</label><input className="form-input" value={cert.date} onChange={e => updateItem('certifications', i, { date: e.target.value })} placeholder="Mar 2024" /></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Preview Panel */}
        <div className={`builder-preview-panel ${showPreview ? 'visible-mobile' : ''}`}>
          <div className="builder-preview-wrapper">
            <ResumePreview resume={resume} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Builder;
