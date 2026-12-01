import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  DEMO_USERS,
  INITIAL_INSTITUTIONS,
  INITIAL_INVENTORY,
  INITIAL_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_REQUEST_MESSAGES
} from '../data/demoData';
import {
  authApi,
  profileApi,
  requestsApi,
  messagesApi,
  inventoryApi,
  directoryApi,
  notificationsApi,
  adminApi,
  healthApi,
  USE_BACKEND_API
} from '../services/api';
import { getVisibleNotifications } from '../utils/requestStatus';

const AppContext = createContext();

let idSequence = 0;
const generateId = () => {
  idSequence = (idSequence + 1) % 1000;
  return Date.now() * 1000 + idSequence;
};

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => readStorage('bl_current_user', null));
  const [institutions, setInstitutions] = useState(() => readStorage('bl_institutions', INITIAL_INSTITUTIONS));
  const [inventory, setInventory] = useState(() => readStorage('bl_inventory', INITIAL_INVENTORY));
  const [requests, setRequests] = useState(() => readStorage('bl_requests', INITIAL_REQUESTS));
  const [notifications, setNotifications] = useState(() => readStorage('bl_notifications', INITIAL_NOTIFICATIONS));
  const [auditLogs, setAuditLogs] = useState(() => readStorage('bl_audit_logs', INITIAL_AUDIT_LOGS));

  const [staleThresholdHours, setStaleThresholdHours] = useState(() => {
    try {
      const saved = localStorage.getItem('bl_stale_threshold');
      const parsed = saved ? parseInt(saved, 10) : 6;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 6;
    } catch {
      return 6;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => readStorage('bl_registered_users', []));
  const [messages, setMessages] = useState(() => readStorage('bl_request_messages', INITIAL_REQUEST_MESSAGES));

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [backendStatus, setBackendStatus] = useState({
    checking: false,
    connected: false,
    useBackend: USE_BACKEND_API,
    lastChecked: null,
    info: null
  });

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: generateId(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  // Hydrate live data from Flask REST API when authenticated
  const hydrateFromBackend = useCallback(async (userObj) => {
    if (!USE_BACKEND_API) return;
    try {
      const [instRes, reqRes, notifRes, invRes] = await Promise.allSettled([
        directoryApi.getInstitutions({ verification_status: 'ALL' }),
        userObj ? requestsApi.getAll() : Promise.resolve(null),
        userObj ? notificationsApi.getAll() : Promise.resolve(null),
        userObj ? inventoryApi.getAll() : Promise.resolve(null),
      ]);

      if (instRes.status === 'fulfilled' && instRes.value?.institutions) {
        setInstitutions(instRes.value.institutions);
      }
      if (reqRes.status === 'fulfilled' && reqRes.value?.requests) {
        setRequests(reqRes.value.requests);
      }
      if (notifRes.status === 'fulfilled' && notifRes.value?.notifications) {
        setNotifications(notifRes.value.notifications);
      }
      if (invRes.status === 'fulfilled' && invRes.value?.inventory) {
        setInventory(invRes.value.inventory);
      }
      if (userObj?.role === 'admin') {
        try {
          const adminRes = await adminApi.getOverview();
          if (adminRes?.audit_logs) setAuditLogs(adminRes.audit_logs);
          if (adminRes?.stale_threshold_hours) setStaleThresholdHours(adminRes.stale_threshold_hours);
        } catch {
          // ignore if admin overview fails
        }
      }
    } catch {
      // keep existing state on transient network error
    }
  }, []);

  const checkBackendHealth = useCallback(async () => {
    setBackendStatus(prev => ({ ...prev, checking: true }));
    try {
      const data = await healthApi.check();
      setBackendStatus({
        checking: false,
        connected: true,
        useBackend: USE_BACKEND_API,
        lastChecked: new Date().toLocaleTimeString(),
        info: data
      });
      return true;
    } catch {
      setBackendStatus({
        checking: false,
        connected: false,
        useBackend: USE_BACKEND_API,
        lastChecked: new Date().toLocaleTimeString(),
        info: null
      });
      return false;
    }
  }, []);

  // On mount: check backend health & validate existing JWT if USE_BACKEND_API is enabled
  useEffect(() => {
    checkBackendHealth();
    if (USE_BACKEND_API && localStorage.getItem('bl_auth_token')) {
      authApi.getMe()
        .then((res) => {
          if (res?.user) {
            setCurrentUser(res.user);
            hydrateFromBackend(res.user);
          }
        })
        .catch(() => {
          setCurrentUser(null);
        });
    } else if (USE_BACKEND_API) {
      directoryApi.getInstitutions({ verification_status: 'ALL' })
        .then((res) => {
          if (res?.institutions) setInstitutions(res.institutions);
        })
        .catch(() => {});
    }
  }, [checkBackendHealth, hydrateFromBackend]);

  // Listen for 401 expired JWT events from api.js
  useEffect(() => {
    const onAuthExpired = () => {
      setCurrentUser(null);
      showToast('Your session expired. Please sign in again.', 'error');
    };
    window.addEventListener('bloodlink:auth-expired', onAuthExpired);
    return () => window.removeEventListener('bloodlink:auth-expired', onAuthExpired);
  }, [showToast]);

  // Persist to localStorage
  useEffect(() => { localStorage.setItem('bl_current_user', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('bl_institutions', JSON.stringify(institutions)); }, [institutions]);
  useEffect(() => { localStorage.setItem('bl_inventory', JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem('bl_requests', JSON.stringify(requests)); }, [requests]);
  useEffect(() => { localStorage.setItem('bl_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('bl_audit_logs', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('bl_stale_threshold', staleThresholdHours.toString()); }, [staleThresholdHours]);
  useEffect(() => { localStorage.setItem('bl_registered_users', JSON.stringify(registeredUsers)); }, [registeredUsers]);
  useEffect(() => { localStorage.setItem('bl_request_messages', JSON.stringify(messages)); }, [messages]);

  const addAuditLog = useCallback((action, resourceType, details, resourceId = null, actorOverride = null) => {
    const actor = actorOverride || currentUser;
    const newLog = {
      id: generateId(),
      action,
      resource_type: resourceType,
      resource_id: resourceId ? String(resourceId) : null,
      details,
      actor_email: actor ? actor.email : 'SYSTEM',
      actor_role: actor ? actor.role : 'SYSTEM',
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  }, [currentUser]);

  const markNotificationRead = useCallback(async (notifId) => {
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, is_read: true } : n));
    if (USE_BACKEND_API && localStorage.getItem('bl_auth_token')) {
      try { await notificationsApi.markRead(notifId); } catch { /* ignore */ }
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications(prev => {
      const visibleIds = new Set(getVisibleNotifications(prev, currentUser).map(n => n.id));
      return prev.map(n => visibleIds.has(n.id) ? { ...n, is_read: true } : n);
    });
    if (USE_BACKEND_API && localStorage.getItem('bl_auth_token')) {
      try { await notificationsApi.markAllRead(); } catch { /* ignore */ }
    }
    showToast('Notifications marked as read.', 'info');
  }, [currentUser, showToast]);

  const switchDemoRole = async (roleKey) => {
    if (USE_BACKEND_API) {
      try {
        const res = await authApi.demoSwitch(roleKey);
        if (res?.user) {
          setCurrentUser(res.user);
          await hydrateFromBackend(res.user);
          showToast(`Switched active demo profile to ${res.user.name}`, 'info');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Demo switch failed on backend.', 'error');
      }
    }
    const target = DEMO_USERS[roleKey];
    if (target) {
      setCurrentUser(target);
      addAuditLog('DEMO_ROLE_SWITCH', 'AUTH', `Switched active dashboard to demo role: ${roleKey}`, null, target);
      showToast(`Switched active demo profile to ${target.name}`, 'info');
    }
  };

  const loginUser = async (email, password, expectedRole = null) => {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const pwd = password || '';

    if (!trimmedEmail || !pwd) {
      const msg = 'Email and password are required.';
      showToast(msg, 'error');
      return { success: false, error: msg };
    }

    if (USE_BACKEND_API) {
      try {
        const res = await authApi.login(trimmedEmail, pwd);
        const user = res.user;
        if (expectedRole && user.role !== expectedRole) {
          await authApi.logout();
          const msg = `This account belongs to the "${user.role.replace('_', ' ')}" role. Please select that role tab above.`;
          showToast(msg, 'error');
          return { success: false, error: msg };
        }
        setCurrentUser(user);
        await hydrateFromBackend(user);
        showToast(`Welcome back, ${user.name}`, 'success');
        return { success: true, user };
      } catch (err) {
        const msg = err.message || 'Invalid email or password.';
        showToast(msg, 'error');
        return { success: false, error: msg };
      }
    }

    // Offline local demo mode fallback
    const customUser = registeredUsers.find(u => u.email.toLowerCase() === trimmedEmail);
    if (customUser) {
      if (customUser.password !== pwd) {
        const msg = 'Incorrect password for this account.';
        showToast(msg, 'error');
        return { success: false, error: msg };
      }
      if (expectedRole && customUser.role !== expectedRole) {
        const msg = `This account is registered under the "${customUser.role.replace('_', ' ')}" role.`;
        showToast(msg, 'error');
        return { success: false, error: msg };
      }
      const { password: _omitted, ...safeUser } = customUser;
      setCurrentUser(safeUser);
      addAuditLog('USER_LOGIN', 'AUTH', `User logged in: ${safeUser.name}`, null, safeUser);
      showToast(`Welcome back, ${safeUser.name}`, 'success');
      return { success: true, user: safeUser };
    }

    const foundRole = Object.keys(DEMO_USERS).find(k => DEMO_USERS[k].email.toLowerCase() === trimmedEmail);
    if (foundRole) {
      if (pwd !== 'demo123') {
        const msg = 'Incorrect password. Demo accounts use password "demo123".';
        showToast(msg, 'error');
        return { success: false, error: msg };
      }
      const demoUser = DEMO_USERS[foundRole];
      if (expectedRole && demoUser.role !== expectedRole) {
        const msg = `This demo account belongs to the "${demoUser.role.replace('_', ' ')}" role.`;
        showToast(msg, 'error');
        return { success: false, error: msg };
      }
      setCurrentUser(demoUser);
      addAuditLog('USER_LOGIN', 'AUTH', `Demo user logged in: ${demoUser.name}`, null, demoUser);
      showToast(`Signed in as ${demoUser.name}`, 'success');
      return { success: true, user: demoUser };
    }

    const msg = 'Account not found. Check email or create a new account.';
    showToast(msg, 'error');
    return { success: false, error: msg };
  };

  const registerUser = async (userData) => {
    if (USE_BACKEND_API) {
      try {
        const res = await authApi.register(userData);
        if (res?.user) {
          setCurrentUser(res.user);
          await hydrateFromBackend(res.user);
          showToast(`Account created for ${res.user.name}.`, 'success');
          return res.user;
        }
      } catch (err) {
        showToast(err.message || 'Registration failed.', 'error');
        return null;
      }
    }

    const cleanEmail = (userData.email || '').trim().toLowerCase();
    const exists = Object.values(DEMO_USERS).some(u => u.email.toLowerCase() === cleanEmail) ||
      registeredUsers.some(u => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      showToast('An account with this email already exists.', 'error');
      return null;
    }

    const instId = userData.institution_id || (userData.role === 'hospital' || userData.role === 'blood_bank' ? generateId() : null);
    const newUserRecord = {
      id: generateId(),
      name: (userData.name || '').trim(),
      email: cleanEmail,
      password: userData.password,
      role: userData.role,
      institution_id: instId,
      institution_name: userData.institution_name?.trim() || null,
      license_number: userData.license_number?.trim() || null,
      district: userData.district || 'Mumbai City',
      suburb: (userData.suburb || '').trim(),
      phone_masked: '+91 98••••••••',
      verification_status: (userData.role === 'hospital' || userData.role === 'blood_bank') ? 'pending' : 'verified',
      created_at: new Date().toISOString()
    };
    setRegisteredUsers(prev => [newUserRecord, ...prev]);
    const { password: _omitted, ...safeUser } = newUserRecord;
    setCurrentUser(safeUser);
    showToast(`Account created for ${safeUser.name}.`, 'success');
    return safeUser;
  };

  const updateUserProfile = async (updatedName) => {
    const trimmed = (updatedName || '').trim();
    if (!currentUser || !trimmed) {
      showToast('Please enter a valid display name.', 'error');
      return false;
    }

    if (USE_BACKEND_API) {
      try {
        const res = await profileApi.update({ name: trimmed });
        if (res?.user) {
          setCurrentUser(res.user);
          showToast('Profile information saved.', 'success');
          return true;
        }
      } catch (err) {
        showToast(err.message || 'Failed to update profile.', 'error');
        return false;
      }
    }

    const updatedUser = { ...currentUser, name: trimmed };
    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, name: trimmed } : u));
    showToast('Profile information saved.', 'success');
    return true;
  };

  const logoutUser = async () => {
    if (USE_BACKEND_API && localStorage.getItem('bl_auth_token')) {
      try { await authApi.logout(); } catch { /* ignore */ }
    }
    setCurrentUser(null);
    showToast('Signed out of current session.', 'info');
  };

  const createRequest = async (payload) => {
    if (!currentUser) {
      showToast('Please sign in to create a blood request.', 'error');
      return null;
    }

    if (USE_BACKEND_API) {
      try {
        const res = await requestsApi.create(payload);
        if (res?.request) {
          setRequests(prev => [res.request, ...prev]);
          showToast(`Request ${res.request.reference_no} sent to ${res.dispatched_banks_count || 0} verified blood banks.`, 'success');
          return res.request;
        }
      } catch (err) {
        showToast(err.message || 'Failed to create blood request.', 'error');
        return null;
      }
    }

    // Local fallback
    const parsedQty = parseInt(payload.quantity, 10);
    const nowIso = new Date().toISOString();
    const requestId = generateId();
    const refNo = `BL-${currentUser.role === 'hospital' ? 'HOSP' : 'PUB'}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRequest = {
      id: requestId,
      reference_no: refNo,
      created_by_user_id: currentUser.id,
      created_by_role: currentUser.role,
      hospital_id: currentUser.institution_id || null,
      hospital_name: currentUser.institution_name || payload.hospital_name || 'Attending Hospital',
      hospital_location: payload.hospital_location || 'Mumbai',
      treating_department: payload.treating_department || 'Emergency & Critical Care',
      patient_ref: payload.patient_ref,
      blood_group: payload.blood_group,
      component: payload.component,
      quantity: parsedQty,
      urgency: payload.urgency || 'high',
      required_by: payload.required_by || 'Within 2-4 Hours',
      clinical_notes: payload.clinical_notes || '',
      contact_person: payload.contact_person || currentUser.name,
      contact_phone_masked: currentUser.phone_masked || '+91 98••••••••',
      status: 'pending',
      selected_bank_id: null,
      created_at: nowIso,
      updated_at: nowIso,
      responses_summary: [],
      events: [],
    };
    setRequests(prev => [newRequest, ...prev]);
    showToast(`Request ${refNo} created.`, 'success');
    return newRequest;
  };

  const respondToRequest = async (requestId, statusOrPayload, reportedUnitsParam, noteParam) => {
    const payload = (typeof statusOrPayload === 'object' && statusOrPayload !== null)
      ? statusOrPayload
      : { status: statusOrPayload, available_units_reported: reportedUnitsParam, response_note: noteParam };

    if (USE_BACKEND_API) {
      try {
        const res = await requestsApi.respondToRequest(requestId, payload);
        if (res?.request) {
          setRequests(prev => prev.map(r => r.id === requestId ? res.request : r));
          showToast(`Recorded response: ${payload.status}`, 'success');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Failed to submit response.', 'error');
        return;
      }
    }

    const nowIso = new Date().toISOString();
    setRequests(prev => prev.map(req => req.id === requestId ? { ...req, status: payload.status === 'Availability Confirmed' ? 'confirmed' : 'partially_responded', updated_at: nowIso } : req));
    showToast(`Recorded response: ${payload.status}`, 'success');
  };

  const selectBankForFollowUp = async (requestId, bankId) => {
    if (USE_BACKEND_API) {
      try {
        const res = await requestsApi.selectBankForFollowUp(requestId, bankId);
        if (res?.request) {
          setRequests(prev => prev.map(r => r.id === requestId ? res.request : r));
          showToast('Selected blood centre for pilot tube coordination.', 'info');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Failed to select blood centre.', 'error');
        return;
      }
    }
    setRequests(prev => prev.map(req => req.id === requestId ? { ...req, selected_bank_id: bankId, status: 'confirmed' } : req));
    showToast('Selected blood centre for coordination.', 'info');
  };

  const updateRequestStatus = async (requestId, newStatus, reason = '') => {
    const canonicalStatus = newStatus === 'closed' ? 'completed' : newStatus;
    if (USE_BACKEND_API) {
      try {
        const res = canonicalStatus === 'cancelled'
          ? await requestsApi.cancel(requestId, reason)
          : await requestsApi.updateStatus(requestId, canonicalStatus, reason);
        if (res?.request) {
          setRequests(prev => prev.map(r => r.id === requestId ? res.request : r));
          showToast(`Request marked as ${canonicalStatus}.`, 'info');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Failed to update request status.', 'error');
        return;
      }
    }
    setRequests(prev => prev.map(req => req.id === requestId ? { ...req, status: canonicalStatus } : req));
    showToast(`Request marked as ${canonicalStatus}.`, 'info');
  };

  const fetchRequestMessages = useCallback(async (requestId) => {
    if (!USE_BACKEND_API || !localStorage.getItem('bl_auth_token')) return;
    try {
      const res = await messagesApi.getByRequest(requestId);
      if (res?.messages) {
        setMessages(prev => {
          const others = prev.filter(m => Number(m.request_id) !== Number(requestId));
          return [...others, ...res.messages];
        });
      }
    } catch {
      // ignore fetch error
    }
  }, []);

  const sendRequestMessage = async (requestId, messageText) => {
    const trimmed = (messageText || '').trim();
    if (!currentUser || !trimmed) return null;

    if (USE_BACKEND_API) {
      try {
        const res = await messagesApi.send(requestId, trimmed);
        if (res?.item) {
          setMessages(prev => [...prev, res.item]);
          return res.item;
        }
      } catch (err) {
        showToast(err.message || 'Failed to send message.', 'error');
        return null;
      }
    }

    const newMsg = {
      id: generateId(),
      request_id: Number(requestId),
      sender_user_id: currentUser.id,
      sender_name: currentUser.name,
      sender_role: currentUser.role,
      sender_institution: currentUser.institution_name || 'Participant',
      message: trimmed,
      timestamp: new Date().toISOString(),
      is_read: true
    };
    setMessages(prev => [...prev, newMsg]);
    return newMsg;
  };

  const updateInventoryItem = async (payload) => {
    if (USE_BACKEND_API) {
      try {
        const res = await inventoryApi.updateItem(payload);
        if (res?.inventory_item) {
          const item = res.inventory_item;
          setInventory(prev => {
            const idx = prev.findIndex(i => i.id === item.id);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = item;
              return copy;
            }
            return [item, ...prev];
          });
          showToast(`Inventory updated for ${item.blood_group} (${item.available_units} units).`, 'success');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Failed to update inventory.', 'error');
        return;
      }
    }

    showToast(`Inventory updated for ${payload.blood_group}.`, 'success');
  };

  const updateInstitutionStatus = async (instId, newStatus) => {
    if (USE_BACKEND_API) {
      try {
        const res = await adminApi.verifyInstitution(instId, newStatus);
        if (res?.institution) {
          setInstitutions(prev => prev.map(i => i.id === instId ? res.institution : i));
          showToast(`Institution status updated to ${newStatus.toUpperCase()}`, 'info');
          return;
        }
      } catch (err) {
        showToast(err.message || 'Failed to verify institution.', 'error');
        return;
      }
    }
    setInstitutions(prev => prev.map(i => i.id === instId ? { ...i, verification_status: newStatus } : i));
  };

  const resetDemoData = () => {
    const reviewerToolbarPref = localStorage.getItem('bl_show_reviewer_toolbar');
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('bl_')) keysToRemove.push(key);
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    if (reviewerToolbarPref) localStorage.setItem('bl_show_reviewer_toolbar', reviewerToolbarPref);

    setInstitutions(INITIAL_INSTITUTIONS);
    setInventory(INITIAL_INVENTORY);
    setRequests(INITIAL_REQUESTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setRegisteredUsers([]);
    setMessages(INITIAL_REQUEST_MESSAGES);
    setCurrentUser(DEMO_USERS.hospital);
    setStaleThresholdHours(6);
    showToast('Demo state restored to initial seed data.', 'info');
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      setCurrentUser,
      switchDemoRole,
      loginUser,
      registerUser,
      updateUserProfile,
      logoutUser,
      registeredUsers,
      institutions,
      inventory,
      requests,
      messages,
      fetchRequestMessages,
      sendRequestMessage,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      auditLogs,
      staleThresholdHours,
      setStaleThresholdHours,
      createRequest,
      respondToRequest,
      selectBankForFollowUp,
      updateRequestStatus,
      updateInventoryItem,
      updateInstitutionStatus,
      resetDemoData,
      toast,
      showToast,
      dismissToast,
      addAuditLog,
      backendStatus,
      checkBackendHealth
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
