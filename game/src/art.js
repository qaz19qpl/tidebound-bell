// art.js — hand-drawn SVG portraits for the keeper and every tenant of the
// tower. Flat shapes, lantern light, no borrowed assets: the whole cast is
// these strings, scaled by CSS wherever a fighter stands.
const wrap = (inner) => `<svg viewBox="0 0 200 230" role="img">${inner}</svg>`;
const glow = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="0.25"/>`;
const eye = (cx, cy, r = 4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffe9ad"/><circle cx="${cx}" cy="${cy}" r="${r / 2}" fill="#1a1206"/>`;

export const PORTRAITS = {
  // the bell-keeper: oilskin coat, storm lantern, rope over one shoulder
  hero: wrap(`
    ${glow(148, 118, 30, '#f2c14e')}
    <path d="M62 228 L74 118 Q100 100 126 118 L140 228 Z" fill="#17586a"/>
    <path d="M74 118 Q100 100 126 118 L132 170 Q100 156 68 170 Z" fill="#0e3547"/>
    <path d="M70 128 Q112 160 138 210" stroke="#c9a86a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="84" r="27" fill="#e8b98d"/>
    <path d="M68 80 Q100 44 132 80 L138 88 Q100 72 62 88 Z" fill="#f2c14e"/>
    <rect x="94" y="44" width="12" height="16" rx="3" fill="#c98f2b"/>
    ${eye(90, 84)}${eye(110, 84)}
    <path d="M90 100 Q100 106 110 100" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M126 128 Q146 122 148 104" stroke="#e8b98d" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect x="136" y="104" width="25" height="34" rx="5" fill="#2b2b33" stroke="#f2c14e" stroke-width="3"/>
    <circle cx="148" cy="121" r="8" fill="#ffd977"/>
    <path d="M70 140 Q52 170 56 204" stroke="#12414f" stroke-width="13" fill="none" stroke-linecap="round"/>`),
  gull: wrap(`
    <ellipse cx="100" cy="150" rx="52" ry="40" fill="#dfe6ea"/>
    <path d="M52 138 Q6 96 14 60 Q56 84 76 124 Z" fill="#b9c6cf"/>
    <path d="M148 138 Q194 96 186 60 Q144 84 124 124 Z" fill="#b9c6cf"/>
    <circle cx="100" cy="102" r="30" fill="#f2f5f7"/>
    <path d="M88 104 L58 118 L90 122 Z" fill="#f2a93c"/>
    ${eye(94, 96, 5)}
    <path d="M78 82 Q100 70 122 82" stroke="#8fa3ae" stroke-width="5" fill="none"/>
    <path d="M88 188 L84 216 M112 188 L116 216" stroke="#f2a93c" stroke-width="6" stroke-linecap="round"/>`),
  crab: wrap(`
    <ellipse cx="100" cy="152" rx="62" ry="42" fill="#b45a32"/>
    <path d="M44 128 Q100 104 156 128 L150 152 Q100 134 50 152 Z" fill="#8f4223"/>
    <circle cx="34" cy="96" r="27" fill="#c96a3d"/><path d="M34 96 L14 74 M34 96 L56 76" stroke="#8f4223" stroke-width="8" stroke-linecap="round"/>
    <circle cx="166" cy="96" r="27" fill="#c96a3d"/><path d="M166 96 L186 74 M166 96 L144 76" stroke="#8f4223" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 116 L80 88 M116 116 L120 88" stroke="#8f4223" stroke-width="6"/>
    ${eye(80, 84, 6)}${eye(120, 84, 6)}
    <path d="M46 186 L18 214 M66 194 L50 222 M154 186 L182 214 M134 194 L150 222" stroke="#8f4223" stroke-width="8" stroke-linecap="round"/>`),
  acolyte: wrap(`
    ${glow(100, 90, 52, '#39c2c9')}
    <path d="M58 228 L70 116 Q100 96 130 116 L144 228 Z" fill="#22455e"/>
    <path d="M70 116 Q100 96 130 116 L126 150 Q100 136 74 150 Z" fill="#39c2c9" opacity="0.55"/>
    <circle cx="100" cy="82" r="28" fill="#9fc6c9"/>
    <path d="M66 78 Q100 34 134 78 Q118 62 100 62 Q82 62 66 78Z" fill="#16324a"/>
    ${eye(89, 82, 5)}${eye(111, 82, 5)}
    <ellipse cx="100" cy="102" rx="7" ry="10" fill="#0d2a3a"/>
    <path d="M100 150 L100 196 M84 168 L116 168" stroke="#f2c14e" stroke-width="5" stroke-linecap="round"/>
    <path d="M66 140 Q44 176 50 210 M134 140 Q156 176 150 210" stroke="#1a3a52" stroke-width="13" fill="none" stroke-linecap="round"/>`),
  eel: wrap(`
    ${glow(146, 66, 40, '#ffd977')}
    <path d="M30 214 Q90 196 66 150 Q44 108 96 96 Q150 84 140 44" stroke="#2e7d6b" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M30 214 Q90 196 66 150 Q44 108 96 96 Q150 84 140 44" stroke="#45a58c" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="142" cy="42" r="17" fill="#2e7d6b"/>
    <path d="M142 26 Q150 8 166 10" stroke="#2e7d6b" stroke-width="5" fill="none"/>
    <circle cx="168" cy="12" r="10" fill="#ffd977"/>
    ${eye(138, 40, 5)}
    <path d="M150 52 Q160 56 168 50" stroke="#dff7ee" stroke-width="3" fill="none"/>`),
  brute: wrap(`
    <path d="M44 228 L54 118 Q100 88 146 118 L158 228 Z" fill="#5d6b5a"/>
    <circle cx="70" cy="140" r="15" fill="#d8cfb8"/><circle cx="126" cy="128" r="18" fill="#cbbfa3"/>
    <circle cx="96" cy="176" r="13" fill="#d8cfb8"/><circle cx="140" cy="186" r="11" fill="#cbbfa3"/>
    <circle cx="70" cy="140" r="6" fill="#7a6f55"/><circle cx="126" cy="128" r="7" fill="#7a6f55"/>
    <circle cx="100" cy="84" r="30" fill="#77856f"/>
    <path d="M72 72 Q100 52 128 72 L124 60 Q100 46 76 60Z" fill="#d8cfb8"/>
    ${eye(88, 84, 5)}${eye(112, 84, 5)}
    <path d="M84 106 Q100 98 116 106" stroke="#39422f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M52 138 Q24 172 34 214 M148 138 Q176 172 166 214" stroke="#4c5947" stroke-width="17" fill="none" stroke-linecap="round"/>`),
  siren: wrap(`
    ${glow(100, 110, 66, '#b78cff')}
    <path d="M66 228 Q84 168 72 128 Q100 112 128 128 Q116 168 136 228 Q100 210 66 228Z" fill="#3a2a63"/>
    <path d="M72 128 Q40 150 30 196 M128 128 Q160 150 170 196" stroke="#4c3880" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="84" r="27" fill="#cdbcf2"/>
    <path d="M70 84 Q64 34 100 30 Q136 34 130 84 Q142 130 128 150 Q124 104 100 100 Q76 104 72 150 Q58 130 70 84Z" fill="#6d4fc2"/>
    ${eye(90, 82, 5)}${eye(110, 82, 5)}
    <ellipse cx="100" cy="102" rx="6" ry="9" fill="#2a1a4a"/>
    <path d="M52 60 Q40 84 48 108 M148 60 Q160 84 152 108" stroke="#b78cff" stroke-width="4" fill="none" opacity="0.8"/>`),
  warden: wrap(`
    ${glow(100, 120, 70, '#ff7a3c')}
    <path d="M52 228 L62 112 Q100 92 138 112 L150 228 Z" fill="#6e4a35"/>
    <path d="M62 112 Q100 92 138 112 L134 152 Q100 138 66 152Z" fill="#8a5f42"/>
    <circle cx="100" cy="76" r="30" fill="#7d5a40"/>
    <path d="M66 66 L134 66 L128 40 L72 40Z" fill="#4a3423"/>
    <rect x="78" y="70" width="44" height="9" rx="4" fill="#ffd977"/>
    <path d="M100 150 L100 210 M78 176 L122 176" stroke="#ff7a3c" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 130 Q30 160 40 208 M140 130 Q172 158 162 206" stroke="#5d3f2c" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="162" cy="206" r="13" fill="#8a5f42"/>`),
  kraken: wrap(`
    <ellipse cx="100" cy="104" rx="56" ry="62" fill="#7c3a5e"/>
    <path d="M52 76 Q100 44 148 76 Q128 58 100 58 Q72 58 52 76Z" fill="#9a4d78"/>
    ${eye(80, 100, 7)}${eye(120, 100, 7)}
    <path d="M82 134 Q100 146 118 134" stroke="#3d1a2e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M56 152 Q30 190 44 224 M84 162 Q72 198 88 226 M116 162 Q128 198 112 226 M144 152 Q170 190 156 224"
      stroke="#7c3a5e" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M56 152 Q30 190 44 224 M144 152 Q170 190 156 224" stroke="#9a4d78" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="70" r="6" fill="#c98bb0"/><circle cx="130" cy="64" r="5" fill="#c98bb0"/>`),
  bellmother: wrap(`
    ${glow(100, 104, 84, '#f2c14e')}
    <path d="M100 18 Q142 30 148 92 L162 168 Q100 188 38 168 L52 92 Q58 30 100 18Z" fill="#a87c2a"/>
    <path d="M100 18 Q142 30 148 92 L152 126 Q100 110 48 126 L52 92 Q58 30 100 18Z" fill="#c99634"/>
    <rect x="88" y="2" width="24" height="22" rx="6" fill="#7a5a1e"/>
    <path d="M38 168 Q100 188 162 168 L168 190 Q100 212 32 190Z" fill="#7a5a1e"/>
    ${eye(80, 104, 7)}${eye(120, 104, 7)}
    <ellipse cx="100" cy="140" rx="15" ry="20" fill="#3a2a08"/>
    <path d="M64 146 Q36 176 46 216 M136 146 Q164 176 154 216" stroke="#8a6524" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="196" r="13" fill="#5d4517"/>
    <path d="M70 60 Q100 46 130 60" stroke="#ffe1a1" stroke-width="5" fill="none" opacity="0.8"/>`),
};

export function portraitSvg(art) {
  return PORTRAITS[art] || PORTRAITS.gull;
}
