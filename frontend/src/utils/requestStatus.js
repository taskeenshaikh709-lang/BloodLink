/**
 * Shared Request Lifecycle & Status Definitions
 * Ensures 100% consistent status classification and labels across
 * Patient/Family, Hospital, Blood Bank, and Tracking views.
 */

export const isCompletedRequest = (status) =>
  status === 'completed' || status === 'closed';

export const isCancelledRequest = (status) =>
  status === 'cancelled';

export const isHistoryRequest = (status) =>
  isCompletedRequest(status) || isCancelledRequest(status);

export const isActiveRequest = (status) =>
  !isHistoryRequest(status);

export const getRequestStatusMeta = (status, role = 'public') => {
  switch (status) {
    case 'pending':
    case 'active':
      return {
        label: role === 'hospital' ? 'Request Sent' : 'Submitted',
        color: 'bg-amber-100 text-amber-800 border-amber-200',
        step: 1
      };
    case 'partially_responded':
      return {
        label: 'Responses Received',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        step: 2
      };
    case 'confirmed':
      return {
        label: 'Coordination in Progress',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        step: 2
      };
    case 'completed':
    case 'closed':
      return {
        label: 'Completed',
        color: 'bg-slate-200 text-slate-800 border-slate-300',
        step: 4
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        color: 'bg-red-100 text-red-800 border-red-200',
        step: 0
      };
    default:
      return {
        label: 'Submitted',
        color: 'bg-slate-100 text-slate-800 border-slate-200',
        step: 1
      };
  }
};

export const getResponseStatusMeta = (status) => {
  switch (status) {
    case 'Availability Confirmed':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Not Available':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'Acknowledged':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'More Information Required':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Cancelled':
      return 'bg-slate-100 text-slate-500 border-slate-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

/**
 * Computes notification visibility strictly scoped to the signed-in user/role
 * so unrelated personas never see each other's notifications.
 */
export const getVisibleNotifications = (notifications = [], currentUser) => {
  if (!currentUser) return [];
  return notifications.filter((n) => {
    if (n.user_id && n.user_id === currentUser.id) return true;
    if (!n.user_id && n.role_target === currentUser.role) return true;
    // Allow matching role_target if user_id is unset or matches user
    if (n.role_target === currentUser.role && (!n.user_id || n.user_id === currentUser.id)) return true;
    return false;
  });
};
