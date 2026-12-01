import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TiltCard } from '../components/TiltCard';
import { AnimatedCounter } from '../components/ScrollReveal';
import {
  isActiveRequest,
  isCompletedRequest,
  isHistoryRequest,
  getRequestStatusMeta
} from '../utils/requestStatus';
import {
  Plus,
  Clock,
  MessageSquare,
  AlertCircle,
  X,
  ChevronRight,
  AlertTriangle,
  Activity,
  CheckCircle2
} from 'lucide-react';

const EMPTY_CAREGIVER_FORM = {
  hospital_name: '',
  hospital_location: '',
  patient_ref: '',
  blood_group: 'B+',
  component: 'Packed Red Blood Cells (PRBC)',
  quantity: 2,
  urgency: 'high',
  required_by: 'Within 2-4 Hours',
  clinical_notes: ''
};

export const CaregiverDashboard = () => {
  const { requests, messages, currentUser, createRequest, showToast } = useApp();
  const navigate = useNavigate();

  // Navigation tab: 'overview' | 'requests' | 'messages' | 'history'
  const [activeNav, setActiveNav] = useState('overview');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [formData, setFormData] = useState(EMPTY_CAREGIVER_FORM);
  const [formError, setFormError] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  // Escape key handler for modal accessibility
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && showCreateModal) {
        setShowCreateModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCreateModal]);

  // Scope strictly to the signed-in patient/family user (or all public requests for admin)
  const myRequests = currentUser?.role === 'admin'
    ? requests
    : requests.filter((r) => r.created_by_user_id === currentUser?.id);

  const activeRequests = myRequests.filter((r) => isActiveRequest(r.status));
  const completedRequests = myRequests.filter((r) => isCompletedRequest(r.status));
  const historyRequests = myRequests.filter((r) => isHistoryRequest(r.status));

  // Count actual responses received from blood banks (exclude initial 'Sent' / 'Cancelled')
  const totalResponsesReceived = activeRequests.reduce((acc, req) => {
    const responded = (req.responses_summary || []).filter(
      (r) => r.status && r.status !== 'Sent' && r.status !== 'Cancelled'
    ).length;
    return acc + responded;
  }, 0);

  const submitConfirmedRequest = async () => {
    const newReq = await createRequest({
      ...formData,
      hospital_name: formData.hospital_name.trim(),
      hospital_location: formData.hospital_location.trim(),
      patient_ref: formData.patient_ref.trim(),
      contact_person: currentUser?.name || 'Family Caregiver'
    });
    if (newReq?.id) {
      setShowCreateModal(false);
      setDuplicateWarning(null);
      setFormError('');
      setFormData(EMPTY_CAREGIVER_FORM);
      navigate(`/requests/${newReq.id}`);
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const cleanHospital = formData.hospital_name.trim();
    const cleanLocation = formData.hospital_location.trim();
    const cleanPatientRef = formData.patient_ref.trim();
    const qty = Number(formData.quantity);

    if (!cleanHospital) {
      setFormError('Please enter the attending hospital name.');
      return;
    }
    if (!cleanLocation) {
      setFormError('Please enter the hospital suburb or area (e.g. Bandra West, Parel).');
      return;
    }
    if (!cleanPatientRef || cleanPatientRef.length < 3) {
      setFormError('Please enter a valid hospital patient reference or bed code (minimum 3 characters, no patient names).');
      return;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      setFormError('Units needed must be a whole number between 1 and 10.');
      return;
    }

    // Check duplicate active request
    const duplicate = activeRequests.find(
      (r) =>
        r.patient_ref.toLowerCase() === cleanPatientRef.toLowerCase() &&
        r.blood_group === formData.blood_group &&
        r.component === formData.component
    );

    if (duplicate && !duplicateWarning) {
      setDuplicateWarning({
        reference_no: duplicate.reference_no,
        message: `You already have an active request (${duplicate.reference_no}) for reference "${cleanPatientRef}" (${formData.blood_group} ${formData.component}).`
      });
      return;
    }

    submitConfirmedRequest();
  };

  const openNewModal = () => {
    setFormError('');
    setDuplicateWarning(null);
    setShowCreateModal(true);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Welcome Section & Primary Action */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs animate-fade-in-up">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Welcome to BloodLink
            </h1>
            <p className="text-base text-slate-600 mt-2 max-w-xl leading-relaxed font-normal">
              Track your blood requests and coordinate with blood banks through one platform.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-smooth btn-press shadow-xs hover:shadow-md self-start sm:self-auto text-base"
          >
            <Plus className="w-5 h-5" />
            <span>Create Blood Request</span>
          </button>
        </div>

        {/* Dashboard Navigation */}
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
            onClick={() => setActiveNav('requests')}
            className={`pb-3 font-medium transition-smooth border-b-2 flex items-center space-x-2 ${
              activeNav === 'requests'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>My Requests</span>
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
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Active Requests</span>
              <span className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-slate-900 dark:text-white mt-2 tracking-tight">
              <AnimatedCounter value={activeRequests.length} />
            </div>
          </TiltCard>
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Responses Received</span>
              <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-blue-600 dark:text-blue-400 mt-2 tracking-tight">
              <AnimatedCounter value={totalResponsesReceived} />
            </div>
          </TiltCard>
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Requests Completed</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-emerald-600 dark:text-emerald-400 mt-2 tracking-tight">
              <AnimatedCounter value={completedRequests.length} />
            </div>
          </TiltCard>
        </div>

        {/* Active Requests View */}
        {(activeNav === 'overview' || activeNav === 'requests') && (
          <div key={`cg-tab-${activeNav}`} className="space-y-4 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900">Active Requests</h2>
              <span className="text-sm text-slate-500">{activeRequests.length} in progress</span>
            </div>

            {activeRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center">
                <p className="text-base font-semibold text-slate-800">No active blood requests</p>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  When you submit a blood requirement, it will appear here so you can track blood bank responses and send logistics messages.
                </p>
                <button
                  type="button"
                  onClick={openNewModal}
                  className="mt-5 px-5 py-2.5 bg-red-600 text-white font-semibold text-sm rounded-xl hover:bg-red-700 transition-smooth btn-press"
                >
                  Create Blood Request
                </button>
              </div>
            ) : (
              activeRequests.map((req) => {
                const statusMeta = getRequestStatusMeta(req.status, 'public');
                const respondedList = (req.responses_summary || []).filter(
                  (r) => r.status && r.status !== 'Sent' && r.status !== 'Cancelled'
                );
                const confirmedCount = respondedList.filter(
                  (r) => r.status === 'Availability Confirmed'
                ).length;

                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs transition-card hover-card-elevate space-y-4 animate-fade-in"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-mono font-semibold text-slate-800">
                          {req.reference_no}
                        </span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <span className="text-xs text-slate-500 flex items-center space-x-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Required: {req.required_by}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <span className="text-xs text-slate-500 block">Blood Group</span>
                        <div className="text-xl font-bold text-red-600 mt-0.5">{req.blood_group}</div>
                      </div>

                      <div>
                        <span className="text-xs text-slate-500 block">Units Requested</span>
                        <div className="text-base font-semibold text-slate-900 mt-0.5">{req.quantity} Units</div>
                        <span className="text-xs text-slate-500 block truncate">{req.component}</span>
                      </div>

                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-xs text-slate-500 block">Hospital</span>
                        <div className="text-sm font-semibold text-slate-900 mt-0.5 truncate">{req.hospital_name}</div>
                        <span className="text-xs text-slate-500 block">Ref: {req.patient_ref}</span>
                      </div>

                      <div>
                        <span className="text-xs text-slate-500 block">Responses Received</span>
                        <div className="text-sm font-semibold text-slate-900 mt-0.5">
                          {confirmedCount > 0 ? (
                            <span className="text-emerald-600 font-semibold">{confirmedCount} Confirmed</span>
                          ) : (
                            <span>{respondedList.length} Received</span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 block">from Mumbai banks</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        {confirmedCount > 0
                          ? 'Blood bank availability confirmed. Coordinate pilot tube delivery with hospital staff.'
                          : 'Alerts sent to participating centres. Availability requires lab crossmatch before release.'}
                      </p>

                      <Link
                        to={`/requests/${req.id}`}
                        className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Messages Tab */}
        {activeNav === 'messages' && (
          <div key="cg-tab-messages" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Request Messages</h2>
            {myRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                Create a blood request first to open coordination messaging with participating centres.
              </div>
            ) : (
              myRequests.map((req) => {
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
                          : 'No coordination messages sent yet for this request.'}
                      </p>
                    </div>
                    <Link
                      to={`/requests/${req.id}?tab=chat`}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition self-start sm:self-auto flex-shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Open Messages ({reqMessages.length})</span>
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* History Tab */}
        {activeNav === 'history' && (
          <div key="cg-tab-history" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Request History</h2>
            {historyRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No completed or cancelled requests yet.
              </div>
            ) : (
              historyRequests.map((req) => {
                const statusMeta = getRequestStatusMeta(req.status, 'public');
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-900 text-sm">
                          {req.blood_group} • {req.quantity} Units ({req.component})
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {req.hospital_name} • Ref: {req.reference_no}
                      </div>
                    </div>
                    <Link
                      to={`/requests/${req.id}`}
                      className="text-xs font-semibold text-slate-800 hover:text-red-600 underline"
                    >
                      View Details
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Create Blood Request Modal */}
        {showCreateModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="caregiver-create-modal-title"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5 animate-modal-in">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 id="caregiver-create-modal-title" className="text-lg font-semibold text-slate-900">
                    Create Blood Request
                  </h3>
                  <p className="text-xs text-slate-500">
                    Required fields are marked with *. Never enter patient names or government IDs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {duplicateWarning && (
                <div role="alert" className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 space-y-2">
                  <div className="font-semibold flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    <span>Duplicate Request Check</span>
                  </div>
                  <p>{duplicateWarning.message}</p>
                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={submitConfirmedRequest}
                      className="px-3 py-1.5 bg-red-600 text-white font-semibold rounded-lg"
                    >
                      Submit Additional Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setDuplicateWarning(null)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium"
                    >
                      Go Back
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateSubmit} noValidate className="space-y-4 text-sm">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cg-blood-group" className="block text-xs font-semibold text-slate-700 mb-1">
                      Blood Group *
                    </label>
                    <select
                      id="cg-blood-group"
                      value={formData.blood_group}
                      onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="cg-units" className="block text-xs font-semibold text-slate-700 mb-1">
                      Units Needed (1–10) *
                    </label>
                    <input
                      id="cg-units"
                      type="number"
                      min="1"
                      max="10"
                      required
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cg-component" className="block text-xs font-semibold text-slate-700 mb-1">
                    Blood Component *
                  </label>
                  <select
                    id="cg-component"
                    value={formData.component}
                    onChange={(e) => setFormData({ ...formData, component: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  >
                    <option value="Packed Red Blood Cells (PRBC)">Packed Red Blood Cells (PRBC)</option>
                    <option value="Platelet Concentrate (RDP)">Platelet Concentrate (RDP)</option>
                    <option value="Single Donor Platelets (SDP)">Single Donor Platelets (SDP)</option>
                    <option value="Fresh Frozen Plasma (FFP)">Fresh Frozen Plasma (FFP)</option>
                    <option value="Cryoprecipitate">Cryoprecipitate</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cg-hospital" className="block text-xs font-semibold text-slate-700 mb-1">
                      Attending Hospital *
                    </label>
                    <input
                      id="cg-hospital"
                      type="text"
                      required
                      placeholder="e.g. Lilavati Hospital"
                      value={formData.hospital_name}
                      onChange={(e) => setFormData({ ...formData, hospital_name: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="cg-location" className="block text-xs font-semibold text-slate-700 mb-1">
                      Hospital Area / Suburb *
                    </label>
                    <input
                      id="cg-location"
                      type="text"
                      required
                      placeholder="e.g. Bandra West, Mumbai"
                      value={formData.hospital_location}
                      onChange={(e) => setFormData({ ...formData, hospital_location: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cg-patient-ref" className="block text-xs font-semibold text-slate-700 mb-1">
                      Hospital Case / Bed Ref Code *
                    </label>
                    <input
                      id="cg-patient-ref"
                      type="text"
                      required
                      placeholder="e.g. LIL-WARD-402"
                      value={formData.patient_ref}
                      onChange={(e) => setFormData({ ...formData, patient_ref: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-mono"
                    />
                  </div>

                  <div>
                    <label htmlFor="cg-required-by" className="block text-xs font-semibold text-slate-700 mb-1">
                      Required Time *
                    </label>
                    <select
                      id="cg-required-by"
                      value={formData.required_by}
                      onChange={(e) => {
                        const val = e.target.value;
                        const urg = val.includes('1 Hour') ? 'critical' : val.includes('2-4') ? 'high' : 'standard';
                        setFormData({ ...formData, required_by: val, urgency: urg });
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                    >
                      <option value="Immediate (< 1 Hour)">Immediate (under 1 hour)</option>
                      <option value="Within 2-4 Hours">Within 2 to 4 hours</option>
                      <option value="Within 8-12 Hours">Within 8 to 12 hours</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="cg-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                    Doctor Note / Ward Context (Optional)
                  </label>
                  <input
                    id="cg-notes"
                    type="text"
                    placeholder="e.g. Requisition slip signed by duty physician"
                    value={formData.clinical_notes}
                    onChange={(e) => setFormData({ ...formData, clinical_notes: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-snug">
                  Safety reminder: A blood bank confirmation only checks shelf availability. Physical doctor requisition and patient blood sample tube crossmatching remain required.
                </div>

                <div className="pt-2 flex items-center justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-smooth btn-press"
                  >
                    Submit Request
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
