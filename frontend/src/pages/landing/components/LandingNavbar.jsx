import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, GraduationCap, Menu, X, ArrowRight } from 'lucide-react';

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

        {/* Center Nav Links & Mobile Drawer */}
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
                {item.label}
              </a>
            </li>
          ))}
          {/* Mobile Drawer Action Buttons */}
          <li className="mobile-drawer-actions">
            <button 
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDemo) onOpenDemo();
              }}
              className="btn-drawer-portals"
            >
              <span>Launch Demo Console</span>
            </button>
            <Link 
              to="/login" 
              className="btn-drawer-signin"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign In
            </Link>
          </li>
        </ul>

        {/* Right Actions */}
        <div className="nav-actions">
          {/* Desktop Search Pill */}
          <div 
            className="nav-search-input-pill desktop-only-search"
            onClick={onOpenSearch}
            title="Search skills, sandboxes (Ctrl + K)"
          >
            <Search size={15} color="#94a3b8" />
            <span className="search-placeholder-text">Search skills, sandboxes...</span>
          </div>

          {/* Mobile Search Icon Button */}
          <button
            type="button"
            className="mobile-search-btn"
            onClick={onOpenSearch}
            title="Search (Ctrl + K)"
          >
            <Search size={18} />
          </button>

          <Link 
            to="/login" 
            className="btn-signin-clean"
            style={{ 
              whiteSpace: 'nowrap', 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              flexShrink: 0 
            }}
          >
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
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default LandingNavbar;