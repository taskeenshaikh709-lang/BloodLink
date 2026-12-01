import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const UserProfile = () => {
  const { currentUser, updateUserProfile } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [email] = useState(currentUser?.email || '');

  const handleUpdate = (e) => {
    e.preventDefault();
    updateUserProfile(name);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-2xl mx-auto space-y-6">
        
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center space-x-3 mb-6 border-b border-slate-100 pb-4">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
              {currentUser?.name ? currentUser.name[0] : 'U'}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{currentUser?.name}</h1>
              <p className="text-xs text-slate-500 capitalize">
                {currentUser?.role?.replace('_', ' ')} Profile • Prototype Session
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4 text-sm">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email (Immutable in Prototype)
              </label>
              <input
                id="profile-email"
                type="email"
                disabled
                value={email}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>

            {currentUser?.institution_name && (
              <div>
                <label htmlFor="profile-inst" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Associated Institution
                </label>
                <input
                  id="profile-inst"
                  type="text"
                  disabled
                  value={currentUser.institution_name}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500"
                />
              </div>
            )}

            <div>
              <label htmlFor="profile-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Privacy
              </label>
              <input
                id="profile-phone"
                type="text"
                disabled
                value={currentUser?.phone_masked || '+91 98••••••••'}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-mono"
              />
              <span className="text-xs text-slate-500 mt-1 block">Phone numbers are masked to safeguard privacy.</span>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-smooth btn-press"
            >
              Save Profile Changes
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
