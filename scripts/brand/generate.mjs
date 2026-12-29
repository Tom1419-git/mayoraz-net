// Génère la favicon, les icônes d'application, l'image d'aperçu de partage (og.html)
// et les maquettes des sites réalisés (maquette.html), à partir de scripts/brand/.
//
//   node scripts/brand/generate.mjs            tout
//   node scripts/brand/generate.mjs images     sans les icônes
//
// À relancer seulement quand l'identité visuelle change : les fichiers produits
// sont commités dans public/. Les images sont rendues par Chrome (ou Edge)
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

/** Capture une page de ce dossier avec Chrome et l'écrit en JPEG dans public/. */
async function rendre(page, sortie, largeur, hauteur) {
  const browser = findBrowser();
  if (!browser) throw new Error('Chrome ou Edge introuvable : définir CHROME_PATH');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'og-profile-'));
  const shot = path.join(profile, 'capture.png');
  const res = spawnSync(browser, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--allow-file-access-from-files',
    `--user-data-dir=${profile}`, `--window-size=${largeur},${hauteur}`, '--virtual-time-budget=3000',
    `--screenshot=${shot}`, new URL(page, pathToFileURL(here + path.sep)).href,
  ], { stdio: 'pipe', timeout: 60000 });
  if (!fs.existsSync(shot)) throw new Error(`capture échouée : ${res.stderr?.toString().slice(0, 400)}`);
  await sharp(shot).resize(largeur, hauteur).jpeg({ quality: 86, mozjpeg: true }).toFile(pub(sortie));
  fs.rmSync(profile, { recursive: true, force: true });
  console.log(`  ${sortie} (${largeur} × ${hauteur})`);
}

if (process.argv[2] !== 'images') {
  console.log('Icônes :');
  await icons();
}
console.log('Images :');
await rendre('og.html', 'media/img/og-suisse.jpg', 1200, 630);
await rendre('maquette.html?ecran=garage-darbellay-accueil&mobile=garage-darbellay-telephone', 'media/img/projets/site-garage-darbellay-martigny.jpg', 1200, 630);
await rendre('maquette.html?ecran=bionimaux-accueil&mobile=bionimaux-telephone', 'media/img/projets/site-bionimaux-lausanne.jpg', 1200, 630);
// Image proposée à Google pour l'accueil : carrée, car la vignette des résultats l'est presque.
await rendre('maquette.html?ecran=garage-darbellay-accueil&mobile=bionimaux-telephone&carre', 'media/img/projets/sites-web-thomas-mayoraz.jpg', 1200, 1200);
// Logiciels open source : capture et logo, en français et en anglais quand l'interface existe dans les deux.
await rendre('logiciel.html?nom=zikasso&capture=zikasso-accueil-fr', 'media/img/projets/zikasso-fr.jpg', 1200, 630);
await rendre('logiciel.html?nom=zikasso&capture=zikasso-accueil-en', 'media/img/projets/zikasso-en.jpg', 1200, 630);
await rendre('logiciel.html?nom=tikube&capture=tikube-tableau', 'media/img/projets/tikube.jpg', 1200, 630);
await rendre('logiciel.html?nom=infracarnet&capture=infracarnet-accueil-fr', 'media/img/projets/infracarnet-fr.jpg', 1200, 630);
await rendre('logiciel.html?nom=infracarnet&capture=infracarnet-accueil-en', 'media/img/projets/infracarnet-en.jpg', 1200, 630);
