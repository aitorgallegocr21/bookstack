export type BookStatus = 'pending' | 'reading' | 'completed' | 'abandoned' | 'discarded';

export const BOOK_RATING_MIN = 0;
export const BOOK_RATING_MAX = 10;
export const BOOK_RATING_STEP = 0.5;

export interface StatusBadgeConfig {
  label: string;
  badgeClass: string;
  dotClass: string;
}

export const BOOK_STATUS_CONFIG: Record<BookStatus, StatusBadgeConfig> = {
  pending: {
    label: 'Por leer',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  reading: {
    label: 'Leyendo',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  completed: {
    label: 'Completado',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  abandoned: {
    label: 'Abandonado',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  discarded: {
    label: 'Descartado',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-600',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
  },
};
