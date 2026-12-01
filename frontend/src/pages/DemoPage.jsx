import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TiltCard } from '../components/TiltCard';
import {
  Sparkles,
  Hospital,
  Building2,
  User,
  HeartHandshake,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export const DemoPage = () => {
  const { switchDemoRole, resetDemoData, currentUser } = useApp();
  const navigate = useNavigate();

  const demoRoles = [
    {
      key: 'hospital',
      title: 'Hospital Transfusion Team',
      persona: 'Dr. Ananya Sen (Transfusion Officer)',
      institution: 'KEM Hospital & Seth GS Medical College',
      path: '/hospital',
      icon: Hospital,
      description: 'Create emergency requisitions, track multi-bank responses, and dispatch pilot sample tubes.'
    },
    {
      key: 'blood_bank',
      title: 'Licensed Blood Centre',
      persona: 'Kavita Deshmukh (Blood Centre In-Charge)',
      institution: 'Tata Memorial Hospital Blood Centre (Form 28C)',
      path: '/blood-bank',
      icon: Building2,
      description: 'Review incoming blood requirements, confirm stock availability, and manage component inventory.'
    },
    {
      key: 'public',
      title: 'Patient & Family Caregiver',
      persona: 'Rohit K. Mehta (Family Caregiver)',
      institution: 'Lilavati Hospital Admitted Patient',
      path: '/caregiver',
      icon: User,
      description: 'Submit urgent family requirements, follow 4-step checklist, and communicate with blood banks.'
    },
    {
      key: 'donor',
      title: 'Voluntary Blood Donor',
      persona: 'Pooja Nair (Voluntary O- Donor)',
      institution: 'Mumbai Suburban Voluntary Registry',
      path: '/donor',
      icon: HeartHandshake,
      description: 'Manage donation eligibility, view urgent shortage drives, and record consent.'
    },
    {
      key: 'admin',
      title: 'System Administrator',
      persona: 'Dr. Rajesh Sharma (Regulatory Admin)',
      institution: 'State Blood Transfusion Council (SBTC Oversight)',
      path: '/admin',
      icon: ShieldCheck,
      description: 'Inspect Form 28C licenses, audit immutable access logs, and configure platform rules.'
    }
  ];

  const handleLaunch = (roleKey, path) => {
    switchDemoRole(roleKey);
    localStorage.setItem('bl_show_reviewer_toolbar', 'true');
    navigate(path);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-1.5 text-sm text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Reviewer & Evaluator Sandbox</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Explore BloodLink by Role
              </h1>
              <p className="text-sm text-slate-600 mt-2 max-w-xl">
                Choose any pre-configured persona below to enter their role dashboard immediately with realistic Mumbai healthcare scenarios pre-loaded.
              </p>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Seed Data</span>
            </button>
          </div>
        </div>

        {/* Persona Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {demoRoles.map((role) => {
            const Icon = role.icon;
            const isCurrent = currentUser?.role === role.key;
            return (
              <TiltCard
                key={role.key}
                maxRotation={5}
                scale={1.02}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-card flex flex-col justify-between"
              >
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-red-600" />
                      </div>
                      {isCurrent && (
                        <span className="text-[11px] bg-red-50 text-red-700 px-2.5 py-0.5 rounded-full font-semibold">
                          Currently Active
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{role.title}</h3>
                    <div className="text-xs font-medium text-slate-500 mt-0.5">{role.persona}</div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{role.institution}</div>
                    <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleLaunch(role.key, role.path)}
                      className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-smooth btn-press flex items-center justify-center space-x-2 shadow-xs"
                    >
                      <span>Launch as {role.title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>

      </div>
    </div>
  );
};
