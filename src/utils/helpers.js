export function formatTimeAgo(isoString) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 45) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d`;
  return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatCount(num) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(num);
}

export function extractHashtags(text = '') {
  const matches = text.match(/#[a-zA-Z0-9_]+/g) || [];
  return [...new Set(matches.map((tag) => tag.toLowerCase()))];
}

export function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const PHOTO_FILTERS = [
  { id: 'normal', label: 'Original', css: 'none' },
  { id: 'warm', label: 'Warm', css: 'contrast(1.04) saturate(1.18) sepia(0.14)' },
  { id: 'cherry', label: 'Cherry', css: 'contrast(1.06) saturate(1.22) hue-rotate(-8deg) brightness(1.02)' },
  { id: 'fade', label: 'Fade', css: 'contrast(0.9) brightness(1.06) saturate(0.82)' },
  { id: 'crisp', label: 'Crisp', css: 'contrast(1.14) saturate(1.1)' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.08)' },
];

export function getFilterCss(filterId) {
  return PHOTO_FILTERS.find((f) => f.id === filterId)?.css || 'none';
}

export const STORY_GRADIENTS = [
  { id: 'cherry', label: 'Cherry', value: 'linear-gradient(140deg, #b9163a 0%, #e03c5f 55%, #f59a6a 100%)' },
  { id: 'espresso', label: 'Espresso', value: 'linear-gradient(140deg, #1f1718 0%, #4b2d34 60%, #8c3f4d 100%)' },
  { id: 'sage', label: 'Olive', value: 'linear-gradient(140deg, #213d2e 0%, #3d6b52 60%, #7da380 100%)' },
  { id: 'dusk', label: 'Dusk', value: 'linear-gradient(140deg, #22354f 0%, #4d6483 55%, #d68b7a 100%)' },
  { id: 'amber', label: 'Amber', value: 'linear-gradient(140deg, #6b3b12 0%, #b4651e 55%, #e6a95e 100%)' },
];

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
