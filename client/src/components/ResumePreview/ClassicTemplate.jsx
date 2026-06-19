const ClassicTemplate = ({ resume }) => {
  const { personalInfo = {}, experience = [], education = [], skills = [], projects = [], certifications = [] } = resume || {};

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.website,
  ].filter(Boolean);

  return (
    <div className="tpl-classic">
      {/* Header */}
      <div className="tpl-classic-header">
        <div className="tpl-classic-name">{personalInfo.fullName || 'Your Name'}</div>
        <div className="tpl-classic-contact">
          {contactItems.map((item, i) => (
            <span key={i}>
              {item}
              {i < contactItems.length - 1 && <span className="tpl-classic-contact-sep"> | </span>}
            </span>
          ))}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="tpl-classic-summary">{personalInfo.summary}</div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="tpl-classic-section">
          <div className="tpl-classic-section-title">Professional Experience</div>
          {experience.map((exp, i) => (
            <div key={i} className="tpl-classic-exp-item">
              <div className="tpl-classic-exp-header">
                <span className="tpl-classic-exp-title">{exp.position || 'Position'}</span>
                <span className="tpl-classic-exp-date">{exp.startDate}{exp.startDate && (exp.endDate || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}</span>
              </div>
              <div className="tpl-classic-exp-company">{exp.company}</div>
              {exp.bullets?.filter(Boolean).length > 0 && (
                <ul className="tpl-classic-bullets">
                  {exp.bullets.filter(Boolean).map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="tpl-classic-section">
          <div className="tpl-classic-section-title">Education</div>
          {education.map((edu, i) => (
            <div key={i} className="tpl-classic-edu-item">
              <div className="tpl-classic-exp-header">
                <span className="tpl-classic-edu-degree">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                <span className="tpl-classic-exp-date">{edu.startDate}{edu.startDate && edu.endDate ? ' – ' : ''}{edu.endDate}</span>
              </div>
              <div className="tpl-classic-edu-school">{edu.school}</div>
              {edu.gpa && <div className="tpl-classic-edu-detail">GPA: {edu.gpa}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="tpl-classic-section">
          <div className="tpl-classic-section-title">Skills</div>
          <div className="tpl-classic-skills-grid">
            {skills.map((skill, i) => (
              <div key={i} className="tpl-classic-skill-group">
                {skill.category && <span className="tpl-classic-skill-cat">{skill.category}: </span>}
                <span className="tpl-classic-skill-items">{skill.items?.filter(Boolean).join(', ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="tpl-classic-section">
          <div className="tpl-classic-section-title">Projects</div>
          {projects.map((proj, i) => (
            <div key={i} className="tpl-classic-proj-item">
              <div className="tpl-classic-proj-name">{proj.name}</div>
              {proj.description && <div className="tpl-classic-proj-desc">{proj.description}</div>}
              {proj.technologies?.filter(Boolean).length > 0 && (
                <div className="tpl-classic-proj-tech">Technologies: {proj.technologies.filter(Boolean).join(', ')}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="tpl-classic-section">
          <div className="tpl-classic-section-title">Certifications</div>
          {certifications.map((cert, i) => (
            <div key={i} className="tpl-classic-cert">
              <span className="tpl-classic-cert-name">{cert.name}</span>
              <span className="tpl-classic-cert-detail"> — {cert.issuer}{cert.date ? `, ${cert.date}` : ''}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClassicTemplate;
