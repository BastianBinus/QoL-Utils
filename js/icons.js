function svg(paths, { size = 18, viewBox = "0 0 24 24" } = {}) {
  return `<svg width="${size}" height="${size}" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export const icons = {
  search: () =>
    svg(`
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 L21 21" />
    `),
  braces: () =>
    `<svg width="18" height="18" viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor" font-family="Manrope,sans-serif">{ }</text></svg>`,
  swap: () =>
    svg(`
      <path d="M4 8h13" />
      <path d="M14 4l3 4-3 4" />
      <path d="M20 16H7" />
      <path d="M10 12l-3 4 3 4" />
    `),
  indent: () =>
    svg(
      `
      <path d="M4 5h16" />
      <path d="M8 12h12" />
      <path d="M12 19h8" />
      <path d="M4 10.5v5l3-2.5-3-2.5" />
    `,
      { size: 16 },
    ),
  paste: () =>
    svg(
      `
      <rect x="6" y="5" width="12" height="16" rx="1.5" />
      <rect x="9" y="3" width="6" height="3.5" rx="1" />
    `,
      { size: 16 },
    ),
  copy: () =>
    svg(
      `
      <rect x="4" y="8" width="12" height="13" rx="1.5" />
      <path d="M8 8V5.5A1.5 1.5 0 0 1 9.5 4H18a2 2 0 0 1 2 2v11.5a1.5 1.5 0 0 1-1.5 1.5H16" />
    `,
      { size: 16 },
    ),
  reset: () =>
    svg(
      `
      <path d="M20 12a8 8 0 1 1-3-6.2" />
      <path d="M20 3v5h-5" />
    `,
      { size: 16 },
    ),
  grid: () =>
    svg(
      `
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.3" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.3" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.3" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.3" />
    `,
      { size: 15 },
    ),
  blades: () =>
    svg(
      `
      <rect x="2.5" y="5" width="4.5" height="14" rx="1" />
      <rect x="9.7" y="2.5" width="4.6" height="19" rx="1" />
      <rect x="17" y="5" width="4.5" height="14" rx="1" />
    `,
      { size: 15 },
    ),
};
