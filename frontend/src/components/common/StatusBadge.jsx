import React from 'react';
import { getStatusColor, capitalizeFirst } from '../../utils/helpers';
import { useLanguage } from '../../context/LanguageContext';

const STATUS_SO = {
  available: 'Diyaar',
  sold: 'La Iibiyay',
  reserved: 'La Xirtay',
  busy: 'Mashquul',
  unavailable: 'Aan Diyaar Ahayn',
  pending: 'Sugitaan',
  reviewed: 'La Eegay',
  approved: 'La Ansixiyay',
  rejected: 'La Diiday',
  cancelled: 'La Joojiyay',
  planning: 'Qorshayn',
  in_progress: 'Socda',
  paused: 'La Hakiyay',
  completed: 'Dhammaaday',
  active: 'Firfircoon',
  removed: 'La Saaray',
  failed: 'Fashilmay',
  refunded: 'La Celiyay',
};

const StatusBadge = ({ status, className = '' }) => {
  const { isSomali } = useLanguage();
  if (!status) return null;
  const colors = getStatusColor(status);
  const label = isSomali ? STATUS_SO[status] || capitalizeFirst(status) : capitalizeFirst(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colors.bg} ${colors.text} ${colors.border} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
      {label}
    </span>
  );
};

export default StatusBadge;
