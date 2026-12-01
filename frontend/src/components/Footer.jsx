import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, AlertTriangle } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-200 pt-14 pb-10 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Critical Statutory Disclaimer Banner */}
        <div className="mb-12 p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-start space-x-3.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Statutory Healthcare Disclaimer</h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                BloodLink is a digital communications and availability coordination platform for licensed institutions in the Mumbai Metropolitan Region. 
                <strong className="text-white"> BloodLink never sells blood, does not collect payments for blood units, does not make clinical compatibility determinations, and does not operate transport ambulances.</strong> 
                All blood dispensation is strictly governed by the Drugs & Cosmetics Act, National Blood Transfusion Council (NBTC), and State Blood Transfusion Council (SBTC) Maharashtra.
              </p>
            </div>
          </div>
          <span className="bg-slate-700/90 text-slate-100 border border-slate-600 text-[11px] font-mono px-3 py-1.5 rounded-lg whitespace-nowrap">
            SEC. 28C COMPLIANT MODEL
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center space-x-2 text-white font-black text-lg mb-3">
              <span>BLOOD<span className="text-red-500">LINK</span></span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Eliminating friction and emergency phone rounds between hospitals and verified blood banks across Mumbai, Thane, and Navi Mumbai.
            </p>
            <div className="mt-4 inline-flex items-center space-x-2 text-xs text-emerald-400 font-medium bg-emerald-950/50 border border-emerald-500/30 px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              <span>Institutional Verification Protocol</span>
            </div>
          </div>

          <div>
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider mb-3.5">Emergency Navigation</h5>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li><Link to="/hospital/new-request" className="hover:text-white transition">New Hospital Requisition</Link></li>
              <li><Link to="/caregiver" className="hover:text-white transition">Family Emergency Helpdesk</Link></li>
              <li><Link to="/verified-directory" className="hover:text-white transition">Mumbai Blood Bank Directory</Link></li>
              <li><Link to="/safety-transfusion" className="hover:text-white transition">Transfusion Safety Guidelines</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider mb-3.5">Participating Clusters</h5>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>• Mumbai City (Parel, Dadar, Byculla)</li>
              <li>• Mumbai Suburban (Bandra, Andheri, Ghatkopar)</li>
              <li>• Thane Metropolitan Region</li>
              <li>• Navi Mumbai (Vashi, Nerul, Belapur)</li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-semibold text-xs uppercase tracking-wider mb-3.5">Reviewer Demo Hub</h5>
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              Explore role-based access for hospital teams, blood centres, caregivers, voluntary donors, and administrators.
            </p>
            <Link
              to="/demo"
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-600 transition btn-press mb-3"
            >
              Open Reviewer Sandbox
            </Link>
            <div className="flex flex-wrap gap-1.5">
              <span className="bg-slate-800 text-slate-200 text-[10px] px-2 py-0.5 rounded border border-slate-700">Hospital</span>
              <span className="bg-slate-800 text-slate-200 text-[10px] px-2 py-0.5 rounded border border-slate-700">Blood Bank</span>
              <span className="bg-slate-800 text-slate-200 text-[10px] px-2 py-0.5 rounded border border-slate-700">Caregiver</span>
              <span className="bg-slate-800 text-slate-200 text-[10px] px-2 py-0.5 rounded border border-slate-700">Donor</span>
              <span className="bg-slate-800 text-slate-200 text-[10px] px-2 py-0.5 rounded border border-slate-700">Admin</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© 2026 BloodLink Prototype. Engineered for Indian Healthcare Infrastructure &amp; Emergency Transfusion Coordination.</p>
          <div className="flex space-x-5 mt-3 sm:mt-0">
            <Link to="/privacy" className="hover:text-white transition">Privacy Notice</Link>
            <Link to="/terms" className="hover:text-white transition">Terms of Coordination</Link>
            <Link to="/safety-transfusion" className="hover:text-white transition">Clinical Protocol</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
