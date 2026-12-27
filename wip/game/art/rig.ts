// Live vector rig — the character drawn in SVG so the clothing layer can actually come off.
// The image generator caps at lingerie; this rig carries the nude states.
// Adult character (23). Flat-shaded pin-up construction: paper-doll parts, one silhouette.

export interface RigState {
  top: 'hoodie' | 'crop' | 'bra' | 'lace' | 'shirt' | 'bare';
  bottom: 'shorts' | 'panties' | 'thong' | 'bare';
  robe: boolean;
  headset: boolean;
  blush: number; // 0..1
  heat: number; // 0..100
}

export const RIG_BY_OUTFIT: Record<string, RigState> = {
  hoodie: { top: 'hoodie', bottom: 'shorts', robe: false, headset: true, blush: 0.35, heat: 0 },
  crop: { top: 'crop', bottom: 'shorts', robe: false, headset: true, blush: 0.45, heat: 0 },
  lace: { top: 'lace', bottom: 'panties', robe: true, headset: true, blush: 0.6, heat: 0 },
  shirt: { top: 'shirt', bottom: 'thong', robe: false, headset: true, blush: 0.6, heat: 0 },
  backless: { top: 'bare', bottom: 'thong', robe: false, headset: true, blush: 0.7, heat: 0 },
  bath: { top: 'bare', bottom: 'bare', robe: true, headset: false, blush: 0.75, heat: 0 },
  sheets: { top: 'bare', bottom: 'bare', robe: true, headset: true, blush: 0.8, heat: 0 },
  afterglow: { top: 'bare', bottom: 'bare', robe: true, headset: false, blush: 0.9, heat: 0 },
  starlet: { top: 'bare', bottom: 'thong', robe: false, headset: true, blush: 0.85, heat: 0 },
};

const SKIN = '#f4d4c6';
const SKIN_SHADE = '#e3b3a3';
const SKIN_DEEP = '#cf9384';
const HAIR_A = '#e6ddf6';
const HAIR_B = '#b9a8e0';
const LACE = 'rgba(20,14,28,0.92)';
const VIOLET = '#8b5cf6';

function face(blush: number, heat: number): string {
  const b = Math.min(1, blush + heat / 160);
  const mouth = heat > 60
    ? '<path d="M188 168 q12 -9 24 0 q-12 14 -24 0z" fill="#b6415c"/>'
    : '<path d="M188 166 q12 10 24 0" fill="none" stroke="#c2566b" stroke-width="3.4" stroke-linecap="round"/>';
  return `
  <ellipse cx="200" cy="128" rx="53" ry="60" fill="url(#skinFace)"/>
  <path d="M147 122 q-4 44 22 62 q-30 -6 -34 -46 q-2 -14 12 -16z" fill="${SKIN_SHADE}" opacity="0.5"/>
  <!-- eyes -->
  <g>
    <ellipse cx="176" cy="140" rx="15" ry="17" fill="#fdf6fb"/>
    <ellipse cx="224" cy="140" rx="15" ry="17" fill="#fdf6fb"/>
    <ellipse cx="177" cy="142" rx="10" ry="13" fill="${VIOLET}"/>
    <ellipse cx="223" cy="142" rx="10" ry="13" fill="${VIOLET}"/>
    <ellipse cx="177" cy="144" rx="5" ry="7" fill="#2b1a3d"/>
    <ellipse cx="223" cy="144" rx="5" ry="7" fill="#2b1a3d"/>
    <circle cx="181" cy="136" r="4" fill="#ffffff" opacity="0.95"/>
    <circle cx="227" cy="136" r="4" fill="#ffffff" opacity="0.95"/>
    <path d="M160 122 q16 -10 32 -2" fill="none" stroke="#5b4a72" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M208 120 q16 -8 32 2" fill="none" stroke="#5b4a72" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M161 143 q15 9 30 0" fill="none" stroke="#3b2b52" stroke-width="4" stroke-linecap="round"/>
    <path d="M209 143 q15 9 30 0" fill="none" stroke="#3b2b52" stroke-width="4" stroke-linecap="round"/>
  </g>
  <ellipse cx="200" cy="158" rx="3" ry="2.2" fill="${SKIN_DEEP}" opacity="0.7"/>
  ${mouth}
  <circle cx="238" cy="153" r="2.4" fill="#7a5348"/>
  <ellipse cx="163" cy="156" rx="17" ry="8" fill="#ff6f9c" opacity="${(0.12 + b * 0.45).toFixed(2)}"/>
  <ellipse cx="237" cy="156" rx="17" ry="8" fill="#ff6f9c" opacity="${(0.12 + b * 0.45).toFixed(2)}"/>
  `;
}

