const ModernTemplate = ({ resume }) => {
  const { personalInfo = {}, experience = [], education = [], skills = [], projects = [], certifications = [] } = resume || {};

  return (
    <div className="tpl-modern">
      {/* Sidebar */}
      <div className="tpl-modern-sidebar">
        <div>
          <div className="tpl-modern-name">{personalInfo.fullName || 'Your Name'}</div>
        </div>

        {/* Contact */}
        <div>
          <div className="tpl-modern-section-title">Contact</div>
          <div className="tpl-modern-contact">
            {personalInfo.email && (
              <div className="tpl-modern-contact-item">
                <svg className="tpl-modern-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                {personalInfo.email}
              </div>
            )}
            {personalInfo.phone && (
              <div className="tpl-modern-contact-item">
                <svg className="tpl-modern-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                {personalInfo.phone}
              </div>
            )}
            {personalInfo.location && (
              <div className="tpl-modern-contact-item">
                <svg className="tpl-modern-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {personalInfo.location}
              </div>
            )}
            {personalInfo.linkedin && (
              <div className="tpl-modern-contact-item">
                <svg className="tpl-modern-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                {personalInfo.linkedin}
              </div>
            )}
            {personalInfo.website && (
              <div className="tpl-modern-contact-item">
                <svg className="tpl-modern-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                {personalInfo.website}
              </div>
            )}
          </div>
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div>
            <div className="tpl-modern-section-title">Skills</div>
            {skills.map((skill, i) => (
              <div key={i} className="tpl-modern-skill-category">
                {skill.category && <div className="tpl-modern-skill-cat-name">{skill.category}</div>}
                <div className="tpl-modern-skill-tags">
                  {skill.items?.filter(Boolean).map((item, j) => (
                    <span key={j} className="tpl-modern-skill-tag">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <div>
            <div className="tpl-modern-section-title">Certifications</div>
            {certifications.map((cert, i) => (
              <div key={i} className="tpl-modern-cert">
                <div className="tpl-modern-cert-name">{cert.name}</div>
                <div className="tpl-modern-cert-detail">{cert.issuer}{cert.date ? ` · ${cert.date}` : ''}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="tpl-modern-main">
        {/* Summary */}
        {personalInfo.summary && (
          <div className="tpl-modern-summary">{personalInfo.summary}</div>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <div>
            <div className="tpl-modern-main-section-title">Experience</div>
            {experience.map((exp, i) => (
              <div key={i} className="tpl-modern-exp-item">
                <div className="tpl-modern-exp-header">
                  <span className="tpl-modern-exp-title">{exp.position || 'Position'}</span>
                  <span className="tpl-modern-exp-date">{exp.startDate}{exp.startDate && (exp.endDate || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}</span>
                </div>
                <div className="tpl-modern-exp-company">{exp.company}</div>
                {exp.bullets?.filter(Boolean).length > 0 && (
                  <ul className="tpl-modern-bullets">
                    {exp.bullets.filter(Boolean).map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div>
            <div className="tpl-modern-main-section-title">Education</div>
            {education.map((edu, i) => (
              <div key={i} className="tpl-modern-edu-item">
                <div className="tpl-modern-exp-header">
                  <span className="tpl-modern-edu-degree">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                  <span className="tpl-modern-exp-date">{edu.startDate}{edu.startDate && edu.endDate ? ' – ' : ''}{edu.endDate}</span>
                </div>
                <div className="tpl-modern-edu-school">{edu.school}</div>
                {edu.gpa && <div className="tpl-modern-edu-detail">GPA: {edu.gpa}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div>
            <div className="tpl-modern-main-section-title">Projects</div>
            {projects.map((proj, i) => (
              <div key={i} className="tpl-modern-proj-item">
                <div className="tpl-modern-proj-name">{proj.name}</div>
                {proj.description && <div className="tpl-modern-proj-desc">{proj.description}</div>}
                {proj.technologies?.filter(Boolean).length > 0 && (
                  <div className="tpl-modern-proj-tech">{proj.technologies.filter(Boolean).join(' · ')}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModernTemplate;
