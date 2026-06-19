import ModernTemplate from './ModernTemplate';
import ClassicTemplate from './ClassicTemplate';
import MinimalTemplate from './MinimalTemplate';
import './ResumePreview.css';

const ResumePreview = ({ resume }) => {
  const templates = {
    modern: ModernTemplate,
    classic: ClassicTemplate,
    minimal: MinimalTemplate,
  };

  const Template = templates[resume?.template] || ModernTemplate;

  return (
    <div className="resume-preview-outer">
      <div className="resume-preview-page" id="resume-preview-content">
        <Template resume={resume} />
      </div>
    </div>
  );
};

export default ResumePreview;
