import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  return format(date, 'dd MMM yyyy, h:mm a');
};

export const timeAgo = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  return formatDistanceToNow(date, { addSuffix: true });
};

export const truncate = (str, n = 30) =>
  str?.length > n ? str.slice(0, n - 1) + '…' : str;

export const generateRideId = () =>
  'RM' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

export const STATUS_COLORS = {
  pending: 'bg-amber-50 text-amber-700 border border-amber-200/70',
  searching: 'bg-amber-50 text-amber-700 border border-amber-200/70',
  accepted: 'bg-primary-50 text-primary-700 border border-primary-200/70',
  arrived: 'bg-accent-50 text-accent-700 border border-accent-200/70',
  picked_up: 'bg-primary-50 text-primary-700 border border-primary-200/70',
  in_progress: 'bg-primary-50 text-primary-700 border border-primary-200/70',
  ongoing: 'bg-primary-50 text-primary-700 border border-primary-200/70',
  completed: 'bg-green-50 text-green-700 border border-green-200/70',
  cancelled: 'bg-red-50 text-red-700 border border-red-200/70',
  rejected: 'bg-red-50 text-red-700 border border-red-200/70',
};

export const STATUS_LABELS = {
  pending: 'Pending',
  accepted: 'Driver Assigned',
  picked_up: 'Picked Up',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
};

export const VEHICLE_LABELS = { bike: 'Bike', auto: 'Auto', car: 'Car' };

export const UPI_DEEP_LINKS = {
  phonepe: (amount, txId) => `phonepe://pay?pa=ridemate@ybl&pn=RideMate&am=${amount}&cu=INR&tn=${txId}`,
  gpay: (amount, txId) => `tez://upi/pay?pa=ridemate@okicici&pn=RideMate&am=${amount}&cu=INR&tn=${txId}`,
  paytm: (amount, txId) => `paytmmp://pay?pa=ridemate@paytm&pn=RideMate&am=${amount}&cu=INR&tn=${txId}`,
};
