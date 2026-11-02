import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, GraduationCap, Menu, X, Sparkles, ArrowRight } from 'lucide-react';

export const LandingNavbar = ({ onOpenSearch, onOpenDemo }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');

  const navItems = [
    { label: 'Home', href: '#home', type: 'anchor' },
    { label: 'Skill Benchmarks', href: '#solutions', type: 'anchor' },
    { label: 'Placement Pipeline', href: '#why-us', type: 'anchor' },
    { label: 'Live Analytics', href: '#placement-stats', type: 'anchor' },
    { label: 'Portals & Viva', href: '#demo-console', type: 'demo' },
  ];

  const handleNavClick = (item) => {
    setActiveTab(item.label);
    setMobileMenuOpen(false);

    if (item.type === 'demo') {
      if (onOpenDemo) onOpenDemo();
      return;
    }

    const element = document.querySelector(item.href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="landing-navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="nav-brand">
          <div className="nav-logo-icon">
            <GraduationCap size={22} color="#ffffff" />
          </div>
          <div className="nav-brand-title">
            <span>CampusChanakya</span>
            <span className="nav-brand-tagline">KNOWLEDGE TO IMPACT</span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <ul className={`nav-links ${mobileMenuOpen ? 'mobile-active' : ''}`}>
          {navItems.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className={`nav-link ${activeTab === item.label ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item);
                }}
              >
                {item.label === 'Portals & Viva' && (
                  <Sparkles size={13} color="#059669" style={{ display: 'inline', marginRight: '4px' }} />
                )}
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Actions */}
        <div className="nav-actions">
          {/* Search Pill Input */}
          <div 
            className="nav-search-input-pill"
            onClick={onOpenSearch}
            title="Search skills, sandboxes (Ctrl + K)"
          >
            <Search size={15} color="#94a3b8" />
            <span className="search-placeholder-text">Search skills, sandboxes...</span>
          </div>

          <Link to="/login" className="btn-signin-clean">
            Sign In
          </Link>

          <button 
            onClick={onOpenDemo}
            className="btn-get-started-pill"
            style={{ cursor: 'pointer', border: 'none' }}
          >
            Launch Portals
          </button>

          <button 
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default LandingNavbar;