import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * ProtectedRoute Guard
 * Restricts access to routes based on user authentication and role authorization.
 * If user does not have permission, displays a clean medical access denial banner or redirects.
 */
export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-8 max-w-xl mx-auto">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Access Restricted</h2>
          <p className="text-slate-600 text-sm mb-6 leading-relaxed">
            Your current logged-in role (<span className="font-semibold text-slate-900 capitalize font-mono">{currentUser.role.replace('_', ' ')}</span>) does not have authorization to view this clinical or administrative partition.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-6 text-xs text-slate-600 text-left">
            <p className="font-semibold text-slate-800 mb-1">Required Permissions:</p>
            <p>One of: {allowedRoles.map(r => r.replace('_', ' ')).join(', ')}</p>
            <p className="mt-1 text-slate-500">
              In reviewer sandbox mode, you can quickly switch roles using the banner at the top of the screen.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Home</span>
            </Link>
            <Link
              to={
                currentUser.role === 'hospital'
                  ? '/hospital'
                  : currentUser.role === 'blood_bank'
                  ? '/blood-bank'
                  : currentUser.role === 'admin'
                  ? '/admin'
                  : currentUser.role === 'donor'
                  ? '/donor'
                  : '/caregiver'
              }
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-xs transition"
            >
              <span>Go to Your Role Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};
