import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TiltCard } from '../components/TiltCard';
import { AnimatedCounter } from '../components/ScrollReveal';
import {
  isActiveRequest,
  isHistoryRequest,
  getRequestStatusMeta
} from '../utils/requestStatus';
import {
  Plus,
  Clock,
  ChevronRight,
  MessageSquare,
  X,
  Activity,
  Droplets,
  CheckCircle2
} from 'lucide-react';

export const HospitalDashboard = () => {
  const { requests, messages, currentUser, selectBankForFollowUp } = useApp();

  // Navigation: 'overview' | 'active' | 'messages' | 'history'
  const [activeNav, setActiveNav] = useState('overview');
  const [inspectModalReq, setInspectModalReq] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && inspectModalReq) {
        setInspectModalReq(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectModalReq]);

  // Scope strictly to the signed-in hospital institution (or all for admin)
  const hospitalRequests = currentUser?.role === 'admin'
    ? requests
    : requests.filter(
        (r) =>
          (currentUser?.institution_id && r.hospital_id === currentUser.institution_id) ||
          r.created_by_user_id === currentUser?.id
      );

  const activeRequests = hospitalRequests.filter((r) => isActiveRequest(r.status));
  const historyRequests = hospitalRequests.filter((r) => isHistoryRequest(r.status));

  const totalUnitsNeeded = activeRequests.reduce((sum, r) => sum + (Number(r.quantity) || 0), 0);
  const totalResponses = activeRequests.reduce((sum, r) => {
    const count = (r.responses_summary || []).filter(
      (resp) => resp.status && resp.status !== 'Sent' && resp.status !== 'Cancelled'
    ).length;
    return sum + count;
  }, 0);

  const confirmedReqCount = activeRequests.filter((r) =>
    (r.responses_summary || []).some((resp) => resp.status === 'Availability Confirmed')
  ).length;
  const respondedReqCount = activeRequests.filter((r) => {
    const hasConfirmed = (r.responses_summary || []).some((resp) => resp.status === 'Availability Confirmed');
    const hasResponded = (r.responses_summary || []).some((resp) => resp.status && resp.status !== 'Sent' && resp.status !== 'Cancelled');
    return !hasConfirmed && hasResponded;
  }).length;
  const awaitingReqCount = Math.max(0, activeRequests.length - confirmedReqCount - respondedReqCount);

  const handleSelectBank = (reqId, bankId) => {
    selectBankForFollowUp(reqId, bankId);
    setInspectModalReq(null);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Welcome Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs animate-fade-in-up">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              {currentUser?.institution_name || 'Hospital Transfusion Unit'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Hospital Dashboard
            </h1>
            <p className="text-base text-slate-600 mt-2 max-w-xl leading-relaxed">
              Create and coordinate emergency blood requests directly with verified Mumbai blood banks.
            </p>
          </div>

          <Link
            to="/hospital/new-request"
            className="inline-flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-smooth btn-press shadow-xs hover:shadow-md self-start sm:self-auto text-base"
          >
            <Plus className="w-5 h-5" />
            <span>Create Request</span>
          </Link>
        </div>

        {/* Essential Navigation */}
        <div className="flex border-b border-slate-200 space-x-6 sm:space-x-8 text-base overflow-x-auto whitespace-nowrap">
          <button
            type="button"
            onClick={() => setActiveNav('overview')}
            className={`pb-3 font-medium transition-smooth border-b-2 ${
              activeNav === 'overview'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('active')}
            className={`pb-3 font-medium transition-smooth border-b-2 flex items-center space-x-2 ${
              activeNav === 'active'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Active Requests</span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-semibold">
              {activeRequests.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('messages')}
            className={`pb-3 font-medium transition-smooth border-b-2 ${
              activeNav === 'messages'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Messages
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('history')}
            className={`pb-3 font-medium transition-smooth border-b-2 flex items-center space-x-2 ${
              activeNav === 'history'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>History</span>
            {historyRequests.length > 0 && (
              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-semibold">
                {historyRequests.length}
              </span>
            )}
          </button>
        </div>

        {/* 3 Statistics with 3D Depth & Real Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Requests</span>
              <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-slate-900 dark:text-white mt-2">
              <AnimatedCounter value={activeRequests.length} />
            </div>
          </TiltCard>
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Units Needed</span>
              <span className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-red-600 dark:text-red-400 mt-2">
              <AnimatedCounter value={totalUnitsNeeded} />
            </div>
          </TiltCard>
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Responses Received</span>
              <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-blue-600 dark:text-blue-400 mt-2">
              <AnimatedCounter value={totalResponses} />
            </div>
          </TiltCard>
        </div>

        {/* Genuine Requisition Coverage Progress Visualization */}
        {activeRequests.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Requisition Coverage ({activeRequests.length} Open)
              </span>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>Confirmed ({confirmedReqCount})</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span>Other Response ({respondedReqCount})</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span>Awaiting ({awaitingReqCount})</span>
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              {confirmedReqCount > 0 && (
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${(confirmedReqCount / activeRequests.length) * 100}%` }}
                />
              )}
              {respondedReqCount > 0 && (
                <div
                  className="bg-blue-500 h-full transition-all duration-500"
                  style={{ width: `${(respondedReqCount / activeRequests.length) * 100}%` }}
                />
              )}
              {awaitingReqCount > 0 && (
                <div
                  className="bg-amber-400 h-full transition-all duration-500"
                  style={{ width: `${(awaitingReqCount / activeRequests.length) * 100}%` }}
                />
              )}
            </div>
          </div>
        )}

        {/* Active / Overview List */}
        {(activeNav === 'overview' || activeNav === 'active') && (
          <div key={`hosp-tab-${activeNav}`} className="space-y-4 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Active Requisitions</h2>
              <span className="text-sm text-slate-500">{activeRequests.length} in progress</span>
            </div>

            {activeRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center">
                <p className="text-base font-semibold text-slate-800">No active hospital requests</p>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  Raise an emergency blood requisition to check availability across verified Form 28C blood centres.
                </p>
                <Link
                  to="/hospital/new-request"
                  className="inline-block mt-5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-xl transition-smooth btn-press"
                >
                  Create Request
                </Link>
              </div>
            ) : (
              activeRequests.map((req) => {
                const statusMeta = getRequestStatusMeta(req.status, 'hospital');
                const respondedList = (req.responses_summary || []).filter(
                  (r) => r.status && r.status !== 'Sent' && r.status !== 'Cancelled'
                );
                const confirmedList = respondedList.filter(
                  (r) => r.status === 'Availability Confirmed'
                );

                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs transition-card hover-card-elevate space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-mono font-semibold text-slate-900">{req.reference_no}</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 flex items-center space-x-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Required by: {req.required_by}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <span className="text-xs text-slate-500 block">Blood Group</span>
                        <div className="text-2xl font-bold text-red-600 mt-0.5">{req.blood_group}</div>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Units Requested</span>
                        <div className="text-base font-semibold text-slate-900 mt-0.5">{req.quantity} Units</div>
                        <span className="text-xs text-slate-500 block truncate">{req.component}</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Patient Ref</span>
                        <div className="text-sm font-semibold text-slate-800 mt-0.5">{req.patient_ref}</div>
                        <span className="text-xs text-slate-500 block truncate">{req.treating_department || 'Emergency'}</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Responses</span>
                        <div className="text-sm font-semibold text-slate-900 mt-0.5">
                          {confirmedList.length > 0 ? (
                            <span className="text-emerald-600">{confirmedList.length} Confirmed</span>
                          ) : (
                            <span>{respondedList.length} Received</span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 block">across Mumbai network</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-slate-600">
                        {confirmedList.length > 0 ? (
                          <span className="text-emerald-700 font-medium">
                            Confirmed shelf stock at: {confirmedList.map((c) => c.blood_bank_name).join(', ')}
                          </span>
                        ) : (
                          <span>Awaiting responses from partner blood centres.</span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {confirmedList.length > 0 && !req.selected_bank_id && (
                          <button
                            type="button"
                            onClick={() => setInspectModalReq(req)}
                            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold transition"
                          >
                            Select Bank for Courier
                          </button>
                        )}

                        <Link
                          to={`/requests/${req.id}`}
                          className="inline-flex items-center space-x-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
                        >
                          <span>View Details</span>
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Messages Tab */}
        {activeNav === 'messages' && (
          <div key="hosp-tab-messages" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Case Messages</h2>
            {hospitalRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No requisitions found for this hospital.
              </div>
            ) : (
              hospitalRequests.map((req) => {
                const reqMessages = (messages || []).filter((m) => Number(m.request_id) === Number(req.id));
                const latestMsg = reqMessages[reqMessages.length - 1];
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm font-semibold text-slate-900">{req.reference_no}</span>
                        <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">
                          {req.blood_group} • {req.quantity} Units
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 truncate">
                        {latestMsg
                          ? `${latestMsg.sender_name}: "${latestMsg.message}"`
                          : 'No coordination messages posted yet.'}
                      </p>
                    </div>
                    <Link
                      to={`/requests/${req.id}?tab=chat`}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition self-start sm:self-auto flex-shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Open Chat ({reqMessages.length})</span>
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* History Tab */}
        {activeNav === 'history' && (
          <div key="hosp-tab-history" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Request History</h2>
            {historyRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No completed or cancelled requisitions in history yet.
              </div>
            ) : (
              historyRequests.map((req) => {
                const statusMeta = getRequestStatusMeta(req.status, 'hospital');
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm font-semibold text-slate-900">{req.reference_no}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {req.blood_group} • {req.quantity} Units ({req.component}) • Patient Ref: {req.patient_ref}
                      </div>
                    </div>
                    <Link
                      to={`/requests/${req.id}`}
                      className="text-xs font-semibold text-slate-800 hover:text-red-600 underline"
                    >
                      View Record
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Modal: Select Blood Bank */}
        {inspectModalReq && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="select-bank-modal-title"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4 animate-modal-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 id="select-bank-modal-title" className="text-base font-semibold text-slate-900">
                  Select Blood Bank for Pilot Sample Tube Dispatch
                </h3>
                <button
                  type="button"
                  onClick={() => setInspectModalReq(null)}
                  aria-label="Close modal"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Select a centre that confirmed stock availability. Physical submission of sample tube &amp; clinical crossmatch remain mandatory before blood release.
              </p>

              <div className="space-y-2">
                {inspectModalReq.responses_summary?.map((resp) => {
                  const isConfirmed = resp.status === 'Availability Confirmed';
                  return (
                    <div
                      key={resp.blood_bank_id}
                      className={`p-3.5 border rounded-xl flex items-center justify-between gap-3 transition ${
                        isConfirmed ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200 bg-slate-50/60 opacity-75'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-slate-900 truncate">{resp.blood_bank_name}</div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {resp.status}{isConfirmed ? ` • ${resp.available_units_reported || 0} Units reported` : ''}
                        </div>
                      </div>
                      {isConfirmed ? (
                        <button
                          type="button"
                          onClick={() => handleSelectBank(inspectModalReq.id, resp.blood_bank_id)}
                          className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg flex-shrink-0"
                        >
                          Select Centre
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 font-medium flex-shrink-0">
                          Not Confirmed
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
