import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, GraduationCap, Menu, X } from 'lucide-react';

export const LandingNavbar = ({ onOpenSearch }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');

  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: '#solutions' },
    { label: 'Solutions', href: '#solutions' },
    { label: 'Portals', href: '#pricing' },
    { label: 'About', href: '#why-us' },
    { label: 'Contact', href: '#footer' },
  ];

  const handleNavClick = (label, href) => {
    setActiveTab(label);
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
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
                  handleNavClick(item.label, item.href);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Actions */}
        <div className="nav-actions">
          {/* Search Pill Input Matching User Reference */}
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

          <Link to="/signup" className="btn-get-started-pill">
            Get Started
          </Link>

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
