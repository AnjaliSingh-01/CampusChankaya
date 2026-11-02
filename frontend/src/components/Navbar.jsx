import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, LogOut, Award, Briefcase, Bot, ShieldCheck, ChevronRight } from 'lucide-react';
import LogoutModal from './dashboard/LogoutModal';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/login');
  };

  const getRoleDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'STUDENT': return '/student';
      case 'ALUMNI': return '/alumni';
      case 'RECRUITER': return '/recruiter';
      case 'ADMIN': return '/admin';
      default: return '/student';
    }
  };

  return (
    <nav className="sticky top-0 z-50 h-16 flex-shrink-0 bg-gradient-to-r from-[#043327] via-[#064e3b] to-[#032b21] border-b border-emerald-500/30 px-4 sm:px-6 flex items-center shadow-lg shadow-emerald-950/25 backdrop-blur-md">
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-400 via-teal-300 to-emerald-200 text-[#064e3b] flex items-center justify-center shadow-md shadow-emerald-900/40 group-hover:scale-105 transition-transform ring-1 ring-white/20">
            <GraduationCap className="w-5 h-5 text-[#064e3b]" />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white group-hover:text-emerald-200 transition-colors drop-shadow-xs">
              CampusChanakya
            </span>
            <span className="block text-[9.5px] uppercase font-bold text-emerald-300 tracking-widest">
              Knowledge to Impact
            </span>
          </div>
        </Link>

        {/* Navigation / User Controls */}
        {user ? (
          <div className="flex items-center gap-3">
            {/* User Meta Card with Color-Harmonized Container */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-white tracking-tight">{user.fullName}</p>
                <span className="inline-block px-2 py-0.5 text-[9.5px] font-extrabold uppercase rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/40 tracking-wider">
                  {user.role}
                </span>
              </div>

              {/* User Avatar */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-400 via-teal-300 to-emerald-200 text-[#064e3b] font-black flex items-center justify-center text-xs shadow-md ring-2 ring-emerald-400/30">
                {user.fullName?.charAt(0) || 'U'}
              </div>

              {/* Logout Button */}
              <button
                onClick={() => setShowLogoutModal(true)}
                className="p-1.5 text-emerald-200/80 hover:text-white hover:bg-rose-500/20 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-rose-400/30"
                title="Sign out"
              >
                <LogOut className="w-4 h-4 text-emerald-300 hover:text-rose-300 transition-colors" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="px-3.5 py-1.5 text-xs font-bold text-emerald-100 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-4 py-1.5 text-xs font-black text-[#064e3b] bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-200 hover:from-emerald-200 hover:to-teal-100 rounded-full shadow-md shadow-emerald-950/40 transition-all"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        userName={user?.fullName}
      />
    </nav>
  );
};

export default Navbar;
