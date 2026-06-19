import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css';

const Landing = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Content',
      description: 'Enhance bullet points, generate summaries, and get skill suggestions powered by Google Gemini AI.'
    },
    {
      icon: '👁️',
      title: 'Live Preview',
      description: 'See your resume update in real-time as you type. What you see is what you get.'
    },
    {
      icon: '🎨',
      title: '3 Premium Templates',
      description: 'Choose from Modern, Classic, or Minimal templates — all designed to impress.'
    },
    {
      icon: '📄',
      title: 'PDF Export',
      description: 'Download your polished resume as a high-quality PDF, ready to send to employers.'
    },
    {
      icon: '🔒',
      title: 'Secure & Private',
      description: 'Your data is protected with industry-standard encryption and JWT authentication.'
    },
    {
      icon: '📱',
      title: 'Fully Responsive',
      description: 'Build your resume on any device — desktop, tablet, or mobile.'
    }
  ];

  const steps = [
    { number: '01', title: 'Create Account', description: 'Sign up in seconds with just your name and email.' },
    { number: '02', title: 'Fill Your Details', description: 'Add your experience, education, skills, and projects.' },
    { number: '03', title: 'Let AI Enhance', description: 'Use AI to polish your content and make it stand out.' },
    { number: '04', title: 'Download & Apply', description: 'Export as PDF and start applying to your dream jobs.' },
  ];

  return (
    <div className="landing" id="landing-page">
      {/* Animated Background */}
      <div className="landing-bg">
        <div className="landing-bg-orb landing-bg-orb-1"></div>
        <div className="landing-bg-orb landing-bg-orb-2"></div>
        <div className="landing-bg-orb landing-bg-orb-3"></div>
        <div className="landing-bg-grid"></div>
      </div>

      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <div className="hero-container">
          <div className="hero-badge animate-fade-in-down">
            <span className="hero-badge-dot"></span>
            Powered by Google Gemini AI
          </div>
          
          <h1 className="hero-title animate-fade-in-up">
            Build Your Perfect Resume
            <span className="hero-title-gradient"> With AI</span>
          </h1>
          
          <p className="hero-subtitle animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Create stunning, ATS-optimized resumes in minutes — not hours. 
            Our AI assistant helps you craft compelling content that lands interviews.
          </p>
          
          <div className="hero-actions animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {isAuthenticated ? (
              <Link to="/dashboard" className="hero-btn hero-btn-primary" id="hero-cta-dashboard">
                Go to Dashboard
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
            ) : (
              <>
                <Link to="/register" className="hero-btn hero-btn-primary" id="hero-cta-register">
                  Start Building — It's Free
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </Link>
                <Link to="/login" className="hero-btn hero-btn-secondary" id="hero-cta-login">
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="hero-stats animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="hero-stat">
              <span className="hero-stat-value">10K+</span>
              <span className="hero-stat-label">Resumes Created</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <span className="hero-stat-value">3</span>
              <span className="hero-stat-label">Premium Templates</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <span className="hero-stat-value">AI</span>
              <span className="hero-stat-label">Powered Content</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features-section">
        <div className="features-container">
          <div className="section-header animate-fade-in-up">
            <span className="section-tag">Features</span>
            <h2 className="section-title">Everything You Need to <span className="gradient-text">Stand Out</span></h2>
            <p className="section-subtitle">Powerful tools to create a resume that gets you noticed by recruiters and ATS systems.</p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-card glass-card animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works-section">
        <div className="how-container">
          <div className="section-header animate-fade-in-up">
            <span className="section-tag">How It Works</span>
            <h2 className="section-title">Ready in <span className="gradient-text">4 Simple Steps</span></h2>
          </div>

          <div className="steps-grid">
            {steps.map((step, index) => (
              <div key={index} className="step-card animate-fade-in-up" style={{ animationDelay: `${index * 0.15}s` }}>
                <div className="step-number">{step.number}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.description}</p>
                {index < steps.length - 1 && <div className="step-connector"></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section" id="cta-section">
        <div className="cta-container">
          <div className="cta-card">
            <div className="cta-glow"></div>
            <h2 className="cta-title">Ready to Build Your Dream Resume?</h2>
            <p className="cta-subtitle">Join thousands of professionals who landed their dream jobs with AI-powered resumes.</p>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="hero-btn hero-btn-primary"
              id="cta-bottom-btn"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Get Started for Free'}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" id="main-footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="footer-logo">AI Resume<span className="gradient-text">Builder</span></span>
              <p className="footer-tagline">Build smarter resumes with AI.</p>
            </div>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/login">Sign In</Link>
              <Link to="/register">Get Started</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 AI Resume Builder. Built with MERN Stack + Google Gemini AI.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
