import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TiltCard } from '../components/TiltCard';
import { AnimatedCounter } from '../components/ScrollReveal';
import {
  isActiveRequest,
  isHistoryRequest,
  getRequestStatusMeta,
  getResponseStatusMeta
} from '../utils/requestStatus';
import {
  Clock,
  ChevronRight,
  MessageSquare,
  AlertTriangle,
  Plus,
  X,
  Bell,
  Droplets,
  CheckCircle2
} from 'lucide-react';

export const BloodBankDashboard = () => {
  const {
    requests,
    messages,
    currentUser,
    respondToRequest,
    inventory,
    updateInventoryItem,
    staleThresholdHours
  } = useApp();

  const [activeNav, setActiveNav] = useState('incoming'); // 'incoming' | 'inventory' | 'messages' | 'history'
  const [responseModalReq, setResponseModalReq] = useState(null);
  const [stockModalOpen, setStockModalOpen] = useState(false);

  // Respond form state
  const [responseStatus, setResponseStatus] = useState('Availability Confirmed');
  const [reportedUnits, setReportedUnits] = useState(2);
  const [responseNote, setResponseNote] = useState('Units checked on shelf; pilot crossmatch sample tube required.');

  // Inventory edit form state
  const [stockForm, setStockForm] = useState({
    blood_group: 'O+',
    component: 'Packed Red Blood Cells (PRBC)',
    available_units: 5,
    reserved_units: 0,
    notes: 'Verified during shift check'
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setResponseModalReq(null);
        setStockModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentBankId = currentUser?.institution_id || 10;

  // Scope requests: show requests routed to this blood bank (or all for admin)
  const relevantRequests = currentUser?.role === 'admin'
    ? requests
    : requests.filter(
        (r) =>
          (r.responses_summary || []).some((resp) => resp.blood_bank_id === currentBankId) ||
          isActiveRequest(r.status)
      );

  const incomingRequests = relevantRequests.filter((r) => isActiveRequest(r.status));
  const historyRequests = relevantRequests.filter((r) => isHistoryRequest(r.status));

  // Real inventory records for this blood bank from context
  const myInventory = (inventory || []).filter((item) => item.institution_id === currentBankId);
  const totalAvailableUnits = myInventory.reduce((sum, item) => sum + (Number(item.available_units) || 0), 0);

  const checkIsStale = (item) => {
    if (item.is_stale) return true;
    if (!item.last_updated) return true;
    const hoursDiff = (Date.now() - new Date(item.last_updated).getTime()) / 3600000;
    return hoursDiff >= staleThresholdHours;
  };

  const handleOpenResponse = (req) => {
    setResponseModalReq(req);
    setResponseStatus('Availability Confirmed');
    setReportedUnits(req.quantity || 1);
    setResponseNote('Units checked on shelf; pilot crossmatch sample tube required.');
  };

  const handleSubmitResponse = (e) => {
    e.preventDefault();
    if (!responseModalReq) return;

    const unitsToSend = responseStatus === 'Availability Confirmed'
      ? Math.max(1, parseInt(reportedUnits, 10) || 1)
      : 0;

    respondToRequest(
      responseModalReq.id,
      responseStatus,
      unitsToSend,
      responseNote
    );

    setResponseModalReq(null);
  };

  const handleOpenStockEdit = (existingItem = null) => {
    if (existingItem) {
      setStockForm({
        blood_group: existingItem.blood_group,
        component: existingItem.component,
        available_units: existingItem.available_units,
        reserved_units: existingItem.reserved_units || 0,
        notes: existingItem.notes || ''
      });
    }
    setStockModalOpen(true);
  };

  const handleStockSave = (e) => {
    e.preventDefault();
    updateInventoryItem(stockForm);
    setStockModalOpen(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Welcome Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs animate-fade-in-up">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              {currentUser?.institution_name || 'Licensed Blood Centre (Form 28C)'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Blood Bank Dashboard
            </h1>
            <p className="text-base text-slate-600 mt-2 max-w-xl leading-relaxed">
              Review incoming blood requests from Mumbai hospitals and report current shelf availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenStockEdit()}
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-smooth btn-press shadow-xs self-start sm:self-auto text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Update Shelf Stock</span>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex border-b border-slate-200 space-x-6 sm:space-x-8 text-base overflow-x-auto whitespace-nowrap">
          <button
            type="button"
            onClick={() => setActiveNav('incoming')}
            className={`pb-3 font-medium transition-smooth border-b-2 flex items-center space-x-2 ${
              activeNav === 'incoming'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Incoming Requests</span>
            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-semibold">
              {incomingRequests.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('inventory')}
            className={`pb-3 font-medium transition-smooth border-b-2 flex items-center space-x-2 ${
              activeNav === 'inventory'
                ? 'border-red-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Inventory</span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-semibold">
              {myInventory.length}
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
            <span>Request History</span>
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
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Incoming Alerts</span>
              <span className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-slate-900 dark:text-white mt-2">
              <AnimatedCounter value={incomingRequests.length} />
            </div>
          </TiltCard>
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Available Shelf Units</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-emerald-600 dark:text-emerald-400 mt-2">
              <AnimatedCounter value={totalAvailableUnits} suffix=" Units" />
            </div>
          </TiltCard>
          <TiltCard maxRotation={6} scale={1.03} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-card">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Completed Coordinates</span>
              <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <div className="text-3xl font-semibold text-blue-600 dark:text-blue-400 mt-2">
              <AnimatedCounter value={historyRequests.length} />
            </div>
          </TiltCard>
        </div>

        {/* Shelf Stock Visual Breakdown Chart (Real Inventory Data) */}
        {myInventory.length > 0 && (() => {
          const groups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
          const groupTotals = groups.map((g) => {
            const items = myInventory.filter((i) => i.blood_group === g);
            const units = items.reduce((s, i) => s + (Number(i.available_units) || 0), 0);
            const hasStale = items.some((i) => checkIsStale(i));
            return { group: g, units, hasStale };
          });
          const maxUnits = Math.max(...groupTotals.map((g) => g.units), 1);
          return (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Shelf Stock Distribution by Blood Group
                </span>
                <div className="flex items-center space-x-4 text-xs text-slate-600 dark:text-slate-300">
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                    <span>Fresh (&lt;{staleThresholdHours}h)</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                    <span>Contains Stale Entry</span>
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 items-end h-28 pt-2">
                {groupTotals.map((item) => {
                  const pct = item.units > 0 ? Math.max(14, Math.round((item.units / maxUnits) * 100)) : 4;
                  return (
                    <div key={item.group} className="flex flex-col items-center h-full justify-end group">
                      <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {item.units}u
                      </span>
                      <div className="w-full max-w-[36px] h-16 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden flex items-end">
                        <div
                          className={`w-full rounded-t-md transition-all duration-500 ${
                            item.units === 0
                              ? 'bg-slate-300 dark:bg-slate-700'
                              : item.hasStale
                              ? 'bg-amber-500 group-hover:bg-amber-400'
                              : 'bg-emerald-500 group-hover:bg-emerald-400'
                          }`}
                          style={{ height: `${pct}%` }}
                          title={`${item.group}: ${item.units} units`}
                        />
                      </div>
                      <span className="text-xs font-mono font-bold text-red-600 dark:text-red-400 mt-1.5">
                        {item.group}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Incoming Requests List */}
        {activeNav === 'incoming' && (
          <div key="bb-tab-incoming" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Incoming Blood Requests</h2>

            {incomingRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
                No active blood requests currently awaiting response.
              </div>
            ) : (
              incomingRequests.map((req) => {
                const myBankResponse = req.responses_summary?.find(
                  (r) => r.blood_bank_id === currentBankId
                );
                const respBadge = myBankResponse ? getResponseStatusMeta(myBankResponse.status) : '';

                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs transition-card hover-card-elevate space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-mono font-semibold text-slate-900">{req.reference_no}</span>
                        <span className="text-xs bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full font-semibold capitalize">
                          {req.urgency || 'Urgent'} Priority
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 flex items-center space-x-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Needed by: {req.required_by}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <span className="text-xs text-slate-500 block">Blood Group</span>
                        <div className="text-2xl font-bold text-red-600 mt-0.5">{req.blood_group}</div>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Units Needed</span>
                        <div className="text-base font-semibold text-slate-900 mt-0.5">{req.quantity} Units</div>
                        <span className="text-xs text-slate-500 block truncate">{req.component}</span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-xs text-slate-500 block">Hospital</span>
                        <div className="text-sm font-semibold text-slate-800 mt-0.5 truncate">{req.hospital_name}</div>
                        <span className="text-xs text-slate-500 block">{req.hospital_location}</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Your Response</span>
                        <div className="mt-1">
                          {myBankResponse ? (
                            <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full font-semibold border ${respBadge}`}>
                              {myBankResponse.status === 'Sent' ? 'Pending Response' : myBankResponse.status}
                            </span>
                          ) : (
                            <span className="text-xs text-amber-700 font-semibold">Pending Response</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        {req.clinical_notes || 'Physical pilot tube sample & doctor requisition required prior to release.'}
                      </p>

                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => handleOpenResponse(req)}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-smooth btn-press"
                        >
                          Respond
                        </button>

                        <Link
                          to={`/requests/${req.id}`}
                          className="inline-flex items-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition"
                        >
                          <span>Details</span>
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

        {/* Inventory View (Connected to AppContext inventory state) */}
        {activeNav === 'inventory' && (
          <div key="bb-tab-inventory" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 animate-fade-in-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Shelf Blood Stock</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Entries older than {staleThresholdHours} hours are flagged stale so hospitals confirm before dispatch.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenStockEdit()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition"
              >
                + Log Stock Count
              </button>
            </div>

            {myInventory.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl text-sm text-slate-500">
                No inventory entries recorded for your centre yet. Click "+ Log Stock Count" to record current shelf stock.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {myInventory.map((item) => {
                  const stale = checkIsStale(item);
                  return (
                    <div
                      key={item.id}
                      className={`p-4 border rounded-xl flex flex-col justify-between transition ${
                        stale ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-red-600 font-mono">{item.blood_group}</span>
                          {stale ? (
                            <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-semibold flex items-center space-x-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Stale</span>
                            </span>
                          ) : (
                            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">
                              Verified
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-900 mt-2">{item.component}</div>
                        <div className="text-sm font-semibold text-slate-800 mt-1">
                          Available: {item.available_units} units
                        </div>
                        {item.reserved_units > 0 && (
                          <div className="text-xs text-slate-500">Reserved for crossmatch: {item.reserved_units}</div>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          {new Date(item.last_updated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenStockEdit(item)}
                          className="text-blue-600 hover:underline font-semibold"
                        >
                          Edit Count
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Messages Tab */}
        {activeNav === 'messages' && (
          <div key="bb-tab-messages" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Request Coordination Messages</h2>
            {relevantRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No request channels available yet.
              </div>
            ) : (
              relevantRequests.map((req) => {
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
                          {req.blood_group} • {req.hospital_name}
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

        {/* History View */}
        {activeNav === 'history' && (
          <div key="bb-tab-history" className="space-y-4 animate-fade-in-up">
            <h2 className="text-xl font-semibold text-slate-900">Request History</h2>
            {historyRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No completed or cancelled requests yet.
              </div>
            ) : (
              historyRequests.map((req) => {
                const statusMeta = getRequestStatusMeta(req.status, 'blood_bank');
                return (
                  <div key={req.id} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-semibold text-slate-900 text-sm">{req.reference_no}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${statusMeta.color}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {req.blood_group} • {req.quantity} Units ({req.component}) • {req.hospital_name}
                      </div>
                    </div>
                    <Link to={`/requests/${req.id}`} className="text-xs font-semibold text-red-600 hover:underline">
                      View Details
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Modal: Respond to Request */}
        {responseModalReq && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bb-respond-modal-title"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4 animate-modal-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 id="bb-respond-modal-title" className="text-base font-semibold text-slate-900">
                  Respond to {responseModalReq.reference_no}
                </h3>
                <button
                  type="button"
                  onClick={() => setResponseModalReq(null)}
                  aria-label="Close modal"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1">
                <div><span className="font-semibold">Requirement:</span> {responseModalReq.quantity} Units of {responseModalReq.blood_group} ({responseModalReq.component})</div>
                <div><span className="font-semibold">Hospital:</span> {responseModalReq.hospital_name}</div>
              </div>

              <form onSubmit={handleSubmitResponse} className="space-y-3 text-sm">
                <div>
                  <label htmlFor="bb-resp-status" className="block text-xs font-semibold text-slate-700 mb-1">
                    Availability Status *
                  </label>
                  <select
                    id="bb-resp-status"
                    value={responseStatus}
                    onChange={(e) => setResponseStatus(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold"
                  >
                    <option value="Availability Confirmed">Availability Confirmed</option>
                    <option value="Not Available">Not Available</option>
                    <option value="More Information Required">More Information Required</option>
                    <option value="Acknowledged">Acknowledged / Checking Stock</option>
                  </select>
                </div>

                {responseStatus === 'Availability Confirmed' && (
                  <div>
                    <label htmlFor="bb-resp-units" className="block text-xs font-semibold text-slate-700 mb-1">
                      Available Units on Shelf *
                    </label>
                    <input
                      id="bb-resp-units"
                      type="number"
                      min="1"
                      max="50"
                      required
                      value={reportedUnits}
                      onChange={(e) => setReportedUnits(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="bb-resp-note" className="block text-xs font-semibold text-slate-700 mb-1">
                    Coordination Note
                  </label>
                  <input
                    id="bb-resp-note"
                    type="text"
                    value={responseNote}
                    onChange={(e) => setResponseNote(e.target.value)}
                    placeholder="e.g. Crossmatch pilot sample tube required upon collection."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-snug">
                  Notice: Confirming shelf availability does not guarantee clinical compatibility, reserve blood, or authorize release. Physical sample tube crossmatching remains mandatory.
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setResponseModalReq(null)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-50 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-xs"
                  >
                    Submit Response
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Update Shelf Inventory */}
        {stockModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bb-stock-modal-title"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4 animate-modal-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 id="bb-stock-modal-title" className="text-base font-semibold text-slate-900">
                  Update Shelf Inventory
                </h3>
                <button
                  type="button"
                  onClick={() => setStockModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleStockSave} className="space-y-3 text-sm">
                <div>
                  <label htmlFor="stock-bg" className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                  <select
                    id="stock-bg"
                    value={stockForm.blood_group}
                    onChange={(e) => setStockForm({ ...stockForm, blood_group: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="stock-comp" className="block text-xs font-semibold text-slate-700 mb-1">Component</label>
                  <select
                    id="stock-comp"
                    value={stockForm.component}
                    onChange={(e) => setStockForm({ ...stockForm, component: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  >
                    <option value="Packed Red Blood Cells (PRBC)">Packed Red Blood Cells (PRBC)</option>
                    <option value="Platelet Concentrate (RDP)">Platelet Concentrate (RDP)</option>
                    <option value="Single Donor Platelets (SDP)">Single Donor Platelets (SDP)</option>
                    <option value="Fresh Frozen Plasma (FFP)">Fresh Frozen Plasma (FFP)</option>
                    <option value="Cryoprecipitate">Cryoprecipitate</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="stock-avail" className="block text-xs font-semibold text-slate-700 mb-1">Available Units *</label>
                    <input
                      id="stock-avail"
                      type="number"
                      min="0"
                      max="500"
                      required
                      value={stockForm.available_units}
                      onChange={(e) => setStockForm({ ...stockForm, available_units: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="stock-resv" className="block text-xs font-semibold text-slate-700 mb-1">Reserved Units</label>
                    <input
                      id="stock-resv"
                      type="number"
                      min="0"
                      max="500"
                      value={stockForm.reserved_units}
                      onChange={(e) => setStockForm({ ...stockForm, reserved_units: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="stock-notes" className="block text-xs font-semibold text-slate-700 mb-1">Shift / QA Note</label>
                  <input
                    id="stock-notes"
                    type="text"
                    value={stockForm.notes}
                    onChange={(e) => setStockForm({ ...stockForm, notes: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setStockModalOpen(false)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
                  >
                    Save Stock Count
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