function headset(): string {
  return `
  <g>
    <path d="M143 96 q57 -44 114 0" fill="none" stroke="#241a33" stroke-width="13" stroke-linecap="round"/>
    <path d="M143 96 q57 -44 114 0" fill="none" stroke="url(#neonStroke)" stroke-width="4" stroke-linecap="round"/>
    <path d="M132 78 l-4 -30 l26 14z" fill="#241a33"/>
    <path d="M268 78 l4 -30 l-26 14z" fill="#241a33"/>
    <path d="M132 78 l-3 -22 l19 10z" fill="url(#neonStroke)" opacity="0.9"/>
    <path d="M268 78 l3 -22 l-19 10z" fill="url(#neonStroke)" opacity="0.9"/>
    <circle cx="139" cy="132" r="20" fill="#241a33"/>
    <circle cx="261" cy="132" r="20" fill="#241a33"/>
    <circle cx="139" cy="132" r="9" fill="none" stroke="url(#neonStroke)" stroke-width="3"/>
    <circle cx="261" cy="132" r="9" fill="none" stroke="url(#neonStroke)" stroke-width="3"/>
  </g>`;
}

function hairBack(): string {
  return `
  <path d="M200 58 q-78 6 -86 92 q-6 62 10 118 q10 34 20 52 q-26 -6 -34 -46 q-14 -70 -2 -132 q16 -84 92 -84z" fill="url(#hairGrad)"/>
  <path d="M200 58 q78 6 86 92 q6 62 -10 118 q-10 34 -20 52 q26 -6 34 -46 q14 -70 2 -132 q-16 -84 -92 -84z" fill="url(#hairGrad)"/>`;
}

function hairFront(): string {
  return `
  <path d="M200 62 q-60 2 -66 62 q-2 26 8 44 q-14 -20 -10 -52 q6 -62 68 -54z" fill="url(#hairGrad)"/>
  <path d="M200 62 q60 2 66 62 q2 26 -8 44 q14 -20 10 -52 q-6 -62 -68 -54z" fill="url(#hairGrad)"/>
  <path d="M147 96 q22 -30 54 -30 q-30 12 -40 44 q-8 26 -4 40 q-16 -26 -10 -54z" fill="${HAIR_A}" opacity="0.95"/>
  <path d="M253 96 q-22 -30 -54 -30 q30 12 40 44 q8 26 4 40 q16 -26 10 -54z" fill="${HAIR_A}" opacity="0.95"/>
  <path d="M170 70 q34 -22 66 -2 q-30 -8 -66 2z" fill="#fbf8ff" opacity="0.55"/>`;
}

function torso(): string {
  return `
  <path d="M200 188
    C 172 188 146 200 134 222
    C 124 242 128 268 136 288
    C 143 308 142 330 148 352
    C 156 380 176 396 200 396
    C 224 396 244 380 252 352
    C 258 330 257 308 264 288
    C 272 268 276 242 266 222
    C 254 200 228 188 200 188z" fill="url(#skinBody)"/>
  <!-- neck -->
  <path d="M184 176 h32 v26 q-16 10 -32 0z" fill="${SKIN}"/>
  <path d="M184 176 h32 v10 q-16 8 -32 0z" fill="${SKIN_SHADE}" opacity="0.55"/>`;
}

function arms(): string {
  return `
  <path d="M138 220 q-16 12 -18 40 q-4 46 4 84 q4 22 14 34 q14 14 26 2 q10 -12 2 -30 q-14 -30 -18 -66 q-4 -40 4 -62z" fill="url(#skinLimb)"/>
  <path d="M262 220 q16 12 18 40 q4 46 -4 84 q-4 22 -14 34 q-14 14 -26 2 q-10 -12 -2 -30 q14 -30 18 -66 q4 -40 -4 -62z" fill="url(#skinLimb)"/>`;
}

function legs(): string {
  return `
  <path d="M156 370 q-16 60 -14 112 q2 46 12 78 q4 16 22 16 q18 0 20 -18 q2 -40 10 -76 q10 -52 6 -108z" fill="url(#skinLimb)"/>
  <path d="M244 370 q16 60 14 112 q-2 46 -12 78 q-4 16 -22 16 q-18 0 -20 -18 q-2 -40 -10 -76 q-10 -52 -6 -108z" fill="url(#skinLimb)"/>
  <path d="M164 398 q-10 52 -8 96" fill="none" stroke="${SKIN_SHADE}" stroke-width="5" opacity="0.4" stroke-linecap="round"/>
  <path d="M236 398 q10 52 8 96" fill="none" stroke="${SKIN_SHADE}" stroke-width="5" opacity="0.4" stroke-linecap="round"/>`;
}

