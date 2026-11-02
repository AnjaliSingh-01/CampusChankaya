import React, { useState } from 'react';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const quickLinks = [
    { title: 'AI Concept Analogizer', category: 'Products', path: '/student' },
    { title: 'Adaptive Career Roadmaps', category: 'Solutions', path: '/student' },
    { title: 'Alumni Mentorship Network', category: 'Student Portal', path: '/student' },
    { title: 'Skill-First Recruiter Portal', category: 'Corporate', path: '/corporate' },
    { title: 'Role Access Portals', category: 'Portals', path: '#pricing' },
  ];

  const filteredLinks = query.trim() 
    ? quickLinks.filter(item => item.title.toLowerCase().includes(query.toLowerCase()) || item.category.toLowerCase().includes(query.toLowerCase()))
    : quickLinks;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border-card)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
          <Search size={20} color="#00e676" />
          <input
            type="text"
            placeholder="Search products, solutions, features..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '1.1rem',
              width: '100%',
              fontWeight: 600
            }}
            autoFocus
          />
        </div>

        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
          Suggested Results
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filteredLinks.map((item, idx) => (
            <Link
              key={idx}
              to={item.path}
              onClick={onClose}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-subtle)',
                color: '#ffffff',
                textDecoration: 'none',
                transition: 'var(--transition-fast)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Sparkles size={14} color="#00e676" />
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.title}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent-green)', background: 'var(--accent-green-soft)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)' }}>
                  {item.category}
                </span>
                <ArrowRight size={14} color="#64748b" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
