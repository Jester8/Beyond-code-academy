// Builds the Beyond Code Academy logo files:   npm run brand
// Output: public/brand/ (SVG, all lettering as shapes, so no fonts are needed)
//         public/brand/png/ (PNG renders, with headless Chrome/Edge; needs puppeteer-core)
//         app/icon.svg and apple-icon.png (browser tab and iPhone home screen icons)
//
// The lettering is drawn on the same grid as the Beyond Code 2027 logo: every letter is a
// 233 x 233 block with 54-unit strokes and cut corners, and the colours are the parent brand's.
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const COLOURS = { ink: '#0B0A12', violet: '#7F3AED', tangerine: '#FF4733', lime: '#94CD01', paper: '#F4F4F1', white: '#FFFFFF' };

// Letters on a 233 grid, origin top left. B, E, Y, O, N, D and the arrow are taken from the
// Beyond Code logo; A, C and M are drawn to match.
const L = {
  A: 'M0 233V73L52 0H181L233 73V233H179V164H54V233ZM54 95V110H179V95L150 54H83Z',
  B: 'M0 0H232V90L212 116L232 144V233H0ZM54 54V90H169L179 77V54ZM54 144V179H179V156L169 144Z',
  C: 'M0 0H233V54H54V179H233V233H0Z',
  D: 'M0 0H181L233 73V233H0ZM54 54V179H179V95L150 54Z',
  E: 'M0 0H233V54H53V90H233V144H53V179H233V233H0Z',
  M: 'M0 0H64L116.5 72L169 0H233V233H179V78L116.5 164L54 78V233H0Z',
  N: 'M0 0H64L179 159V0H233V233H168L54 75V233H0Z',
  O: 'M0 0H233V233H0ZM54 54V179H179V54Z',
  Y: 'M0 0H54V85L83 126H149L179 85V0H233V108L181 180H149V233H95V180H51L0 108Z',
};
const ARROW = 'M0 0H233V233H179V88L38 231L0 194L136 54H0Z';
const SIZE = 233;
const GAP = 36; // letter gap in the parent logo

const r = (n) => +n.toFixed(2);
/** Moves and scales a path made only of absolute M, L, H, V and Z commands. */
function place(d, x, y, s) {
  return d.replace(/([MLHVZ])([^MLHVZ]*)/g, (_, c, args) => {
    const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
    if (c === 'H') return `H${r(n[0] * s + x)}`;
    if (c === 'V') return `V${r(n[0] * s + y)}`;
    if (c === 'Z') return 'Z';
    const out = [];
    for (let i = 0; i < n.length; i += 2) out.push(`${r(n[i] * s + x)} ${r(n[i + 1] * s + y)}`);
    return c + out.join(' ');
  });
}

/** A word as one path. `width` spreads the letters to fill it (a space counts as 2.5 gaps). */
function word(text, x, y, s, width) {
  const letters = [...text];
  const chars = letters.filter((c) => c !== ' ').length;
  const gaps = letters.length - 1 - letters.filter((c) => c === ' ').length * 2 + letters.filter((c) => c === ' ').length * 2.5;
  const gap = width ? (width - chars * SIZE * s) / gaps : GAP * s;
  let cx = x;
  let d = '';
  letters.forEach((c, i) => {
    if (c === ' ') { cx += gap * 1.5; return; }
    d += place(L[c], cx, y, s);
    cx += SIZE * s + (i < letters.length - 1 && letters[i + 1] !== ' ' ? gap : gap);
  });
  return { d, width: width ?? chars * SIZE * s + gaps * gap };
}

const roundRect = (x, y, w, h, rad) =>
  `M${r(x + rad)} ${r(y)}H${r(x + w - rad)}A${r(rad)} ${r(rad)} 0 0 1 ${r(x + w)} ${r(y + rad)}V${r(y + h - rad)}A${r(rad)} ${r(rad)} 0 0 1 ${r(x + w - rad)} ${r(y + h)}H${r(x + rad)}A${r(rad)} ${r(rad)} 0 0 1 ${r(x)} ${r(y + h - rad)}V${r(y + rad)}A${r(rad)} ${r(rad)} 0 0 1 ${r(x + rad)} ${r(y)}Z`;

/** The mark at (x, y) and size: the arrow points up into the square, meeting at the centre. */
function mark(x, y, size, { tile, arrow, square, mono }) {
  const u = size / 64;
  const s = (23 / 233) * u;
  const a = place(ARROW, x + 9 * u, y + 32 * u, s);
  const o = place(L.O, x + 32 * u, y + 9 * u, s);
  const t = roundRect(x, y, size, size, 15 * u);
  if (mono) return `<path fill="${mono}" fill-rule="evenodd" d="${t}${a}${o}"/>`;
  return `<path fill="${tile}" d="${t}"/><path fill="${arrow}" d="${a}"/><path fill="${square}" fill-rule="evenodd" d="${o}"/>`;
}

const ACADEMY = word('ACADEMY', 0, 0, 1);
const W = ACADEMY.width; // 1847
const SMALL = 0.5;
const LINE_GAP = 70;

