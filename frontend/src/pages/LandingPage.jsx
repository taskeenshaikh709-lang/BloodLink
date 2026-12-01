import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Hero3DVisual } from '../components/Hero3DVisual';
import { TiltCard } from '../components/TiltCard';
import { ScrollReveal, AnimatedCounter } from '../components/ScrollReveal';
import {
  Activity,
  ArrowRight,
  Building2,
  Users,
  ShieldCheck,
  Clock,
  Layers
} from 'lucide-react';

export const LandingPage = () => {
  const { institutions } = useApp();

  const verifiedBanksCount = (institutions || []).filter(
    (i) => i.institution_type === 'blood_bank' && i.verification_status === 'verified'
  ).length;

  const totalHospitalsCount = (institutions || []).filter(
    (i) => i.institution_type === 'hospital'
  ).length;

  return (
    <div className="bg-white dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 flex flex-col">
      
      {/* ===================================================================
          1. HERO SECTION — Startup-Grade Composition & Floating 3D Medical Visual
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 py-14 sm:py-20 lg:py-24 bg-slate-50/50 bg-hero-mesh">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Column: Typography & Primary Actions */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 bg-red-50 dark:bg-red-950/50 border border-red-200/80 dark:border-red-500/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-red-700 dark:text-red-300 mb-6 animate-fade-in shadow-xs">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-subtle-pulse" />
                <span>Emergency Blood Coordination Platform • Mumbai Region</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight leading-[1.15] animate-fade-in-up">
                Connecting Emergency Patients, Hospitals, &amp;{' '}
                <span className="text-red-600 dark:text-red-400">Licensed Blood Banks</span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed animate-fade-in-up-delay-1 font-normal">
                BloodLink replaces frantic, multi-hour phone calls with a centralized digital coordination layer. Broadcast emergency requisitions simultaneously to verified Form 28C blood centres across Mumbai.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 animate-fade-in-up-delay-2">
                <Link
                  to="/login"
                  className="group w-full sm:w-auto px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-md hover:shadow-xl btn-press flex items-center justify-center space-x-2 text-base"
                >
                  <span>Login to Coordinate</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                
                <Link
                  to="/how-it-works"
                  className="w-full sm:w-auto px-7 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 btn-press flex items-center justify-center space-x-2 text-base shadow-xs"
                >
                  <span>How It Works</span>
                </Link>
              </div>

              {/* Statutory Healthcare Notice */}
              <div className="mt-8 p-4 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 rounded-xl text-left max-w-2xl mx-auto lg:mx-0 text-xs text-amber-900 dark:text-amber-200 leading-relaxed animate-fade-in flex items-start space-x-3">
                <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">Statutory Healthcare Notice</span>
                  BloodLink is a software coordination layer. It does not sell or store blood units. Physical crossmatching, pilot tube submission, and clinical compatibility testing remain strictly mandatory under the Drugs and Cosmetics Act.
                </div>
              </div>
            </div>

            {/* Right Column: Floating 3D Medical Illustration */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <Hero3DVisual />
            </div>

          </div>
        </div>
      </section>

      {/* ===================================================================
          2. HOW BLOODLINK WORKS (3 SIMPLE STEPS)
      ==================================================================== */}
      <section className="py-16 sm:py-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center mb-12">
              <span className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
                Streamlined Clinical Workflow
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                How BloodLink Works
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-2 max-w-xl mx-auto">
                A structured 3-step workflow ensuring speed, clarity, and patient safety.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <ScrollReveal delay={40}>
              <TiltCard className="h-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 transition-card hover-card-elevate">
                <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-500/30 flex items-center justify-center font-bold text-lg mb-5 shadow-xs">
                  1
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Create Request</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Hospital teams or family members submit blood requirements including blood group, component units, and clinical urgency.
                </p>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={110}>
              <TiltCard className="h-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 transition-card hover-card-elevate">
                <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-500/30 flex items-center justify-center font-bold text-lg mb-5 shadow-xs">
                  2
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Blood Banks Respond</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Licensed Form 28C blood centres review incoming requests promptly and confirm current shelf availability.
                </p>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={180}>
              <TiltCard className="h-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 transition-card hover-card-elevate">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-500/30 flex items-center justify-center font-bold text-lg mb-5 shadow-xs">
                  3
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Coordinate &amp; Collect</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Hospital dispatches pilot sample tubes for physical crossmatch and collection without cold-chain delays.
                </p>
              </TiltCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================================================================
          3. PLATFORM STAKEHOLDERS & NETWORK FOOTPRINT
      ==================================================================== */}
      <section className="py-16 sm:py-20 bg-slate-50/50 dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center mb-12">
              <span className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
                Role-Based Architecture
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                Built for Critical Care Coordination
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-2 max-w-xl mx-auto">
                Connecting every authorized stakeholder through a unified, auditable healthcare portal.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ScrollReveal delay={40}>
              <TiltCard className="h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 transition-card hover-card-elevate">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-500/30 flex items-center justify-center mb-5">
                  <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Patients &amp; Families</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Track blood request status in real time, view participating centres, and access verified emergency coordination channels.
                </p>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={110}>
              <TiltCard className="h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 transition-card hover-card-elevate">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-500/30 flex items-center justify-center mb-5">
                  <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Hospitals</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Broadcast emergency transfusion requisitions, prevent duplicate requests, and coordinate pilot tube delivery cleanly.
                </p>
              </TiltCard>
            </ScrollReveal>

            <ScrollReveal delay={180}>
              <TiltCard className="h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 transition-card hover-card-elevate">
                <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200/70 dark:border-red-500/30 flex items-center justify-center mb-5">
                  <Building2 className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Blood Banks</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Form 28C licensed centres manage incoming emergency queries, flag stale counts, and report live shelf availability.
                </p>
              </TiltCard>
            </ScrollReveal>
          </div>

          {/* Genuine Database / Demo Network Metrics */}
          <ScrollReveal delay={80}>
            <div className="mt-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="text-center mb-6">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Active Prototype Directory Footprint (Mumbai Metropolitan Cluster)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center items-center">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-center space-x-2 text-3xl font-bold text-slate-900 dark:text-white">
                    <Layers className="w-6 h-6 text-red-600 dark:text-red-400" />
                    <AnimatedCounter value={verifiedBanksCount} />
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1.5">
                    Licensed Blood Centres Loaded
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-center space-x-2 text-3xl font-bold text-slate-900 dark:text-white">
                    <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    <AnimatedCounter value={totalHospitalsCount} />
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1.5">
                    Partner Hospital Nodes Loaded
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-center space-x-2 text-3xl font-bold text-slate-900 dark:text-white">
                    <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    <span>24/7</span>
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1.5">
                    Digital Coordination Layer
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <div className="text-center mt-12">
            <Link
              to="/login"
              className="group inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-base font-semibold text-red-600 dark:text-red-400 hover:border-red-300 dark:hover:border-red-500/50 shadow-xs transition-smooth btn-press"
            >
              <span>Access Account to Get Started</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

        </div>
      </section>

    </div>
  );
};
