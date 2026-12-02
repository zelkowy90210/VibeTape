const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };

export const PlayIcon = (p) => <svg {...base} {...p}><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" /></svg>;
export const PauseIcon = (p) => <svg {...base} {...p}><rect x="6" y="4" width="4.5" height="16" /><rect x="13.5" y="4" width="4.5" height="16" /></svg>;
export const PrevIcon = (p) => <svg {...base} {...p}><rect x="5" y="5" width="2.5" height="14" /><path d="M19 5.6v12.8a.8.8 0 0 1-1.25.66l-8.6-6.4a.8.8 0 0 1 0-1.32l8.6-6.4A.8.8 0 0 1 19 5.6Z" /></svg>;
export const NextIcon = (p) => <svg {...base} {...p}><rect x="16.5" y="5" width="2.5" height="14" /><path d="M5 5.6v12.8a.8.8 0 0 0 1.25.66l8.6-6.4a.8.8 0 0 0 0-1.32l-8.6-6.4A.8.8 0 0 0 5 5.6Z" /></svg>;
export const BookmarkIcon = ({ filled, ...p }) => (
  <svg {...base} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" {...p}>
    <path d="M6 3.5h12v17l-6-4.5-6 4.5v-17Z" />
  </svg>
);
export const CloseIcon = (p) => <svg {...base} fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const VolumeIcon = (p) => <svg {...base} {...p}><path d="M4 9.5v5h3.5l4.5 3.5V6L7.5 9.5H4Z" /><path d="M15 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
