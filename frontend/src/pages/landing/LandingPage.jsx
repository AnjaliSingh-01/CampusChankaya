import React, { useState, useEffect } from 'react';
import './css/landing_page.css';

import { TopPromoBanner } from './components/TopPromoBanner';
import { LandingNavbar } from './components/LandingNavbar';
import { HeroSection } from './components/HeroSection';
import { StatsSection } from './components/StatsSection';
import { SolutionsSection } from './components/SolutionsSection';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import { LivePipelineSection } from './components/LivePipelineSection';
import { InstitutionalTestimonials } from './components/InstitutionalTestimonials';
import { CampusConversionBanner } from './components/CampusConversionBanner';
import { FooterSection } from './components/FooterSection';
import { SearchModal } from './components/SearchModal';
import { DemoModal } from './components/DemoModal';
import { X, ShieldCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LandingPage = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [selectedSolution, setSelectedSolution] = useState(null);

  // Smooth scroll reveal animation observer with graceful fallback
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll');

    if ('IntersectionObserver' in window) {
      const observerCallback = (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      };

      const observer = new IntersectionObserver(observerCallback, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
      });

      elements.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    } else {
      elements.forEach((el) => el.classList.add('is-visible'));
    }
  }, []);

  return (
    <div className="landing-page-root">
      {/* 1. Top Telemetry AST Engine Strip */}
      <TopPromoBanner />

      {/* 2. Main Navigation Bar */}
      <LandingNavbar onOpenSearch={() => setSearchOpen(true)} />

      {/* 3. Hero Section (Centered text + Performance Graph Mockup below) */}
      <HeroSection onOpenDemo={() => setDemoOpen(true)} />

      {/* 4. Verified Sandboxes & Clearance Metrics Strip with Score Animation */}
      <StatsSection />

      {/* 5. Platform Pillars (Academic Rigor & Enterprise Proof) */}
      <SolutionsSection onSelectSolution={(sol) => setSelectedSolution(sol)} />

      {/* 6. Talent Spotlight & MicroVM Traces */}
      <WhyChooseUsSection onOpenDemo={() => setDemoOpen(true)} />

      {/* 7. Live Proctoring & Telemetry Pipeline (Dark Slate Stream) */}
      <LivePipelineSection onOpenDemo={() => setDemoOpen(true)} />

      {/* 8. Institutional Validation Testimonials Grid */}
      <InstitutionalTestimonials />

      {/* 9. High-Impact Campus OS Conversion Banner */}
      <CampusConversionBanner onOpenDemo={() => setDemoOpen(true)} />

      {/* 10. Footer Section */}
      <FooterSection />

      {/* Interactive Modals */}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />

      {/* Solution Detail Modal */}
      {selectedSolution && (
        <div className="modal-overlay" onClick={() => setSelectedSolution(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <button className="modal-close-btn" onClick={() => setSelectedSolution(null)}>
              <X size={18} />
            </button>
            
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#ecfdf5', color: '#059669', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 800, marginBottom: '1rem' }}>
              <ShieldCheck size={14} />
              <span>{selectedSolution.tag || 'Platform Pillar'}</span>
            </div>

            <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: '1rem' }}>
              {selectedSolution.title}
            </h3>

            <p style={{ color: '#475569', lineHeight: 1.6, fontSize: '0.95rem', marginBottom: '1.75rem' }}>
              {selectedSolution.desc} CampusChanakya combines JVM execution verification with real-time anti-cheat telemetry to provide tamper-resistant proof of student technical competencies.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                onClick={() => setSelectedSolution(null)} 
                className="btn-hero-secondary"
                style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
              >
                Close
              </button>
              <Link 
                to="/login" 
                onClick={() => setSelectedSolution(null)} 
                className="btn-get-started"
                style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
              >
                <span>Launch Sandbox Now</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
