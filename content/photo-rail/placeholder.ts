// Neutral stand-in photos for the scroll demos: a soft grey landscape as an
// SVG data URI, so the docs ship no client imagery and need no network.
const TONES = [
  ["#e7e5e4", "#a8a29e", "#57534e"],
  ["#e5e7eb", "#9ca3af", "#4b5563"],
  ["#f4f4f5", "#a1a1aa", "#52525b"],
  ["#e7e5e4", "#78716c", "#292524"],
  ["#f5f5f4", "#d6d3d1", "#78716c"],
  ["#e4e4e7", "#71717a", "#27272a"],
];

export function placeholder(seed: number, width = 400, height = 500): string {
  const [sky, hill, ground] = TONES[seed % TONES.length];
  const sun = 0.2 + ((seed * 37) % 60) / 100;
  const ridge = 0.5 + ((seed * 13) % 20) / 100;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
<rect width="100%" height="100%" fill="${sky}"/>
<circle cx="${width * sun}" cy="${height * 0.3}" r="${width * 0.09}" fill="#fafaf9" opacity="0.9"/>
<path d="M0 ${height * ridge} Q ${width * 0.35} ${height * (ridge - 0.14)} ${width * 0.6} ${height * ridge} T ${width} ${height * (ridge - 0.05)} V ${height} H 0 Z" fill="${hill}"/>
<path d="M0 ${height * 0.78} Q ${width * 0.5} ${height * 0.68} ${width} ${height * 0.8} V ${height} H 0 Z" fill="${ground}"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
