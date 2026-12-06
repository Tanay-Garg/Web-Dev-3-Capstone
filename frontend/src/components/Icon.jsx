import React from 'react';

const paths = {
  search: <><circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 4.8 4.8"/></>,
  bag: <><path d="M5 8.5h14l1 12H4l1-12Z"/><path d="M8.7 9V6.8a3.3 3.3 0 0 1 6.6 0V9"/></>,
  user: <><circle cx="12" cy="8" r="3.3"/><path d="M5.5 20c.7-3.4 3-5.3 6.5-5.3s5.8 1.9 6.5 5.3"/></>,
  heart: <path d="M20.5 8.8c0 5-8.5 10-8.5 10s-8.5-5-8.5-10a4.2 4.2 0 0 1 7.3-2.8A4.2 4.2 0 0 1 20.5 8.8Z"/>,
  arrow: <><path d="M4.5 12h14"/><path d="m13 6 6 6-6 6"/></>,
  arrowUp: <><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  minus: <path d="M5 12h14"/>,
  check: <path d="m5 12 4.2 4.2L19 6.8"/>,
  truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/></>,
  shield: <path d="M12 3 19 6v5c0 4.3-2.8 8-7 10-4.2-2-7-5.7-7-10V6l7-3Z"/>,
  headset: <><path d="M4 13v-1a8 8 0 1 1 16 0v1"/><path d="M4 13h3v5H5a1 1 0 0 1-1-1v-4ZM20 13h-3v5h2a1 1 0 0 0 1-1v-4Z"/></>,
  rotate: <><path d="M20 11a8 8 0 0 0-14-4L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14 4l2-2"/></>,
  filter: <><path d="M4 6h16M7 12h10M10 18h4"/></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  spark: <path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Z"/>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  chevron: <path d="m8 10 4 4 4-4"/>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>,
  edit: <><path d="m4 20 4.2-1 10-10a2.2 2.2 0 0 0-3.1-3.1l-10 10L4 20Z"/><path d="m13.5 7.5 3 3"/></>,
  trash: <><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></>,
  box: <><path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></>,
  tag: <><path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="8" cy="8" r="1.2"/></>
};

export function Icon({ name, size = 20, fill = 'none', strokeWidth = 1.7, className = '' }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.spark}</svg>;
}
