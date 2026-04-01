import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date: string | Date): string => {
  return format(new Date(date), 'MMM dd, yyyy HH:mm');
};

export const formatRelativeTime = (date: string | Date): string => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const formatNumber = (num: number | undefined | null, abbreviated: boolean = true): string => {
  if (num === undefined || num === null) {
    return '0';
  }

  if (!abbreviated) {
    return num.toLocaleString();
  }

  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

export const getSentimentColor = (sentiment: string | number): string => {
  if (typeof sentiment === 'number') {
    if (sentiment > 0.6) return 'text-green-600';
    if (sentiment < 0.4) return 'text-red-600';
    return 'text-yellow-600';
  }
  
  switch (sentiment.toLowerCase()) {
    case 'positive': return 'text-green-600';
    case 'negative': return 'text-red-600';
    case 'neutral': return 'text-yellow-600';
    default: return 'text-gray-600';
  }
};

export const getSentimentBadgeColor = (sentiment: string | number): string => {
  if (typeof sentiment === 'number') {
    if (sentiment > 0.6) return 'bg-green-100 text-green-800';
    if (sentiment < 0.4) return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  }
  
  switch (sentiment.toLowerCase()) {
    case 'positive': return 'bg-green-100 text-green-800';
    case 'negative': return 'bg-red-100 text-red-800';
    case 'neutral': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const getAlertSeverityColor = (severity: string): string => {
  switch (severity.toLowerCase()) {
    case 'high': return 'bg-red-100 text-red-800 border-red-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const cn = (...classes: string[]): string => {
  return classes.filter(Boolean).join(' ');
}; 