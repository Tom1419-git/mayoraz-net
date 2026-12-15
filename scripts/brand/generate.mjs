// Génère la favicon, les icônes d'application et l'image d'aperçu de partage
// à partir de scripts/brand/icon.svg et scripts/brand/og.html.
//
//   node scripts/brand/generate.mjs
//
// À relancer seulement quand l'identité visuelle change : les fichiers produits
// sont commités dans public/. L'image de partage est rendue par Chrome (ou Edge)
// en mode headless ; CHROME_PATH permet d'indiquer un autre navigateur.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const pub = (p) => path.join(root, 'public', p);

const INK = '#0E0E0E';
const CREAM = '#F4F3EF';
const ORANGE = '#E8461A';

// Le glyphe « M. » seul, dans un repère 128 × 128 (mêmes tracés que icon.svg).
const glyph = `<path fill="${CREAM}" d="M18 94V36h20l16 26 16-26h20v58H72V64L59 85H49L36 64v30z"/><circle cx="106" cy="86" r="8.5" fill="${ORANGE}"/>`;

// Icône à fond plein (iOS et Android arrondissent eux-mêmes) : le glyphe est
// réduit autour du centre pour rester dans la zone sûre des icônes « maskable ».
const fullBleed = (scale) => {
  const t = 64 - 64 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="${INK}"/><g transform="translate(${t} ${t + 2 * scale}) scale(${scale})">${glyph}</g></svg>`;
};

const iconSvg = fs.readFileSync(path.join(here, 'icon.svg'));
const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * (size / 128) * 2 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// ICO : conteneur minimal qui embarque des PNG (lu par tous les navigateurs actuels).
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

async function icons() {
  fs.copyFileSync(path.join(here, 'icon.svg'), pub('favicon.svg'));
  const outputs = [
    ['icon-192.png', iconSvg, 192],
    ['icon-512.png', iconSvg, 512],
    ['icon-maskable-192.png', fullBleed(0.72), 192],
    ['icon-maskable-512.png', fullBleed(0.72), 512],
    ['apple-touch-icon.png', fullBleed(0.82), 180],
  ];
  for (const [name, svg, size] of outputs) {
    fs.writeFileSync(pub(name), await png(svg, size));
    console.log(`  ${name} (${size}px)`);
  }
  const sizes = [16, 32, 48];
  fs.writeFileSync(pub('favicon.ico'), ico(await Promise.all(sizes.map(async (size) => ({ size, data: await png(iconSvg, size) })))));
  console.log(`  favicon.ico (${sizes.join(', ')}px)`);
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

async function shareImage() {
  const browser = findBrowser();
  if (!browser) throw new Error('Chrome ou Edge introuvable : définir CHROME_PATH');
  const shot = path.join(os.tmpdir(), `og-${Date.now()}.png`);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'og-profile-'));
  const res = spawnSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--user-data-dir=${profile}`, '--window-size=1200,630', '--virtual-time-budget=3000',
    `--screenshot=${shot}`, pathToFileURL(path.join(here, 'og.html')).href,
  ], { stdio: 'pipe', timeout: 60000 });
  fs.rmSync(profile, { recursive: true, force: true });
  if (!fs.existsSync(shot)) throw new Error(`capture échouée : ${res.stderr?.toString().slice(0, 400)}`);
  const out = pub('media/img/og-suisse.jpg');
  await sharp(shot).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  fs.rmSync(shot, { force: true });
  console.log('  media/img/og-suisse.jpg (1200 × 630)');
}

console.log('Icônes :');
await icons();
console.log('Image de partage :');
await shareImage();
