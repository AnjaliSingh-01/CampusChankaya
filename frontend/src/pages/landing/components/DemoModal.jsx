import React from 'react';
import { X, Play, ShieldCheck, Sparkles, Cpu, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DemoModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#00e676', fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          <Sparkles size={16} />
          <span>CampusChanakya Architecture &amp; Product Demo</span>
        </div>

        <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', marginBottom: '1.25rem' }}>
          Interactive Platform Demo
        </h3>

        {/* Video Preview Container */}
        <div style={{
          position: 'relative',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          background: '#040810',
          border: '1px solid var(--accent-green-border)',
          aspectRatio: '16/9',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          marginBottom: '1.5rem',
          boxShadow: '0 0 30px rgba(0, 230, 118, 0.15)'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'var(--accent-green)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#042416',
            boxShadow: '0 0 20px rgba(0, 230, 118, 0.5)'
          }}>
            <Play size={28} fill="#042416" />
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.1rem' }}>
              CampusChanakya OOPJ Assessment &amp; Campus Placement Ecosystem
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Socratic AI Tutoring • Interactive Skill Sandboxes • Verified Alumni Referrals
            </div>
          </div>
        </div>

        {/* Feature summary row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.85rem' }}>
            <div style={{ color: '#00e676', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
              <ShieldCheck size={16} /> <span>1. Interactive Sandboxes</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>
              Hands-on coding environments with instant execution, automated feedback, and verified skill badges.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.85rem' }}>
            <div style={{ color: '#00e676', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
              <Cpu size={16} /> <span>2. Socratic AI Tutors</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>
              Interactive AI guidance that breaks down complex technical concepts into intuitive real-world analogies.
            </p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.85rem' }}>
            <div style={{ color: '#00e676', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
              <CheckCircle size={16} /> <span>3. Alumni & Recruiter Hub</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>
              1-on-1 mentorship bookings with alumni and skill-based matching for top engineering companies.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button onClick={onClose} className="btn-hero-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}>
            Close Preview
          </button>
          <Link to="/login" onClick={onClose} className="btn-get-started" style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}>
            <span>Explore Live Sandbox →</span>
          </Link>
        </div>

      </div>
    </div>
  );
};
