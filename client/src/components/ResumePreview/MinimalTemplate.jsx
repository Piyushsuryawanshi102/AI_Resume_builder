const MinimalTemplate = ({ resume }) => {
  const { personalInfo = {}, experience = [], education = [], skills = [], projects = [], certifications = [] } = resume || {};

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.website,
  ].filter(Boolean);

  return (
    <div className="tpl-minimal">
      {/* Header */}
      <div className="tpl-minimal-header">
        <div className="tpl-minimal-name">{personalInfo.fullName || 'Your Name'}</div>
        <div className="tpl-minimal-contact">
          {contactItems.map((item, i) => (
            <span key={i}>{item}</span>
          ))}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="tpl-minimal-summary">{personalInfo.summary}</div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="tpl-minimal-section">
          <div className="tpl-minimal-section-title">Experience</div>
          {experience.map((exp, i) => (
            <div key={i} className="tpl-minimal-exp-item">
              <div className="tpl-minimal-exp-header">
                <span className="tpl-minimal-exp-title">{exp.position || 'Position'}</span>
                <span className="tpl-minimal-exp-date">{exp.startDate}{exp.startDate && (exp.endDate || exp.current) ? ' – ' : ''}{exp.current ? 'Present' : exp.endDate}</span>
              </div>
              <div className="tpl-minimal-exp-company">{exp.company}</div>
              {exp.bullets?.filter(Boolean).length > 0 && (
                <ul className="tpl-minimal-bullets">
                  {exp.bullets.filter(Boolean).map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="tpl-minimal-section">
          <div className="tpl-minimal-section-title">Education</div>
          {education.map((edu, i) => (
            <div key={i} className="tpl-minimal-edu-item">
              <div className="tpl-minimal-exp-header">
                <span className="tpl-minimal-edu-degree">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                <span className="tpl-minimal-exp-date">{edu.startDate}{edu.startDate && edu.endDate ? ' – ' : ''}{edu.endDate}</span>
              </div>
              <div className="tpl-minimal-edu-school">{edu.school}</div>
              {edu.gpa && <div className="tpl-minimal-edu-detail">GPA: {edu.gpa}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="tpl-minimal-section">
          <div className="tpl-minimal-section-title">Skills</div>
          <div className="tpl-minimal-skills-row">
            {skills.map((skill, i) => (
              <div key={i} className="tpl-minimal-skill-group">
                {skill.category && <span className="tpl-minimal-skill-cat">{skill.category}: </span>}
                <span className="tpl-minimal-skill-items">{skill.items?.filter(Boolean).join(', ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="tpl-minimal-section">
          <div className="tpl-minimal-section-title">Projects</div>
          {projects.map((proj, i) => (
            <div key={i} className="tpl-minimal-proj-item">
              <div className="tpl-minimal-proj-name">{proj.name}</div>
              {proj.description && <div className="tpl-minimal-proj-desc">{proj.description}</div>}
              {proj.technologies?.filter(Boolean).length > 0 && (
                <div className="tpl-minimal-proj-tech">{proj.technologies.filter(Boolean).join(' · ')}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="tpl-minimal-section">
          <div className="tpl-minimal-section-title">Certifications</div>
          {certifications.map((cert, i) => (
            <div key={i} className="tpl-minimal-cert">
              <span className="tpl-minimal-cert-name">{cert.name}</span>
              {cert.issuer && <span className="tpl-minimal-cert-detail"> — {cert.issuer}</span>}
              {cert.date && <span className="tpl-minimal-cert-detail"> · {cert.date}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MinimalTemplate;