/** Logo layouts. Colours: tile, arrow, square, top (BEYOND CODE), name (ACADEMY); or mono. */
function horizontal(c) {
  const block = SIZE * SMALL + LINE_GAP + SIZE; // 419.5
  const markSize = block;
  const tx = markSize + 110;
  const top = word('BEYOND CODE', tx, 0, SMALL, W);
  const name = word('ACADEMY', tx, SIZE * SMALL + LINE_GAP, 1);
  return svg(tx + W, block, [
    mark(0, 0, markSize, c),
    `<path fill="${c.mono ?? c.top}" fill-rule="evenodd" d="${top.d}"/>`,
    `<path fill="${c.mono ?? c.name}" fill-rule="evenodd" d="${name.d}"/>`,
  ]);
}
function stacked(c) {
  const markSize = 560;
  const y1 = markSize + 120;
  const top = word('BEYOND CODE', 0, y1, SMALL, W);
  const name = word('ACADEMY', 0, y1 + SIZE * SMALL + LINE_GAP, 1);
  return svg(W, y1 + SIZE * SMALL + LINE_GAP + SIZE, [
    mark((W - markSize) / 2, 0, markSize, c),
    `<path fill="${c.mono ?? c.top}" fill-rule="evenodd" d="${top.d}"/>`,
    `<path fill="${c.mono ?? c.name}" fill-rule="evenodd" d="${name.d}"/>`,
  ]);
}
const markOnly = (c) => svg(64, 64, [mark(0, 0, 64, c)]);

function svg(w, h, parts) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(w)} ${r(h)}" width="${r(w / 10)}" height="${r(h / 10)}" role="img" aria-label="Beyond Code Academy">\n<title>Beyond Code Academy</title>\n${parts.join('\n')}\n</svg>\n`;
}

const { ink, violet, tangerine, lime, white } = COLOURS;
const LIGHT = { tile: ink, arrow: lime, square: tangerine, top: violet, name: ink };
const DARK = { tile: violet, arrow: lime, square: tangerine, top: lime, name: white };

export const FILES = {
  'academy-logo.svg': horizontal(LIGHT),
  'academy-logo-dark.svg': horizontal(DARK),
  'academy-logo-stacked.svg': stacked(LIGHT),
  'academy-logo-stacked-dark.svg': stacked(DARK),
  'academy-logo-black.svg': horizontal({ mono: ink }),
  'academy-logo-white.svg': horizontal({ mono: white }),
  'academy-mark.svg': markOnly(LIGHT),
  'academy-mark-violet.svg': markOnly(DARK),
  'academy-mark-black.svg': markOnly({ mono: ink }),
  'academy-mark-white.svg': markOnly({ mono: white }),
};

// PNG renders: [file, source, width in px, background]
const PNGS = [
  ['academy-logo.png', 'academy-logo.svg', 2400],
  ['academy-logo-dark.png', 'academy-logo-dark.svg', 2400],
  ['academy-logo-stacked.png', 'academy-logo-stacked.svg', 1600],
  ['academy-logo-stacked-dark.png', 'academy-logo-stacked-dark.svg', 1600],
  ['academy-logo-black.png', 'academy-logo-black.svg', 2400],
  ['academy-logo-white.png', 'academy-logo-white.svg', 2400],
  ['academy-mark-1024.png', 'academy-mark.svg', 1024],
  ['academy-mark-512.png', 'academy-mark.svg', 512],
  ['academy-mark-192.png', 'academy-mark.svg', 192],
  ['academy-mark-violet-1024.png', 'academy-mark-violet.svg', 1024],
  ['apple-touch-icon.png', 'academy-mark.svg', 180, '#0B0A12'],
  ['social-avatar-1080.png', 'academy-mark-violet.svg', 1080, '#7F3AED'],
];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = new URL('../public/brand/', import.meta.url);
  await mkdir(new URL('png/', out), { recursive: true });
  for (const [name, body] of Object.entries(FILES)) await writeFile(new URL(name, out), body);
  await writeFile(new URL('../app/icon.svg', import.meta.url), FILES['academy-mark.svg']);
  console.log(`${Object.keys(FILES).length} SVG files`);

  let puppeteer;
  try { ({ default: puppeteer } = await import('puppeteer-core')); } catch {
    console.log('PNG files skipped: run "npm install --no-save puppeteer-core" first to render them.');
    process.exit(0);
  }
  const executablePath = [process.env.BROWSER_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].filter(Boolean).find((p) => existsSync(p));
  const browser = await puppeteer.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage();
    for (const [name, src, px, bg] of PNGS) {
      const [, vw, vh] = FILES[src].match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
      const h = Math.round((px * vh) / vw);
      await page.setViewport({ width: px, height: h });
      const fill = bg ? `background:${bg};` : 'background:transparent;';
      // a square full-bleed background (no rounded tile corners showing) for app and social icons
      const inner = bg ? FILES[src].replace(/<path fill="[^"]+" d="M[^"]+A[^"]+"\/>/, '') : FILES[src];
      await page.setContent(`<html><body style="margin:0;${fill}"><img style="display:block;width:${px}px;height:${h}px" src="data:image/svg+xml;base64,${Buffer.from(inner).toString('base64')}"></body></html>`);
      await page.screenshot({ path: fileURLToPath(new URL(`png/${name}`, out)), omitBackground: !bg });
    }
    await copyFile(new URL('png/apple-touch-icon.png', out), new URL('../app/apple-icon.png', import.meta.url));
    console.log(`${PNGS.length} PNG files`);
  } finally {
    await browser.close();
  }
}
