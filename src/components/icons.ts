const svg = (d: string, size = 16) => `<svg viewBox="0 0 ${size} ${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ARROW = svg('<path d="M3 8h10M9 4l4 4-4 4"/>');
export const OUT = svg('<path d="M5 11l6-6M6 5h5v5"/>');
export const CHEVRON = svg('<path d="M2.5 4.5 6 8l3.5-3.5"/>', 12);
export const COPY = svg('<rect x="2.5" y="4.5" width="9" height="9" rx="1"/><path d="M5 2.5h8.5V11"/>');
