import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import client from '../../api/client';
import { LandingNavbar } from './components/LandingNavbar';
import { FooterSection } from './components/FooterSection';
import { 
  GraduationCap, 
  Briefcase, 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  FileCheck, 
  Target, 
  BookOpen, 
  Send,
  Building2,
  Calendar
} from 'lucide-react';
import './css/landing_page.css';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loadingRole, setLoadingRole] = useState(null);

  const handleDemoSignIn = async (email, role, path) => {
    setLoadingRole(role);
    try {
      const res = await client.post('/auth/login', {
        email,
        password: 'password123',
        role
      });
      login(res.data);
      navigate(path);
    } catch (err) {
      navigate('/login');
    } finally {
      setLoadingRole(null);
    }
  };

  const portalCards = [
    {
      role: 'STUDENT',
      title: 'Student Portal',
      icon: GraduationCap,
      color: '#059669',
      bgColor: '#ecfdf5',
      borderColor: '#a7f3d0',
      tag: 'Candidates',
      summary: 'Take verified skill assessments, earn credentials, and apply directly to campus placements.',
      features: [
        'Proctored skill tests with timed MCQ & code challenges',
        'Personalized 3-day recovery roadmaps for weak topics',
        'Verified skill badges for ATS resume scoring',
        'Direct campus drive applications with CGPA cutoffs'
      ],
      demoEmail: 'student@campus.edu',
      path: '/student'
    },
    {
      role: 'RECRUITER',
      title: 'Recruiter Console',
      icon: Briefcase,
      color: '#7c3aed',
      bgColor: '#f5f3ff',
      borderColor: '#ddd6fe',
      tag: 'Companies',
      summary: 'Post campus vacancies, filter verified candidates, and manage your hiring pipeline.',
      features: [
        'Publish job openings with package & CGPA eligibility',
        'Filter applicants by verified coding assessment scores',
        'Review candidate profiles and application stages',
        'Streamlined candidate shortlisting without manual screening'
      ],
      demoEmail: 'recruiter@campus.edu',
      path: '/recruiter'
    },
    {
      role: 'ALUMNI',
      title: 'Alumni Network',
      icon: Users,
      color: '#0284c7',
      bgColor: '#f0f9ff',
      borderColor: '#bae6fd',
      tag: 'Mentors',
      summary: 'Guide junior students through real-world projects, code reviews, and mentorship slots.',
      features: [
        'Create practical micro & macro industry project challenges',
        'Review student code pull requests with detailed feedback',
        'Schedule 1-on-1 mentorship appointment slots',
        'Help students bridge the gap between classroom and industry'
      ],
      demoEmail: 'alumni@campus.edu',
      path: '/alumni'
    },
    {
      role: 'ADMIN',
      title: 'College Admin Cockpit',
      icon: ShieldCheck,
      color: '#0f172a',
      bgColor: '#f8fafc',
      borderColor: '#e2e8f0',
      tag: 'Placement Cell',
      summary: 'Monitor campus placement performance, student test records, and system integrity.',
      features: [
        'Live placement drive statistics & department analytics',
        'Student skill verification and test clearance logs',
        'Anti-cheating audit trail and incident records',
        'Centralized governance across students, companies, and alumni'
      ],
      demoEmail: 'admin@campus.edu',
      path: '/admin'
    }
  ];

  return (
    <div className="landing-page-root" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* 1. Header Navigation */}
      <LandingNavbar />

      {/* 2. Focused Hero Section */}
      <section className="clean-hero-wrapper" id="home">
        <div className="clean-hero-container">
          <div className="clean-hero-badge">
            <Building2 size={14} />
            <span>Campus Placement & Assessment Engine</span>
          </div>

          <h1 className="clean-hero-title">
            Campus Placements & Verified Skill Testing
          </h1>

          <p className="clean-hero-subtitle">
            A single platform connecting students, hiring companies, alumni mentors, and college administrators. No guesswork, no exaggerated resumes — only verified skills and transparent hiring.
          </p>

          <div className="clean-hero-actions">
            <Link to="/login" className="btn-clean-primary">
              <span>Sign In to Your Dashboard</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/login?tab=signup" className="btn-clean-secondary">
              Create New Account
            </Link>
          </div>

          {/* Quick Persona Pills */}
          <div className="clean-role-pills-row">
            <span className="clean-pills-label">Platform Portals:</span>
            <a href="#portals" className="clean-role-pill">Student</a>
            <a href="#portals" className="clean-role-pill">Recruiter</a>
            <a href="#portals" className="clean-role-pill">Alumni</a>
            <a href="#portals" className="clean-role-pill">Admin</a>
          </div>
        </div>
      </section>

      {/* 3. The 4 Real Portals Section */}
      <section className="clean-section" id="portals">
        <div className="clean-section-header">
          <span className="clean-section-tag">Platform Dashboards</span>
          <h2 className="clean-section-title">Four Portals. One Integrated System.</h2>
          <p className="clean-section-desc">
            Each role has a dedicated dashboard built around their exact workflow in the campus recruitment lifecycle.
          </p>
        </div>

        <div className="clean-cards-grid">
          {portalCards.map((portal) => {
            const Icon = portal.icon;
            return (
              <div key={portal.role} className="clean-portal-card">
                <div className="clean-card-top">
                  <div 
                    className="clean-card-icon" 
                    style={{ background: portal.bgColor, color: portal.color, borderColor: portal.borderColor }}
                  >
                    <Icon size={24} />
                  </div>
                  <span className="clean-card-tag" style={{ color: portal.color, background: portal.bgColor }}>
                    {portal.tag}
                  </span>
                </div>

                <h3 className="clean-card-title">{portal.title}</h3>
                <p className="clean-card-summary">{portal.summary}</p>

                <ul className="clean-features-list">
                  {portal.features.map((feat, idx) => (
                    <li key={idx} className="clean-feature-item">
                      <CheckCircle2 size={16} className="clean-check-icon" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="clean-card-action">
                  <button
                    onClick={() => handleDemoSignIn(portal.demoEmail, portal.role, portal.path)}
                    disabled={loadingRole === portal.role}
                    className="btn-card-login"
                  >
                    <span>{loadingRole === portal.role ? 'Opening...' : `Open ${portal.title}`}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. How It Works (Simple 3 Steps) */}
      <section className="clean-section clean-bg-white" id="how-it-works">
        <div className="clean-section-header">
          <span className="clean-section-tag">How It Works</span>
          <h2 className="clean-section-title">Transparent From Assessment to Offer</h2>
          <p className="clean-section-desc">
            A straightforward, objective workflow designed to eliminate bias and save time for everyone.
          </p>
        </div>

        <div className="clean-steps-grid">
          <div className="clean-step-card">
            <div className="clean-step-number">01</div>
            <h4 className="clean-step-title">Choose Your Role & Sign In</h4>
            <p className="clean-step-desc">
              Log into your portal with verified email credentials. Each account is securely scoped to its role.
            </p>
          </div>

          <div className="clean-step-card">
            <div className="clean-step-number">02</div>
            <h4 className="clean-step-title">Skill Assessments & Projects</h4>
            <p className="clean-step-desc">
              Students complete proctored skill challenges and alumni-mentored projects to prove technical proficiency.
            </p>
          </div>

          <div className="clean-step-card">
            <div className="clean-step-number">03</div>
            <h4 className="clean-step-title">Verified Placement Drives</h4>
            <p className="clean-step-desc">
              Companies post campus job drives with minimum criteria and screen candidates based on genuine performance.
            </p>
          </div>
        </div>
      </section>

      {/* 5. 1-Click Demo Personas for Quick Evaluation */}
      <section className="clean-section" id="demo-personas">
        <div className="clean-section-header">
          <span className="clean-section-tag">Instant Testing</span>
          <h2 className="clean-section-title">Explore All 4 Portals Directly</h2>
          <p className="clean-section-desc">
            Click any demo profile below to launch directly into that dashboard without entering credentials.
          </p>
        </div>

        <div className="clean-demo-grid">
          <div className="clean-demo-box">
            <div className="clean-demo-header">
              <span className="clean-demo-role-badge green">Student</span>
              <h4>Aarav Sharma</h4>
              <p className="clean-demo-email">student@campus.edu</p>
            </div>
            <button
              onClick={() => handleDemoSignIn('student@campus.edu', 'STUDENT', '/student')}
              className="btn-demo-enter"
            >
              <span>Test Student Dashboard</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="clean-demo-box">
            <div className="clean-demo-header">
              <span className="clean-demo-role-badge purple">Recruiter</span>
              <h4>Rohit Verma</h4>
              <p className="clean-demo-email">recruiter@campus.edu</p>
            </div>
            <button
              onClick={() => handleDemoSignIn('recruiter@campus.edu', 'RECRUITER', '/recruiter')}
              className="btn-demo-enter"
            >
              <span>Test Recruiter Console</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="clean-demo-box">
            <div className="clean-demo-header">
              <span className="clean-demo-role-badge blue">Alumni</span>
              <h4>Priya Patel</h4>
              <p className="clean-demo-email">alumni@campus.edu</p>
            </div>
            <button
              onClick={() => handleDemoSignIn('alumni@campus.edu', 'ALUMNI', '/alumni')}
              className="btn-demo-enter"
            >
              <span>Test Alumni Network</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="clean-demo-box">
            <div className="clean-demo-header">
              <span className="clean-demo-role-badge slate">Admin</span>
              <h4>System Administrator</h4>
              <p className="clean-demo-email">admin@campus.edu</p>
            </div>
            <button
              onClick={() => handleDemoSignIn('admin@campus.edu', 'ADMIN', '/admin')}
              className="btn-demo-enter"
            >
              <span>Test Admin Cockpit</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Simple Clean Footer */}
      <FooterSection />
    </div>
  );
};

export default LandingPage;
