export const formatDuration = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) {return '0:00';}
  const mins = Math.floor(seconds / 60);
  const remainingSecs = Math.floor(seconds % 60);
  return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
};

export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes <= 0) {return '0 MB';}
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
};

export const formatDate = (timestamp: number): string => {
  if (!timestamp) {return '';}
  const date = new Date(timestamp);
  return date.toLocaleDateString();
};

