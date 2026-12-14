import React from 'react';
import { FolderOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const EmptyState = ({
  icon: Icon = FolderOpen,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const { isSomali } = useLanguage();
  const displayTitle = title || (isSomali ? 'Xog lama hayo' : 'No data available');
  const displayDesc =
    description ||
    (isSomali ? 'Ma jiraan wax xog ah oo la soo bandhigo hadda.' : 'There are no records to display at this time.');

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto my-6">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4 shadow-inner">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-1">{displayTitle}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">{displayDesc}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-light transition-colors shadow-xs"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
