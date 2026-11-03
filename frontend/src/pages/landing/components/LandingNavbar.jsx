import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Menu, X, ArrowRight } from 'lucide-react';

export const LandingNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Portals', href: '#portals' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Demo Accounts', href: '#demo-personas' },
  ];

  const handleNavClick = (href) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="landing-navbar">
      <div className="navbar-container">
        {/* Brand */}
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
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li className="mobile-drawer-actions">
            <Link 
              to="/login" 
              className="btn-drawer-signin"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign In
            </Link>
            <Link 
              to="/login?tab=signup" 
              className="btn-drawer-portals"
              onClick={() => setMobileMenuOpen(false)}
              style={{ textAlign: 'center', textDecoration: 'none' }}
            >
              Create Account
            </Link>
          </li>
        </ul>

        {/* Right Actions */}
        <div className="nav-actions">
          <Link to="/login" className="btn-signin-clean">
            Sign In
          </Link>

          <Link 
            to="/login?tab=signup" 
            className="btn-get-started-pill"
            style={{ textDecoration: 'none' }}
          >
            <span>Create Account</span>
            <ArrowRight size={14} />
          </Link>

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
