import React from 'react';
import { useApp } from '../context/AppContext';
import { RotateCcw, Check, Server, RefreshCw, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const DemoBanner = () => {
  const { currentUser, switchDemoRole, resetDemoData, backendStatus, checkBackendHealth } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Do not render the reviewer sandbox banner on public homepage, login, or register pages
  const isPublicPage = location.pathname === '/' ||
    location.pathname === '/BloodLink' ||
    location.pathname === '/BloodLink/' ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  if (isPublicPage) {
    return null;
  }

  // Only show on /demo or when reviewer explicitly launched from Demo Sandbox
  const showDemoToolbar = location.pathname === '/demo' || localStorage.getItem('bl_show_reviewer_toolbar') === 'true';

  if (!showDemoToolbar) {
    return null;
  }

  const demoRoles = [
    { key: 'hospital', label: 'Hospital', path: '/hospital', name: 'KEM Transfusion' },
    { key: 'blood_bank', label: 'Blood Bank', path: '/blood-bank', name: 'Tata Memorial BB' },
    { key: 'public', label: 'Caregiver', path: '/caregiver', name: 'Family Helpdesk' },
    { key: 'donor', label: 'Donor', path: '/donor', name: 'Voluntary Registry' },
    { key: 'admin', label: 'Admin', path: '/admin', name: 'System Oversight' }
  ];

  const handleCloseSandbox = () => {
    localStorage.removeItem('bl_show_reviewer_toolbar');
    navigate('/');
  };

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-white text-xs z-50">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2.5">
        
        {/* Left: Active Persona indicator */}
        <div className="flex items-center space-x-2.5 min-w-0 max-w-full">
          <span className="flex h-2 w-2 relative flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="bg-red-600/90 text-white font-mono font-bold px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider flex-shrink-0">
            Reviewer Sandbox
          </span>
          <span className="text-slate-400 text-xs hidden sm:inline flex-shrink-0">Active:</span>
          <span className="font-semibold text-slate-100 text-xs truncate">
            {currentUser?.name || 'Guest'}
          </span>
          <span className="text-slate-400 text-[11px] font-mono capitalize flex-shrink-0">
            ({currentUser ? currentUser.role.replace('_', ' ') : 'None'})
          </span>
        </div>

        {/* Center & Right: Persona Quick Switchers & Reset */}
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-1.5">
          <span className="text-slate-400 text-[11px] mr-1 hidden md:inline">Switch To:</span>
          {demoRoles.map((r) => {
            const isCurrent = currentUser?.role === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  switchDemoRole(r.key);
                  navigate(r.path);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition flex items-center space-x-1 ${
                  isCurrent
                    ? 'bg-red-600 text-white shadow-xs font-bold ring-1 ring-white/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80'
                }`}
                title={`Switch active persona to ${r.name}`}
              >
                <span>{r.label}</span>
                {isCurrent && <Check className="w-3 h-3 text-white" />}
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-700 mx-1 hidden sm:block" />

          {/* Mode / Backend Health Check */}
          <button
            type="button"
            onClick={checkBackendHealth}
            title={
              backendStatus?.useBackend && backendStatus?.connected
                ? `Connected to Flask REST API (${backendStatus.lastChecked || 'live'})`
                : backendStatus?.connected
                ? `Prototype uses LocalStorage (Optional Flask health check reachable at :5000).`
                : `Prototype uses LocalStorage demo mode (standalone browser persistence).`
            }
            className="px-2 py-1 rounded-md border text-[11px] flex items-center space-x-1.5 transition bg-slate-800 border-slate-700 text-slate-300 hover:text-white"
          >
            <Server className={`w-3 h-3 ${backendStatus?.connected ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="hidden md:inline font-mono">
              {backendStatus?.useBackend && backendStatus?.connected ? 'API: Live' : 'Mode: Local Demo'}
            </span>
            {backendStatus?.checking && <RefreshCw className="w-2.5 h-2.5 animate-spin text-slate-400" />}
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            title="Reset prototype state to initial demo seed data"
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-md border border-slate-700/80 text-[11px] flex items-center space-x-1 transition"
          >
            <RotateCcw className="w-3 h-3 text-slate-400" />
            <span className="hidden sm:inline">Reset Seed</span>
          </button>

          <button
            type="button"
            onClick={handleCloseSandbox}
            title="Hide reviewer toolbar"
            aria-label="Hide reviewer toolbar"
            className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-md border border-slate-700/80 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
