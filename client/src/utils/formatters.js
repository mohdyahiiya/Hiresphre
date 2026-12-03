export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusBadgeClass = (status) => {
  const map = {
    Applied: 'bg-secondary',
    'Under Review': 'bg-info text-dark',
    Shortlisted: 'bg-primary',
    'Interview Scheduled': 'bg-warning text-dark',
    Selected: 'bg-success',
    Rejected: 'bg-danger',
    open: 'bg-success',
    closed: 'bg-secondary',
    approved: 'bg-success',
    pending: 'bg-warning text-dark',
    rejected: 'bg-danger',
    removed: 'bg-danger',
    active: 'bg-success',
    suspended: 'bg-danger',
    deactivated: 'bg-secondary',
    Scheduled: 'bg-primary',
    Rescheduled: 'bg-warning text-dark',
    Completed: 'bg-success',
    Cancelled: 'bg-danger',
    resolved: 'bg-success',
    reviewed: 'bg-info text-dark',
    dismissed: 'bg-secondary',
  };
  return map[status] || 'bg-secondary';
};
