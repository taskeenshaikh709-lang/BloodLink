import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { RequestChat } from '../components/RequestChat';
import {
  isActiveRequest,
  isCompletedRequest,
  isCancelledRequest,
  isHistoryRequest,
  getRequestStatusMeta,
  getResponseStatusMeta
} from '../utils/requestStatus';
import {
  Building2,
  Clock,
  CheckCircle2,
  PhoneCall,
  AlertTriangle,
  AlertCircle,
  ArrowLeft,
  FileCheck2,
  Send,
  MessageSquare,
  ShieldAlert,
  X
} from 'lucide-react';

export const RequestTrackingDetails = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    requests,
    messages,
    currentUser,
    respondToRequest,
    selectBankForFollowUp,
    updateRequestStatus
  } = useApp();

  const req = requests.find((r) => r.id === Number(id));
  const caseMessagesCount = (messages || []).filter((m) => Number(m.request_id) === Number(id)).length;

  // Blood bank response modal state
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseStatus, setResponseStatus] = useState('Availability Confirmed');
  const [reportedUnits, setReportedUnits] = useState(2);
  const [responseNote, setResponseNote] = useState('Units checked on shelf; pilot crossmatch sample tube required.');

  // Status change modal (Complete / Cancel)
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState('completed');
  const [statusReason, setStatusReason] = useState('Crossmatched units coordinated successfully.');

  // Tab between Audit Timeline and Request Coordination Chat slot
  const initialTab = searchParams.get('tab') === 'chat' ? 'chat' : 'timeline';
  const [activeRightTab, setActiveRightTab] = useState(initialTab);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'chat' || tabParam === 'timeline') {
      setActiveRightTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowResponseModal(false);
        setShowStatusModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!req) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
          <div className="w-12 h-12 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Request Not Found</h1>
          <p className="text-sm text-slate-500 mt-2">
            The requested record ID does not exist or may have been cleared during a seed reset.
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Participant permission check (prototype-level client guard)
  const isAdmin = currentUser?.role === 'admin';
  const isCreator = currentUser && req.created_by_user_id === currentUser.id;
  const isAttendingHospital =
    currentUser?.role === 'hospital' &&
    ((currentUser.institution_id && req.hospital_id === currentUser.institution_id) || isCreator);
  const isBloodBankParticipant =
    currentUser?.role === 'blood_bank' &&
    ((req.responses_summary || []).some((r) => r.blood_bank_id === currentUser.institution_id) || isActiveRequest(req.status));

  const hasAccess = isAdmin || isCreator || isAttendingHospital || isBloodBankParticipant;

  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="bg-white rounded-2xl border border-red-200 p-8 shadow-xs">
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Access Restricted</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            You do not have permission to view this blood request or its coordination messages.
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isHospitalOrAdmin = currentUser?.role === 'hospital' || currentUser?.role === 'admin';
  const canManageLifecycle = isAdmin || isAttendingHospital || isCreator;
  const isBloodBank = currentUser?.role === 'blood_bank';
  const isClosed = isHistoryRequest(req.status);
  const statusMeta = getRequestStatusMeta(req.status, currentUser?.role);

  const confirmedResponses = (req.responses_summary || []).filter(
    (r) => r.status === 'Availability Confirmed'
  );

  const handleBankSubmit = (e) => {
    e.preventDefault();
    respondToRequest(req.id, {
      status: responseStatus,
      available_units_reported: responseStatus === 'Availability Confirmed' ? reportedUnits : 0,
      response_note: responseNote
    });
    setShowResponseModal(false);
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    if (!statusReason.trim()) return;
    updateRequestStatus(req.id, targetStatus, statusReason.trim());
    setShowStatusModal(false);
  };

  const handleTabSwitch = (tab) => {
    setActiveRightTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  // Lifecycle progress steps
  const getStepProgress = () => {
    if (isCancelledRequest(req.status)) return 0;
    if (isCompletedRequest(req.status)) return 4;
    if (req.selected_bank_id) return 3;
    if (req.status === 'confirmed' || confirmedResponses.length > 0) return 2;
    return 1;
  };
  const currentStep = getStepProgress();

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <span className="text-xs font-mono bg-slate-200 text-slate-800 px-3 py-1 rounded-md font-semibold">
            CASE REF: {req.reference_no}
          </span>
        </div>

        {/* Requisition Header Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="font-mono text-xs font-bold text-slate-500 uppercase">
                  {req.reference_no}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusMeta.color}`}>
                  {statusMeta.label}
                </span>
                <span className="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize">
                  {req.urgency} Priority
                </span>
              </div>

              <div className="flex items-start sm:items-center space-x-3">
                <span className="text-2xl sm:text-3xl font-bold text-red-600 font-mono bg-red-50 px-3 py-1.5 rounded-xl border border-red-200 flex-shrink-0">
                  {req.blood_group}
                </span>
                <div>
                  <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                    {req.quantity} Unit(s) of {req.component}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Hospital: <strong className="text-slate-900">{req.hospital_name}</strong> ({req.hospital_location}) • Ref: <span className="font-mono text-slate-800">{req.patient_ref}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Role-Specific Actions */}
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
              {isBloodBank && !isClosed && (
                <button
                  type="button"
                  onClick={() => {
                    setReportedUnits(req.quantity || 1);
                    setShowResponseModal(true);
                  }}
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center space-x-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Update Blood Bank Response</span>
                </button>
              )}

              {canManageLifecycle && !isClosed && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetStatus('completed');
                      setStatusReason('Units coordinated and physical crossmatch procedure completed.');
                      setShowStatusModal(true);
                    }}
                    className="px-3.5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-xl shadow-xs transition flex items-center space-x-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Completed</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTargetStatus('cancelled');
                      setStatusReason('Requirement no longer needed.');
                      setShowStatusModal(true);
                    }}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
                  >
                    Cancel Request
                  </button>
                </div>
              )}
            </div>
          </div>

          {req.clinical_notes && (
            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 flex items-start space-x-2">
              <span className="font-semibold text-slate-800 flex-shrink-0">Notes:</span>
              <span>{req.clinical_notes}</span>
            </div>
          )}

          {/* 4-Stage Lifecycle Progress Bar */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            {isCancelledRequest(req.status) ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 font-medium text-center">
                This blood request was cancelled and is now archived in history.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                <div className={`p-3 rounded-xl border transition-smooth ${currentStep >= 1 ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                  <div className="font-semibold text-xs">1. Submitted</div>
                  <div className="text-[11px] mt-0.5">Alerts Sent</div>
                </div>

                <div className={`p-3 rounded-xl border transition-smooth ${currentStep >= 2 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'} ${currentStep === 2 ? 'ring-2 ring-emerald-500/20' : ''}`}>
                  <div className="font-semibold text-xs">2. Responses Received</div>
                  <div className="text-[11px] mt-0.5">{confirmedResponses.length} Confirmed</div>
                </div>

                <div className={`p-3 rounded-xl border transition-smooth ${currentStep >= 3 ? 'bg-purple-50 border-purple-200 text-purple-900' : 'bg-slate-50 border-slate-200 text-slate-400'} ${currentStep === 3 ? 'ring-2 ring-purple-500/20' : ''}`}>
                  <div className="font-semibold text-xs">3. Coordination</div>
                  <div className="text-[11px] mt-0.5">{req.selected_bank_id ? 'Bank Selected' : 'Pending Selection'}</div>
                </div>

                <div className={`p-3 rounded-xl border transition-smooth ${currentStep >= 4 ? 'bg-emerald-100 border-emerald-300 text-emerald-950 font-semibold' : 'bg-slate-50 border-slate-200 text-slate-400'} ${currentStep === 4 ? 'ring-2 ring-emerald-500/30' : ''}`}>
                  <div className="font-semibold text-xs">4. Completed</div>
                  <div className="text-[11px] mt-0.5">{isCompletedRequest(req.status) ? 'Resolved' : 'Pending'}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Grid: Multi-Bank Responses & Timeline / Chat */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left 2 Cols: Blood Bank Responses */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
                <div>
                  <h2 className="font-semibold text-slate-900 text-base">
                    Responses from Blood Banks ({req.responses_summary?.length || 0} Contacted)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Each licensed Form 28C blood bank reports independently. Shelf availability does not replace physical crossmatching.
                  </p>
                </div>
                <span className="text-xs bg-slate-100 font-mono text-slate-700 px-2.5 py-1 rounded font-semibold">
                  {confirmedResponses.length} Confirmed
                </span>
              </div>

              <div className="space-y-3">
                {(!req.responses_summary || req.responses_summary.length === 0) ? (
                  <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                    No verified partner blood banks matched this dispatch.
                  </div>
                ) : (
                  req.responses_summary.map((resp) => {
                    const isSelected = req.selected_bank_id === resp.blood_bank_id;
                    const isConfirmed = resp.status === 'Availability Confirmed';

                    return (
                      <div
                        key={resp.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50/50 shadow-xs ring-1 ring-blue-300'
                            : isConfirmed
                            ? 'border-emerald-300 bg-emerald-50/25'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start space-x-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              isConfirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                            }`}>
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-slate-900 text-sm">{resp.blood_bank_name}</h3>
                                {isSelected && (
                                  <span className="bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded uppercase">
                                    Selected For Coordination
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {resp.blood_bank_suburb}, {resp.blood_bank_district} • Contact: <span className="font-mono font-semibold text-slate-700">{resp.blood_bank_phone}</span>
                              </p>
                            </div>
                          </div>

                          <div className="self-start sm:self-auto">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${getResponseStatusMeta(resp.status)}`}>
                              {resp.status}
                            </span>
                          </div>
                        </div>

                        {resp.response_note && (
                          <div className="mt-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start space-x-2">
                            <MessageSquare className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-slate-700">Note: </span>
                              <span>"{resp.response_note}"</span>
                              {resp.available_units_reported > 0 && (
                                <span className="font-semibold text-emerald-700 ml-1">
                                  ({resp.available_units_reported} unit(s) reported on shelf)
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {isHospitalOrAdmin && isConfirmed && !isClosed && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={`tel:${resp.blood_bank_phone}`}
                              className="text-xs text-emerald-800 font-semibold hover:underline flex items-center space-x-1"
                            >
                              <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Call Duty Officer: {resp.blood_bank_phone}</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => selectBankForFollowUp(req.id, resp.blood_bank_id)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                                isSelected
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                              }`}
                            >
                              {isSelected ? '✓ Selected for Pilot Tube Dispatch' : 'Select for Pilot Tube Dispatch'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Mandatory Statutory Procedure Box */}
              <div className="mt-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 leading-relaxed flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Mandatory Transfusion Procedure: </strong>
                  A blood bank response does not confirm clinical compatibility, reserve blood online, or authorize release. Hospital staff or attendants must deliver the labeled EDTA pilot tube in an insulated carrier with a doctor-signed requisition form for laboratory crossmatching.
                </div>
              </div>

            </div>
          </div>

          {/* Right Col: Audit Timeline & Case Chat */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
              
              {/* Tab Selector */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 text-xs font-semibold">
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => handleTabSwitch('timeline')}
                    className={`flex items-center space-x-1.5 transition ${
                      activeRightTab === 'timeline' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>Activity Log</span>
                  </button>

                  <span className="text-slate-300">|</span>

                  <button
                    type="button"
                    onClick={() => handleTabSwitch('chat')}
                    className={`flex items-center space-x-1.5 transition ${
                      activeRightTab === 'chat' ? 'text-red-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Messages</span>
                    <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-800 font-mono font-semibold">
                      {caseMessagesCount}
                    </span>
                  </button>
                </div>
              </div>

              {/* TAB 1: AUDIT TIMELINE */}
              {activeRightTab === 'timeline' && (
                <div className="relative border-l-2 border-slate-200 ml-2.5 space-y-4">
                  {(req.events || []).length === 0 ? (
                    <p className="pl-4 text-xs text-slate-500">No events recorded yet.</p>
                  ) : (
                    req.events.map((ev) => (
                      <div key={ev.id} className="relative pl-5 text-xs">
                        <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-red-600 ring-4 ring-white" />
                        <div className="font-semibold text-slate-900">
                          {ev.event_type.replace(/_/g, ' ')}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {ev.actor_name}
                        </div>
                        <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                          {ev.details}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 2: REQUEST-SPECIFIC CHAT */}
              {activeRightTab === 'chat' && (
                <RequestChat requestId={req.id} req={req} />
              )}

            </div>
          </div>

        </div>

        {/* MODAL: BLOOD BANK UPDATING REQUISITION RESPONSE */}
        {showResponseModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tracking-bb-resp-title"
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
          >
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 dark:border-slate-700 animate-modal-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 id="tracking-bb-resp-title" className="font-semibold text-slate-900 text-base">
                  Update Blood Bank Response
                </h3>
                <button
                  type="button"
                  onClick={() => setShowResponseModal(false)}
                  aria-label="Close modal"
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleBankSubmit} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="tr-resp-status" className="block font-semibold text-slate-700 mb-1">
                    Availability Response *
                  </label>
                  <select
                    id="tr-resp-status"
                    value={responseStatus}
                    onChange={(e) => setResponseStatus(e.target.value)}
                    className="w-full text-sm px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Availability Confirmed">Availability Confirmed (Stock Checked)</option>
                    <option value="Not Available">Not Available (0 Units)</option>
                    <option value="Acknowledged">Acknowledged (Checking Reserve)</option>
                    <option value="More Information Required">More Information Required</option>
                  </select>
                </div>

                {responseStatus === 'Availability Confirmed' && (
                  <div>
                    <label htmlFor="tr-resp-units" className="block font-semibold text-slate-700 mb-1">
                      Available Units on Shelf *
                    </label>
                    <input
                      id="tr-resp-units"
                      type="number"
                      min="1"
                      max="50"
                      required
                      value={reportedUnits}
                      onChange={(e) => setReportedUnits(e.target.value)}
                      className="w-full text-sm px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="tr-resp-note" className="block font-semibold text-slate-700 mb-1">
                    Coordination Note
                  </label>
                  <textarea
                    id="tr-resp-note"
                    rows="3"
                    value={responseNote}
                    onChange={(e) => setResponseNote(e.target.value)}
                    placeholder="e.g. Please send pilot tube in insulated box with doctor requisition letter..."
                    className="w-full text-sm px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900">
                  Confirming shelf availability does not guarantee clinical compatibility or release blood. Physical pilot tube crossmatching remains required.
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowResponseModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold"
                  >
                    Save Response
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: MARK REQUEST STATUS (COMPLETED / CANCELLED) */}
        {showStatusModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tracking-status-modal-title"
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
          >
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 dark:border-slate-700 animate-modal-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 id="tracking-status-modal-title" className="font-semibold text-slate-900 text-base">
                  {targetStatus === 'completed' ? 'Mark Request as Completed' : 'Cancel Blood Request'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  aria-label="Close modal"
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="tr-status-reason" className="block font-semibold text-slate-700 mb-1">
                    Resolution Reason *
                  </label>
                  <textarea
                    id="tr-status-reason"
                    rows="3"
                    required
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Enter reason for closing or cancelling..."
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowStatusModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-2 text-white font-semibold rounded-xl transition ${
                      targetStatus === 'completed' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    Confirm {targetStatus === 'completed' ? 'Completion' : 'Cancellation'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
