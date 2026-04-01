import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { pt } from 'date-fns/locale';

export const formatDatePT = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, "dd 'de' MMMM 'de' yyyy", { locale: pt });
};

export const formatDateTimePT = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, "dd/MM/yyyy 'às' HH:mm", { locale: pt });
};

export const formatDateShort = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'dd/MM/yyyy');
};

export const formatRelativeDate = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;

  if (isToday(d)) return 'Hoje';
  if (isYesterday(d)) return 'Ontem';

  return formatDistanceToNow(d, { addSuffix: true, locale: pt });
};

export const formatTime = (date: string | Date): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'HH:mm');
};

export const getCurrentDatePT = (): string => {
  return format(new Date(), "EEEE, dd 'de' MMMM", { locale: pt });
};