function breasts(heat: number): string {
  const hard = heat > 55;
  return `
  <g>
    <ellipse cx="168" cy="286" rx="43" ry="41" fill="url(#skinBreast)"/>
    <ellipse cx="232" cy="286" rx="43" ry="41" fill="url(#skinBreast)"/>
    <path d="M129 292 q39 26 78 4" fill="none" stroke="${SKIN_SHADE}" stroke-width="4" opacity="0.55"/>
    <path d="M271 292 q-39 26 -78 4" fill="none" stroke="${SKIN_SHADE}" stroke-width="4" opacity="0.55"/>
    <circle cx="166" cy="292" r="${hard ? 13 : 11}" fill="#d98a80"/>
    <circle cx="234" cy="292" r="${hard ? 13 : 11}" fill="#d98a80"/>
    <circle cx="166" cy="292" r="${hard ? 6.5 : 5}" fill="#b85f5c"/>
    <circle cx="234" cy="292" r="${hard ? 6.5 : 5}" fill="#b85f5c"/>
    <circle cx="163" cy="289" r="2.2" fill="#eab3ab" opacity="0.8"/>
    <circle cx="231" cy="289" r="2.2" fill="#eab3ab" opacity="0.8"/>
  </g>`;
}

function mound(): string {
  return `
  <g>
    <path d="M176 348 q24 -8 48 0 q4 22 -6 34 q-18 12 -36 0 q-10 -12 -6 -34z" fill="${SKIN_SHADE}" opacity="0.85"/>
    <path d="M200 352 v30" stroke="${SKIN_DEEP}" stroke-width="2.4" opacity="0.6" stroke-linecap="round"/>
    <path d="M172 384 q28 14 56 0" fill="none" stroke="${SKIN_SHADE}" stroke-width="3" opacity="0.5"/>
  </g>`;
}

function clothe(state: RigState): string {
  const t = state.top;
  const b = state.bottom;
  const out: string[] = [];

  if (t === 'bra' || t === 'lace') {
    out.push(`
    <g>
      <path d="M126 268 q42 -26 74 -4 q4 40 -22 54 q-30 16 -46 -10 q-10 -18 -6 -40z" fill="${LACE}"/>
      <path d="M274 268 q-42 -26 -74 -4 q-4 40 22 54 q30 16 46 -10 q10 -18 6 -40z" fill="${LACE}"/>
      <path d="M129 300 q71 22 142 0" fill="none" stroke="${LACE}" stroke-width="9"/>
      <path d="M158 254 l-14 -34" stroke="${LACE}" stroke-width="6"/>
      <path d="M242 254 l14 -34" stroke="${LACE}" stroke-width="6"/>
      <circle cx="200" cy="308" r="6" fill="none" stroke="#f9a8d4" stroke-width="2.6"/>
      <path d="M136 276 q30 -14 58 -2" fill="none" stroke="#f9a8d4" stroke-width="1.6" opacity="0.55"/>
      <path d="M264 276 q-30 -14 -58 -2" fill="none" stroke="#f9a8d4" stroke-width="1.6" opacity="0.55"/>
    </g>`);
  }
  if (t === 'crop') {
    out.push(`
    <g>
      <path d="M132 236 q68 -22 136 0 q6 34 -4 56 q-64 18 -128 0 q-10 -22 -4 -56z" fill="#c9b6e8"/>
      <path d="M132 236 q68 -22 136 0 q2 12 0 20 q-68 -18 -136 0 q-2 -8 0 -20z" fill="#e2d6f7" opacity="0.8"/>
      <path d="M186 288 q14 10 28 0 q-4 16 -14 22 q-10 -6 -14 -22z" fill="#c9b6e8"/>
    </g>`);
  }
  if (t === 'hoodie') {
    out.push(`
    <g>
      <path d="M118 214 q82 -40 164 0 q16 26 10 66 q-12 62 -20 112 q-72 24 -144 0 q-8 -50 -20 -112 q-6 -40 10 -66z" fill="#1d1729"/>
      <path d="M132 216 q68 -30 136 0 q6 18 2 30 q-70 -26 -140 0 q-4 -12 2 -30z" fill="#2a2140"/>
      <path d="M256 250 q26 10 30 40 q6 44 -6 74 q-6 16 -20 14 q-12 -2 -10 -18 q8 -34 4 -64 q-2 -26 2 -46z" fill="#1d1729"/>
      <path d="M144 250 q-26 10 -30 40 q-6 44 6 74 q6 16 20 14 q12 -2 10 -18 q-8 -34 -4 -64 q2 -26 -2 -46z" fill="#1d1729"/>
      <path d="M200 240 v150" stroke="#0f0b17" stroke-width="3" opacity="0.7"/>
      <path d="M190 246 v34 M210 246 v30" stroke="#f4f0ff" stroke-width="3" stroke-linecap="round"/>
      <path d="M126 284 q74 20 148 0" stroke="#0f0b17" stroke-width="2" opacity="0.5" fill="none"/>
    </g>`);
  }
  if (t === 'shirt') {
    out.push(`
    <g>
      <path d="M128 228 q72 -26 144 0 q10 62 6 128 q-2 24 -14 40 q-64 18 -128 0 q-12 -16 -14 -40 q-4 -66 6 -128z" fill="#f6f2f7" opacity="0.96"/>
      <path d="M200 232 v158" stroke="#d9d0e2" stroke-width="2.4"/>
      <circle cx="200" cy="262" r="4.4" fill="#e5dbe8" stroke="#cfc3d6" stroke-width="1.4"/>
      <circle cx="200" cy="300" r="4.4" fill="#e5dbe8" stroke="#cfc3d6" stroke-width="1.4"/>
      <path d="M130 240 q-18 4 -22 26 q-6 34 2 64 q4 14 14 14 q10 0 10 -14 q-4 -30 -2 -54 q2 -24 -2 -36z" fill="#f6f2f7" opacity="0.9"/>
      <path d="M270 240 q18 4 22 26 q6 34 -2 64 q-4 14 -14 14 q-10 0 -10 -14 q4 -30 2 -54 q-2 -24 2 -36z" fill="#f6f2f7" opacity="0.9"/>
    </g>`);
  }
  if (b === 'panties' || b === 'thong') {
    const sheer = b === 'thong';
    out.push(`
    <g>
      <path d="M150 344 q50 16 100 0 q-6 40 -18 60 q-30 14 -64 0 q-12 -20 -18 -60z" fill="${LACE}" opacity="${sheer ? 0.85 : 0.95}"/>
      <path d="M150 344 q50 16 100 0 q-2 8 -4 14 q-46 -12 -92 0 q-2 -6 -4 -14z" fill="#f9a8d4" opacity="0.35"/>
      <path d="M152 344 q48 14 96 0" fill="none" stroke="#f9a8d4" stroke-width="1.6" opacity="0.6"/>
    </g>`);
  }
  if (b === 'shorts') {
    out.push(`
    <g>
      <path d="M146 340 q54 18 108 0 q6 34 0 62 q-8 18 -26 20 q-14 2 -16 -14 q-2 -18 -12 -18 q-10 0 -12 18 q-2 16 -16 14 q-18 -2 -26 -20 q-6 -28 0 -62z" fill="#191322"/>
      <path d="M146 340 q54 18 108 0 q2 10 2 16 q-56 -16 -112 0 q0 -6 2 -16z" fill="#2b2140"/>
      <path d="M200 350 v42" stroke="#0f0b17" stroke-width="2.4"/>
    </g>`);
  }
  if (state.robe) {
    out.push(`
    <g opacity="0.55">
      <path d="M124 218 q-26 16 -34 52 q-14 90 -8 180 q2 26 20 26 q16 0 16 -24 q-4 -96 6 -170 q4 -38 0 -64z" fill="#1a1424"/>
      <path d="M276 218 q26 16 34 52 q14 90 8 180 q-2 26 -20 26 q-16 0 -16 -24 q4 -96 -6 -170 q-4 -38 0 -64z" fill="#1a1424"/>
      <path d="M126 224 q-18 20 -22 60" fill="none" stroke="#f9a8d4" stroke-width="1.4" opacity="0.5"/>
    </g>`);
  }
  return out.join('\n');
}

