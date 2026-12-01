import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { isHistoryRequest } from '../utils/requestStatus';
import {
  Send,
  MessageSquare,
  Hospital,
  Building2,
  User,
  ShieldCheck
} from 'lucide-react';

export const RequestChat = ({ requestId, req }) => {
  const { messages, fetchRequestMessages, sendRequestMessage, currentUser, showToast } = useApp();
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (requestId) {
      fetchRequestMessages(requestId);
    }
  }, [requestId, fetchRequestMessages]);

  const isClosed = isHistoryRequest(req?.status);

  // Filter messages linked strictly to this request
  const conversationMessages = (messages || []).filter(
    (m) => Number(m.request_id) === Number(requestId)
  );

  useEffect(() => {
    if (conversationMessages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [conversationMessages.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isSending || isClosed) return;

    setIsSending(true);
    const newMsg = await sendRequestMessage(requestId, inputText);
    setInputText('');
    setIsSending(false);

    if (newMsg) {
      showToast('Coordination message added to this request.', 'info');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  // Quick logistics response templates
  const quickTemplates = [
    'EDTA pilot crossmatch tube dispatched in cold carrier.',
    'Doctor-signed requisition slip verified.',
    'Sample received at blood bank. Crossmatch underway.',
    'Crossmatch compatible. Units ready for pickup.'
  ];

  const handleApplyTemplate = (tpl) => {
    if (!isClosed) setInputText(tpl);
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'hospital':
        return {
          icon: Hospital,
          label: 'Hospital',
          bg: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'blood_bank':
        return {
          icon: Building2,
          label: 'Blood Centre',
          bg: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'public':
        return {
          icon: User,
          label: 'Patient / Family',
          bg: 'bg-emerald-100 text-emerald-800 border-emerald-200'
        };
      default:
        return {
          icon: ShieldCheck,
          label: 'Admin',
          bg: 'bg-purple-100 text-purple-800 border-purple-200'
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[460px] sm:h-[520px] overflow-hidden">
      
      {/* Chat Header with Request Context */}
      <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-red-50 text-red-700 flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-900 text-xs">
                Request Messages
              </span>
              <span className="font-mono text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-semibold">
                {req?.reference_no}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {req?.blood_group} ({req?.quantity}u) • {req?.hospital_name}
            </p>
          </div>
        </div>

        <span className="text-[11px] font-medium text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
          Local Prototype
        </span>
      </div>

      {/* Honest Prototype Storage Scope Notice */}
      <div className="bg-slate-100 px-3.5 py-1.5 text-[11px] text-slate-600 border-b border-slate-200">
        Simulated coordination channel — saved in this browser session only (not shared across devices).
      </div>

      {/* Message Thread Container */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/40">
        {conversationMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-xs text-slate-500">
            <div className="w-11 h-11 bg-white rounded-xl border border-slate-200 flex items-center justify-center mb-3 text-slate-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-slate-800 text-sm">No Messages Yet</h4>
            <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
              Send updates about pilot tube sample dispatch, requisition verification, or collection timing.
            </p>
            {!isClosed && (
              <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                {quickTemplates.slice(0, 2).map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium transition"
                  >
                    "{tpl}"
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          conversationMessages.map((msg) => {
            const isSelf = currentUser && (msg.sender_user_id === currentUser.id || msg.sender_role === currentUser.role);
            const badge = getRoleBadge(msg.sender_role);
            const BadgeIcon = badge.icon;

            return (
              <div
                key={msg.id}
                className={`flex flex-col animate-message-in ${isSelf ? 'items-end' : 'items-start'}`}
              >
                <div className="flex flex-wrap items-center gap-1.5 mb-1 px-1">
                  <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded border flex items-center space-x-1 ${badge.bg}`}>
                    <BadgeIcon className="w-3 h-3" />
                    <span>{badge.label}</span>
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {msg.sender_name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed shadow-xs transition-smooth ${
                    isSelf
                      ? 'bg-slate-900 dark:bg-red-600/90 text-white rounded-tr-xs border border-slate-800 dark:border-red-500/40'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-tl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Presets (hidden when closed) */}
      {!isClosed && (
        <div className="px-3 py-2 bg-slate-100/80 border-t border-slate-200 overflow-x-auto flex items-center space-x-1.5 text-xs">
          <span className="text-slate-500 font-semibold whitespace-nowrap pl-1 text-[11px]">Presets:</span>
          {quickTemplates.map((tpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyTemplate(tpl)}
              className="px-2.5 py-1 bg-white hover:bg-slate-200 border border-slate-300 rounded-md text-slate-700 text-[11px] whitespace-nowrap transition flex-shrink-0"
            >
              {tpl}
            </button>
          ))}
        </div>
      )}

      {/* Message Input or Closed Read-Only Footer */}
      {isClosed ? (
        <div className="p-3.5 bg-slate-100 border-t border-slate-200 text-center text-xs text-slate-600 font-medium">
          This request is {req?.status}. Message history is read-only.
        </div>
      ) : (
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200">
          <div className="flex items-center space-x-2">
            <label htmlFor="chat-msg-input" className="sr-only">
              Type a coordination message
            </label>
            <textarea
              id="chat-msg-input"
              rows="2"
              maxLength={1000}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type message... (Enter to send)"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 resize-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              aria-label="Send message"
              className={`p-3 rounded-xl transition flex items-center justify-center flex-shrink-0 shadow-xs ${
                inputText.trim() && !isSending
                  ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 px-1">
            <span>Posting as: <strong>{currentUser?.name || 'User'}</strong></span>
            <span>{inputText.length}/1000</span>
          </div>
        </form>
      )}

    </div>
  );
};
