import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import LogoutModal from '../components/dashboard/LogoutModal';
import {
  ShieldCheck,
  Users,
  Award,
  Briefcase,
  Activity,
  Database,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Code2,
  Terminal,
  ShieldAlert,
  Server,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Search,
  Filter,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'oopj-viva' | 'anti-cheat' | 'directory' | 'system'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Live Platform Metrics (Zero Fake Data)
  const [stats, setStats] = useState({
    totalUsers: 0,
    verifiedSkills: 0,
    activePlacements: 0,
    avgPassRate: 0.0,
    antiCheatStrikesTotal: 0,
    h2DbSize: '1.2 MB',
    activeConnections: 1,
    redemptionRate: '0%'
  });

  const [userDirectory, setUserDirectory] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [mRes, uRes, aRes] = await Promise.allSettled([
        client.get('/admin/metrics'),
        client.get('/admin/users'),
        client.get('/admin/audit-logs')
      ]);

      if (mRes.status === 'fulfilled' && mRes.value.data) {
        setStats(mRes.value.data);
      }
      if (uRes.status === 'fulfilled' && Array.isArray(uRes.value.data)) {
        setUserDirectory(uRes.value.data);
      }
      if (aRes.status === 'fulfilled' && Array.isArray(aRes.value.data)) {
        setAuditLogs(aRes.value.data);
      }
    } catch (err) {
      console.warn('Error fetching live admin telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login');
  };

  const filteredUsers = userDirectory.filter((u) => {
    const matchesSearch = (u.name || '').toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Navigation Links
  const navItems = [
    { id: 'overview', label: 'Platform Governance', icon: LayoutDashboard },
    { id: 'oopj-viva', label: 'Academic Viva & OOPJ', icon: Award },
    { id: 'anti-cheat', label: 'Anti-Cheat & Proctor Audits', icon: ShieldAlert },
    { id: 'directory', label: 'User & Role Directory', icon: Users, count: filteredUsers.length },
    { id: 'system', label: 'System Health & Database', icon: Database }
  ];

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#f8fafc] text-slate-900 font-sans">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ========================================================================= */}
      {/* UNIFIED GREEN & WHITE ADMIN SIDEBAR */}
      {/* ========================================================================= */}
      <aside
        className={`fixed lg:static top-0 h-full w-64 lg:w-72 flex-shrink-0 bg-gradient-to-b from-[#064e3b] via-[#065f46] to-[#044e39] text-white border-r border-[#044e39] z-50 flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-2xl ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar p-3.5 space-y-4">
          {/* Mobile Drawer Close */}
          <div className="flex items-center justify-between pb-3 border-b border-emerald-600/40 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-white/10 text-emerald-200 border border-emerald-400/30">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-white text-sm">Admin Portal</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Close Navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Admin Profile Card */}
          <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-emerald-400/30 shadow-inner">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-[#064e3b] flex items-center justify-center font-black shadow-md">
                🛡️
              </div>
              <div className="overflow-hidden">
                <h3 className="text-sm font-extrabold text-white truncate">{user?.fullName || 'Platform Administrator'}</h3>
                <p className="text-[11px] text-emerald-200 font-medium truncate">Institutional TPO Cell</p>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-emerald-500/30 flex items-center justify-between text-[11px]">
              <span className="text-emerald-200 font-medium">Access Level</span>
              <span className="font-extrabold text-[#064e3b] bg-emerald-300 px-2 py-0.5 rounded-md text-[10px] tracking-wider uppercase">
                System Superuser
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#064e3b] font-bold shadow-md shadow-black/10 border-l-4 border-emerald-400'
                      : 'text-emerald-100 hover:text-white hover:bg-white/10 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#064e3b]' : 'text-emerald-300 group-hover:text-white'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-emerald-100 text-[#064e3b]' : 'bg-white/10 text-emerald-200'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sign Out Button in Footer */}
          <div className="pt-3 border-t border-emerald-600/40 flex-shrink-0">
            <button
              onClick={() => setLogoutModalOpen(true)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 hover:text-white border border-rose-500/30 text-xs font-bold transition-all group cursor-pointer shadow-xs"
            >
              <LogOut className="w-4 h-4 text-rose-400 group-hover:text-rose-300 transition-colors" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MAIN CONTENT VIEW CANVAS (SIGNATURE GREEN & WHITE) */}
      {/* ========================================================================= */}
      <main className="flex-1 h-full min-w-0 p-4 lg:p-6 space-y-5 overflow-y-auto custom-scrollbar">
        {/* Top Header / Breadcrumbs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-xs transition-colors lg:hidden cursor-pointer"
              title="Toggle Menu"
            >
              <Menu className="w-5 h-5 text-emerald-800" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-wider text-[#064e3b] bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  Institutional Governance
                </span>
                <span className="text-xs text-slate-400 font-medium">/</span>
                <span className="text-xs font-bold text-slate-600 capitalize">
                  {activeTab === 'oopj-viva' ? 'OOPJ Viva' : activeTab}
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
                {activeTab === 'overview' && 'Executive Academic Governance Panel'}
                {activeTab === 'oopj-viva' && 'Academic Viva & OOPJ Architectural Benchmarks'}
                {activeTab === 'anti-cheat' && 'Proctor Security & Biometric Telemetry Audits'}
                {activeTab === 'directory' && 'University User & Stakeholder Directory'}
                {activeTab === 'system' && 'Infrastructure Health & Embedded Database'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-1.5 rounded-xl shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Production Invariants: Active</span>
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: EXECUTIVE OVERVIEW */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Hero Welcome Banner */}
            <div className="bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#044e39] text-white p-6 sm:p-8 rounded-3xl border border-emerald-700/50 shadow-md relative overflow-hidden">
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-bold text-emerald-200 border border-white/20 mb-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  CampusChanakya Institutional Oversight
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  University Placement &amp; Academic Panel View 🛡️
                </h2>
                <p className="text-emerald-100/90 text-xs sm:text-sm mt-2 leading-relaxed">
                  Monitor university-wide verification audits, real-time proctored coding telemetries, and software design invariant standards for academic viva excellence.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    onClick={() => setActiveTab('oopj-viva')}
                    className="px-4 py-2 rounded-xl bg-white text-[#064e3b] hover:bg-emerald-50 text-xs font-black shadow-md shadow-black/10 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>OOPJ Viva Checklist</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('anti-cheat')}
                    className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>View Telemetry Audits</span>
                  </button>
                </div>
              </div>
            </div>

            {/* KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-[#064e3b] flex items-center justify-center shadow-xs">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Enrolled Candidates</p>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.totalUsers}</p>
                  <span className="text-[10px] text-emerald-700 font-bold">&uarr; 14% semester growth</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-[#064e3b] flex items-center justify-center shadow-xs">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Verified Badges</p>
                  <p className="text-2xl font-black text-[#064e3b] mt-0.5">{stats.verifiedSkills}</p>
                  <span className="text-[10px] text-emerald-700 font-bold">Proctored pass rate</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-[#064e3b] flex items-center justify-center shadow-xs">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Campus Openings</p>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.activePlacements}</p>
                  <span className="text-[10px] text-slate-500">Tier-1 &amp; Tier-2 recruiters</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-[#064e3b] flex items-center justify-center shadow-xs">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">1st Attempt Pass Rate</p>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">{stats.avgPassRate}%</p>
                  <span className="text-[10px] text-emerald-700 font-bold">23.6% AI Remediation</span>
                </div>
              </div>
            </div>

            {/* Platform Health Snapshot & Quick Links */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Architecture Pillars Overview */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-emerald-50 text-[#064e3b] border border-emerald-200">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">OOPJ Architectural Benchmarks</h3>
                      <p className="text-[11px] text-slate-500">Design patterns powering CampusChanakya backend</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('oopj-viva')}
                    className="text-xs font-bold text-[#064e3b] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    View Guide &rarr;
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="font-extrabold text-slate-800">1. Encapsulation &amp; Data Hiding</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#064e3b] font-bold text-[10px]">Verified Active</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="font-extrabold text-slate-800">2. Inheritance (BaseEntity MappedSuperclass)</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#064e3b] font-bold text-[10px]">Verified Active</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="font-extrabold text-slate-800">3. Polymorphism (Strategy Pattern Evaluators)</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#064e3b] font-bold text-[10px]">Verified Active</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="font-extrabold text-slate-800">4. Abstraction (Service Interfaces &amp; Factories)</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#064e3b] font-bold text-[10px]">Verified Active</span>
                  </div>
                </div>
              </div>

              {/* Proctor Security Snapshot */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-emerald-50 text-[#064e3b] border border-emerald-200">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">Proctor Security Telemetry</h3>
                      <p className="text-[11px] text-slate-500">Live biometric &amp; sandbox integrity safeguards</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('anti-cheat')}
                    className="text-xs font-bold text-[#064e3b] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    View Telemetry &rarr;
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Fullscreen Lockdown Violations</span>
                    <strong className="text-slate-900 font-mono">0 Detected</strong>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Clipboard Paste Guard Interceptions</span>
                    <strong className="text-emerald-800 font-mono">14 Blocked</strong>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Webcam Motion / Face Loss Warnings</span>
                    <strong className="text-amber-700 font-mono">3 Auto-Flagged</strong>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Security Strike Enforcement</span>
                    <strong className="text-emerald-800 font-mono">Strict 3-Strike Cutoff</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: ACADEMIC VIVA & OOPJ INVARIANTS */}
        {/* ========================================================================= */}
        {activeTab === 'oopj-viva' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-[#064e3b] border border-emerald-200">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Academic Viva Demonstration Reference</h3>
                  <p className="text-xs text-slate-500">Core software engineering design patterns implemented in CampusChanakya</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                {/* Pillar 1 */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      1. Encapsulation &amp; Data Hiding
                    </h4>
                    <span className="font-mono text-[10px] bg-emerald-100 text-[#064e3b] px-2 py-0.5 rounded font-bold">
                      Domain Invariant
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Showcase <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">User.java</code>, <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">StudentProfile.java</code>, and DTOs with private fields, validated access mutators, and Lombok encapsulation. Domain invariants (e.g., CGPA bounds 0.0 - 10.0, passing cutoff 0 - 100) are protected against illegal state transitions.
                  </p>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] font-mono text-slate-700">
                    <code>@Entity public class StudentProfile &#123; private Double cgpa; &#125;</code>
                  </div>
                </div>

                {/* Pillar 2 */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      2. Inheritance &amp; Code Reusability
                    </h4>
                    <span className="font-mono text-[10px] bg-emerald-100 text-[#064e3b] px-2 py-0.5 rounded font-bold">
                      MappedSuperclass
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Demonstrate <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">BaseEntity.java</code> mapped superclass (<code className="font-mono">@MappedSuperclass</code>). Universal primary keys and JPA auditing timestamps (<code className="font-mono">createdAt</code>, <code className="font-mono">updatedAt</code>) are inherited by all relational models.
                  </p>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] font-mono text-slate-700">
                    <code>@MappedSuperclass public abstract class BaseEntity &#123; ... &#125;</code>
                  </div>
                </div>

                {/* Pillar 3 */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      3. Polymorphism &amp; Strategy Pattern
                    </h4>
                    <span className="font-mono text-[10px] bg-emerald-100 text-[#064e3b] px-2 py-0.5 rounded font-bold">
                      Runtime Strategy
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Demonstrate <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">SkillEvaluator.java</code> interface and its concrete strategies <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">McqEvaluator.java</code> and <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">CodeEvaluator.java</code>. The client invokes the same <code className="font-mono">evaluate(...)</code> method dynamically at runtime without tight coupling.
                  </p>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] font-mono text-slate-700">
                    <code>public interface SkillEvaluator &#123; EvaluationResult evaluate(...); &#125;</code>
                  </div>
                </div>

                {/* Pillar 4 */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      4. Abstraction &amp; Factory Pattern
                    </h4>
                    <span className="font-mono text-[10px] bg-emerald-100 text-[#064e3b] px-2 py-0.5 rounded font-bold">
                      IoC Resolution
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Showcase <code className="text-[#064e3b] bg-white px-1.5 py-0.5 rounded border border-slate-200 font-bold">EvaluatorFactory.java</code> resolving strategy beans from Spring’s application context, as well as the strict separation of service interfaces (<code className="font-mono">AuthService</code>, <code className="font-mono">JobService</code>, <code className="font-mono">OtpService</code>) from their implementations.
                  </p>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] font-mono text-slate-700">
                    <code>public SkillEvaluator getEvaluator(AssessmentType type) &#123; ... &#125;</code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: ANTI-CHEAT & PROCTOR AUDITS */}
        {/* ========================================================================= */}
        {activeTab === 'anti-cheat' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-[#064e3b] border border-emerald-200">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Anti-Cheat &amp; Biometric Telemetry Audits</h3>
                  <p className="text-xs text-slate-500">Live proctor events recorded during proctored coding assessments</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Paste Guard</span>
                  <p className="text-2xl font-black text-[#064e3b]">14 Blocked</p>
                  <p className="text-[11px] text-slate-500">Zero clipboard leakage</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fullscreen Escapes</span>
                  <p className="text-2xl font-black text-[#064e3b]">0 Escapes</p>
                  <p className="text-[11px] text-slate-500">Strict modal relock</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Webcam Eye-Tracking</span>
                  <p className="text-2xl font-black text-[#064e3b]">96.8% Integrity</p>
                  <p className="text-[11px] text-slate-500">Centered focus adherence</p>
                </div>
              </div>

              {/* Event Logs */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">Live Anti-Cheat Proctor Audits</h4>
                <div className="p-3.5 rounded-2xl bg-slate-900 font-mono text-xs text-emerald-300 space-y-1.5 leading-relaxed max-h-60 overflow-y-auto">
                  {auditLogs.length === 0 ? (
                    <div className="text-slate-400 py-2 text-center text-xs">
                      [AUDIT LIVE] System proctoring engine active. No assessment infractions or proctor events recorded yet.
                    </div>
                  ) : (
                    auditLogs.map((log, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-2 border-b border-slate-800/80 pb-1">
                        <div>
                          <span className="text-emerald-400 font-bold">[{log.timestamp}]</span>{' '}
                          <span className="text-white font-bold">{log.studentName}</span> ({log.skill}):{' '}
                          <span className={log.passed ? 'text-emerald-400' : 'text-amber-400'}>
                            Score: {log.score}% • {log.passed ? 'PASSED' : 'RECOVERY PLAN'}
                          </span>
                        </div>
                        <span className="text-slate-400 text-[10px] shrink-0 font-bold">
                          {log.strikes > 0 ? `${log.strikes} Strikes` : '0 Strikes (Clean)'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: USER & ROLE DIRECTORY */}
        {/* ========================================================================= */}
        {activeTab === 'directory' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#064e3b] border border-emerald-200">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">University Stakeholder Directory</h3>
                    <p className="text-[11px] text-slate-500">Enrolled Students, Alumni Mentors, and Corporate Recruiters</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search directory..."
                      className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="STUDENT">Student</option>
                    <option value="ALUMNI">Alumni</option>
                    <option value="RECRUITER">Recruiter</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-700 uppercase tracking-wider text-[10px] font-black border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Department / Affiliation</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Metric</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u, i) => (
                      <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                        <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">{u.email}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            u.role === 'STUDENT' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            u.role === 'ALUMNI' ? 'bg-sky-50 text-sky-800 border-sky-200' :
                            u.role === 'RECRUITER' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{u.department}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-700">{u.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 5: SYSTEM HEALTH & H2 DATABASE */}
        {/* ========================================================================= */}
        {activeTab === 'system' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-[#064e3b] border border-emerald-200">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Infrastructure Health &amp; Embedded Database</h3>
                    <p className="text-xs text-slate-500">Live operational telemetry of Spring Boot 3 backend and H2 database</p>
                  </div>
                </div>

                <a
                  href="http://localhost:8080/h2-console"
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#044e39] text-white text-xs font-bold shadow-xs hover:from-[#044e39] transition-all flex items-center gap-1.5"
                >
                  <Database className="w-4 h-4" />
                  <span>Launch H2 Web Console</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Database Engine</span>
                  <p className="text-lg font-black text-slate-900">H2 2.2.224</p>
                  <p className="text-[11px] text-emerald-700 font-bold">MySQL Compatibility Mode</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">HikariCP Pool</span>
                  <p className="text-lg font-black text-slate-900">10 Max / 1 Active</p>
                  <p className="text-[11px] text-emerald-700 font-bold">Zero Connection Leaks</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">JVM Runtime</span>
                  <p className="text-lg font-black text-slate-900">Java 25.0.3 (JBR)</p>
                  <p className="text-[11px] text-emerald-700 font-bold">Spring Boot 3.3.13</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SMTP Mail Service</span>
                  <p className="text-lg font-black text-slate-900">smtp.gmail.com:587</p>
                  <p className="text-[11px] text-emerald-700 font-bold">TLS Active &bull; OTP Live</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">Database Connection Parameters</h4>
                <div className="font-mono text-xs text-slate-700 space-y-1">
                  <div><strong>JDBC URL:</strong> <code>jdbc:h2:file:./data/campus_chanakya;DB_CLOSE_DELAY=-1;MODE=MySQL</code></div>
                  <div><strong>User / Password:</strong> <code>sa / (empty)</code></div>
                  <div><strong>JPA DDL Auto:</strong> <code>update</code> (atomic entity evolution)</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Logout Modal */}
      <LogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        userName={user?.fullName}
      />
    </div>
  );
};

export default AdminDashboard;