export function rigSvg(state: RigState): string {
  const bareTop = state.top === 'bare';
  const bareBottom = state.bottom === 'bare';
  const glow = 0.25 + (state.heat / 100) * 0.5;
  return `
<svg viewBox="0 0 400 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nyxie, live figure">
  <defs>
    <linearGradient id="skinBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f8ded2"/><stop offset="0.6" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SHADE}"/>
    </linearGradient>
    <linearGradient id="skinFace" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbe6dc"/><stop offset="1" stop-color="#f0cabb"/>
    </linearGradient>
    <linearGradient id="skinBreast" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fae3d8"/><stop offset="1" stop-color="#e7b7a7"/>
    </linearGradient>
    <linearGradient id="skinLimb" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${SKIN_SHADE}"/><stop offset="0.45" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SHADE}"/>
    </linearGradient>
    <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${HAIR_A}"/><stop offset="1" stop-color="${HAIR_B}"/>
    </linearGradient>
    <linearGradient id="neonStroke" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff5da2"/><stop offset="1" stop-color="#8b5cf6"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.42" r="0.6">
      <stop offset="0" stop-color="#ff5da2" stop-opacity="${(glow * 0.5).toFixed(2)}"/>
      <stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="560" fill="url(#halo)"/>
  ${hairBack()}
  ${arms()}
  ${legs()}
  ${torso()}
  ${bareTop ? breasts(state.heat) : ''}
  ${bareBottom ? mound() : ''}
  ${clothe(state)}
  ${face(state.blush, state.heat)}
  ${state.headset ? headset() : ''}
  ${hairFront()}
</svg>`;
}
