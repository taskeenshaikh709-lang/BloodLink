import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import {
  Activity,
  ArrowLeft,
  Eye,
  EyeOff,
  User,
  Hospital,
  Building2,
  Lock,
  Mail,
  AlertCircle,
  Info,
  Sun,
  Moon
} from 'lucide-react';
import { TiltCard } from '../components/TiltCard';

export const LoginPage = () => {
  const { loginUser, currentUser, logoutUser } = useApp();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // 3 Primary Roles: Patient / Family, Hospital, Blood Bank
  const [selectedRole, setSelectedRole] = useState('public'); // 'public' | 'hospital' | 'blood_bank'
  
  const rolePresets = {
    public: {
      roleKey: 'public',
      label: 'Patient / Family',
      portalTitle: 'Patient & Family Portal',
      description: 'Track requests and coordinate blood needs for your family member.',
      icon: User,
      defaultEmail: 'public@bloodlink.org',
      defaultPassword: 'demo123',
      redirectPath: '/caregiver'
    },
    hospital: {
      roleKey: 'hospital',
      label: 'Hospital',
      portalTitle: 'Hospital Transfusion Portal',
      description: 'Authorized medical officers, ICU nurses, and transfusion teams.',
      icon: Hospital,
      defaultEmail: 'hospital@bloodlink.org',
      defaultPassword: 'demo123',
      redirectPath: '/hospital'
    },
    blood_bank: {
      roleKey: 'blood_bank',
      label: 'Blood Bank',
      portalTitle: 'Blood Bank Portal',
      description: 'Form 28C licensed blood centres and component testing units.',
      icon: Building2,
      defaultEmail: 'bank@bloodlink.org',
      defaultPassword: 'demo123',
      redirectPath: '/blood-bank'
    }
  };

  const activePreset = rolePresets[selectedRole];

  const [email, setEmail] = useState(activePreset.defaultEmail);
  const [password, setPassword] = useState(activePreset.defaultPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHint, setShowForgotHint] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getDashboardPath = (role) => {
    switch (role) {
      case 'hospital': return '/hospital';
      case 'blood_bank': return '/blood-bank';
      case 'public': return '/caregiver';
      case 'donor': return '/donor';
      case 'admin': return '/admin';
      default: return '/';
    }
  };

  const handleRoleSelect = (roleKey) => {
    setSelectedRole(roleKey);
    setEmail(rolePresets[roleKey].defaultEmail);
    setPassword(rolePresets[roleKey].defaultPassword);
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const result = await loginUser(email, password, selectedRole);
      if (result?.success) {
        const fromPath = location.state?.from?.pathname;
        navigate(fromPath || activePreset.redirectPath, { replace: true });
      } else {
        setErrorMessage(result?.error || 'Invalid email or password. Please check your credentials.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 bg-hero-mesh min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center animate-fade-in">
      <div className="max-w-md w-full mx-auto">
        
        {/* Top: Logo & Back to Home */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white font-bold group-hover:bg-red-700 transition-smooth shadow-xs">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">
              BLOOD<span className="text-red-600">LINK</span>
            </span>
          </Link>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-smooth"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 text-sm text-slate-600 hover:text-slate-900 transition-smooth font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>

        {/* Existing active session banner if user returned to login */}
        {currentUser && (
          <div className="mb-4 bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-2xs">
            <span className="text-slate-600">
              Active session: <strong className="text-slate-900">{currentUser.name}</strong>
            </span>
            <div className="flex items-center space-x-2">
              <Link
                to={getDashboardPath(currentUser.role)}
                className="px-3 py-1 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logoutUser}
                className="px-2.5 py-1 text-red-600 hover:bg-red-50 rounded-lg font-medium transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Main Card with smooth entrance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs animate-fade-in-up">
          
          {/* Header */}
          <div className="mb-6 text-center">
            <span className="inline-block text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full mb-2">
              Demo Prototype Authentication
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">Welcome to BloodLink</h1>
            <p className="text-sm text-slate-600 mt-2 font-normal">
              Access your account to coordinate blood requests.
            </p>
          </div>

          {/* 3 Role Selector */}
          <div className="mb-6">
            <span id="role-select-label" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 text-center">
              Select Your Role
            </span>
            <div role="radiogroup" aria-labelledby="role-select-label" className="grid grid-cols-3 gap-2.5">
              {Object.values(rolePresets).map((preset) => {
                const Icon = preset.icon;
                const isSelected = selectedRole === preset.roleKey;
                return (
                  <TiltCard
                    key={preset.roleKey}
                    role="radio"
                    aria-checked={isSelected}
                    maxRotation={8}
                    scale={isSelected ? 1.04 : 1.02}
                    onClick={() => handleRoleSelect(preset.roleKey)}
                    className={`py-3.5 px-2 rounded-xl text-center border transition-all flex flex-col items-center justify-center space-y-1.5 ${
                      isSelected
                        ? 'border-red-600 bg-red-50/70 text-red-700 font-bold ring-2 ring-red-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-normal hover:border-slate-300'
                    }`}
                  >
                    <Icon className={`w-6 h-6 transition-transform ${isSelected ? 'text-red-600 scale-110' : 'text-slate-400'}`} />
                    <span className="text-xs leading-tight font-medium">{preset.label}</span>
                  </TiltCard>
                );
              })}
            </div>
          </div>

          {/* Selected Portal Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-6 text-xs text-slate-600 animate-fade-in">
            <div className="font-semibold text-slate-900 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-subtle-pulse" />
              <span>Signing in to {activePreset.portalTitle}</span>
            </div>
            <p className="mt-1 text-slate-500 leading-snug">{activePreset.description}</p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Field */}
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-smooth"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotHint(prev => !prev)}
                  className="text-xs text-slate-500 hover:text-red-600 hover:underline transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-smooth"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {showForgotHint && (
                <div className="mt-2 p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-start space-x-2">
                  <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>
                    Prototype password for all pre-loaded demo accounts is <code className="font-mono font-semibold bg-white px-1 rounded">demo123</code>. Local demo sessions do not support real email password resets.
                  </span>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-smooth btn-press shadow-xs hover:shadow-md mt-2"
            >
              {isSubmitting ? 'Signing In...' : `Sign In to ${activePreset.label}`}
            </button>

          </form>

          {/* Footer note */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Need a new institutional or caregiver account?{' '}
              <Link to="/register" className="font-semibold text-red-600 hover:underline">
                Create account
              </Link>
            </p>
          </div>

        </div>

        {/* Demo Helper Note for Evaluators */}
        <div className="mt-4 text-center">
          <Link
            to="/demo"
            className="text-xs text-slate-500 hover:text-slate-800 underline"
          >
            Looking for Reviewer Sandbox / Evaluator Mode? Click here
          </Link>
        </div>

      </div>
    </div>
  );
};
