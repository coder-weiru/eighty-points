/**
 * Christmas jokers: Santa in colour for the big joker and in black and white for the small one, in the same
 * 240×336 box as the classic faces. Our own artwork. The left strip is left plain because Card.tsx draws the
 * JOKER index there.
 */

type Ink = { hat: string; hatDark: string; skin: string; cheek: string; nose: string; fur: string; furLine: string; eye: string; holly: string; berry: string; text: string; frame: string };

const COLOUR: Ink = {
  hat: '#d62839', hatDark: '#9e1b2a', skin: '#f7cfae', cheek: '#f29b9b', nose: '#e57f73', fur: '#ffffff', furLine: '#b9c1ca',
  eye: '#2b1d16', holly: '#2e9e5b', berry: '#d62839', text: '#c8102e', frame: '#c8102e',
};

const MONO: Ink = {
  hat: '#2a2a2a', hatDark: '#000000', skin: '#ffffff', cheek: '#ffffff', nose: '#ffffff', fur: '#ffffff', furLine: '#2a2a2a',
  eye: '#1d1d1f', holly: '#2a2a2a', berry: '#2a2a2a', text: '#1d1d1f', frame: '#1d1d1f',
};

const snowflake = (x: number, y: number, r: number, color: string) => {
  const arms = [0, 60, 120]
    .map((a) => `<line x1="${-r}" y1="0" x2="${r}" y2="0" transform="rotate(${a})"/>`)
    .join('');
  return `<g transform="translate(${x} ${y})" stroke="${color}" stroke-width="3" stroke-linecap="round">${arms}</g>`;
};

function santa(ink: Ink): string {
  const line = ink === MONO ? ` stroke="${ink.furLine}" stroke-width="3"` : ` stroke="${ink.furLine}" stroke-width="2"`;
  const faceLine = ink === MONO ? ` stroke="${ink.eye}" stroke-width="3"` : '';
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="-120 -168 240 336">`,
    `<rect x="-119" y="-167" width="238" height="334" rx="12" fill="#fff" stroke="#888" stroke-width="1"/>`,
    `<rect x="-56" y="-156" width="168" height="312" rx="10" fill="none" stroke="${ink.frame}" stroke-width="3" stroke-dasharray="10 6"/>`,
    snowflake(-30, -130, 9, ink === MONO ? '#999' : '#9cc9ee'),
    snowflake(92, 128, 9, ink === MONO ? '#999' : '#9cc9ee'),
    snowflake(-32, 92, 7, ink === MONO ? '#bbb' : '#b9dcf5'),
    // Hat, with a floppy tip and a pom-pom.
    `<path d="M-32 -52 C-28 -112 10 -142 56 -138 C88 -134 102 -112 100 -84 L84 -82 C82 -100 72 -108 60 -104 C56 -88 62 -70 74 -52 Z" fill="${ink.hat}"${ink === MONO ? '' : ` stroke="${ink.hatDark}" stroke-width="2"`}/>`,
    `<circle cx="94" cy="-78" r="15" fill="${ink.fur}"${line}/>`,
    // Face.
    `<ellipse cx="22" cy="-14" rx="46" ry="44" fill="${ink.skin}"${faceLine}/>`,
    ink === MONO ? '' : `<ellipse cx="-4" cy="2" rx="9" ry="6" fill="${ink.cheek}" opacity="0.7"/><ellipse cx="48" cy="2" rx="9" ry="6" fill="${ink.cheek}" opacity="0.7"/>`,
    // Brim.
    `<rect x="-40" y="-66" width="124" height="28" rx="14" fill="${ink.fur}"${line}/>`,
    // Eyes, eyebrows, nose.
    `<circle cx="6" cy="-16" r="5.5" fill="${ink.eye}"/><circle cx="38" cy="-16" r="5.5" fill="${ink.eye}"/>`,
    `<path d="M-4 -28 Q6 -36 16 -28 M28 -28 Q38 -36 48 -28" stroke="${ink === MONO ? ink.eye : '#e8e8e8'}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    // Beard: a big cloud from ear to ear.
    `<path d="M-26 -8 C-38 30 -26 76 2 98 C14 112 30 112 42 98 C70 76 82 30 70 -8 C60 18 42 26 22 26 C2 26 -16 18 -26 -8 Z" fill="${ink.fur}"${line}/>`,
    `<path d="M2 40 Q10 60 6 82 M22 44 Q24 70 22 96 M42 40 Q36 60 40 82" stroke="${ink.furLine}" stroke-width="2" fill="none" opacity="0.8"/>`,
    // Moustache and nose.
    `<path d="M22 12 C10 2 -10 4 -16 18 C-4 16 8 22 22 16 C36 22 48 16 60 18 C54 4 34 2 22 12 Z" fill="${ink.fur}"${line}/>`,
    `<circle cx="22" cy="4" r="9" fill="${ink.nose}"${faceLine}/>`,
    `<path d="M14 28 Q22 34 30 28" stroke="${ink.eye}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    // Holly on the brim.
    `<g transform="translate(-24 -54)"><path d="M0 0 C-10 -14 -24 -10 -26 -2 C-18 -4 -10 4 0 0 Z" fill="${ink.holly}"/><path d="M0 0 C6 -14 20 -16 26 -8 C18 -6 10 4 0 0 Z" fill="${ink.holly}"/>`,
    `<circle cx="-3" cy="-3" r="5" fill="${ink.berry}"${ink === MONO ? ' stroke="#fff" stroke-width="1.5"' : ''}/><circle cx="5" cy="-6" r="5" fill="${ink.berry}"${ink === MONO ? ' stroke="#fff" stroke-width="1.5"' : ''}/></g>`,
    `<text x="28" y="138" text-anchor="middle" font-family="Georgia, serif" font-size="24" font-weight="700" font-style="italic" fill="${ink.text}">Ho Ho Ho</text>`,
    `</svg>`,
  ].join('');
}

/** Santa faces for the two jokers, keyed like FACES. */
export const SANTA_FACES: Record<'BJK' | 'SJK', string> = { BJK: santa(COLOUR), SJK: santa(MONO) };
