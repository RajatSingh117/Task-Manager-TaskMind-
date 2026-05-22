export const TASK_STATUSES = ['Todo', 'In Progress', 'Review', 'Completed'];

/** @deprecated alias — maps legacy Pending to Todo */
export const LEGACY_STATUS_PENDING = 'Pending';

export const normalizeTaskStatus = (status) => {
  if (status === LEGACY_STATUS_PENDING || status === 'Pending') return 'Todo';
  return status;
};

export const statusProgressHint = (status) => {
  const normalized = normalizeTaskStatus(status);
  switch (normalized) {
    case 'Todo':
      return 0;
    case 'In Progress':
      return 40;
    case 'Review':
      return 75;
    case 'Completed':
      return 100;
    default:
      return 0;
  }
};

export const progressToStatus = (progress, currentStatus) => {
  if (progress >= 100) return 'Completed';
  if (progress >= 75) return 'Review';
  if (progress > 0) return 'In Progress';
  return normalizeTaskStatus(currentStatus) === 'Completed' ? 'Completed' : 'Todo';
};
