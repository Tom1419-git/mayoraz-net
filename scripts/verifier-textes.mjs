// Contrôle de dist/ dans un vrai navigateur, à lancer après `npm run build` : npm run verifier
//
// Toutes les pages, dans les quatre langues, du petit téléphone au grand écran. Défauts cherchés :
//   mot seul        un petit bout de texte seul sur la dernière ligne
//   signe au début  une ligne qui commence par « ? », « : », « , »...
//   mot coupé       un mot coupé en deux
//   hors écran      un texte ou une page plus large que l'écran
//   introuvable     un fichier ou une page du site qui n'existe pas
// Un seul défaut arrête la CI, donc la mise en ligne.
//
//   node scripts/verifier-textes.mjs [largeurs, ex. 320,390]

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import { FRANCAIS_SEUL, LANGUES, PAGES } from '../src/data/adresses.mjs';

const DIST = 'dist';
const LARGEURS = (process.argv[2] ?? '320,360,390,430,768,1024,1440').split(',').map(Number);
const ONGLETS = 6;
// Défauts acceptés : adresse trop longue pour un petit téléphone, dans les tutoriels.
const ACCEPTES = [{ genre: 'mot coupé', texte: '/login?disableAutoLogin=true' }];

// Écrit par la CI juste avant la mise en ligne (scripts/write-build-info.mjs), donc absent ici.
const PLUS_TARD = new Set(['/build.json']);

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const fichierDe = (adresse) => {
    const f = path.join(DIST, decodeURIComponent(adresse.split(/[?#]/)[0]));
    return adresse.split(/[?#]/)[0].endsWith('/') ? path.join(f, 'index.html') : f;
};
const existe = (adresse) => fs.statSync(fichierDe(adresse), { throwIfNoEntry: false })?.isFile() ?? false;
const serveur = http.createServer((req, res) => {
    if (!existe(req.url)) return res.writeHead(404).end();
    const f = fichierDe(req.url);
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }).end(fs.readFileSync(f));
});

/** Exécuté dans la page : relève la position de chaque mot et en déduit les lignes. */
function mesurer() {
    const defauts = [];
    const nom = (e) => `${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]}`;
    const enLigne = (e) => getComputedStyle(e).display.startsWith('inline') && !/flex|grid/.test(getComputedStyle(e.parentElement).display);
    const blocs = new Map();
    const textes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (textes.nextNode()) {
        const n = textes.currentNode;
        let e = n.parentElement;
        if (!n.data.trim() || e.closest('script,style,pre,svg,select,textarea,noscript,.sr-only,[hidden],[aria-hidden=true]')) continue;
        if (!e.checkVisibility({ visibilityProperty: true })) continue;
        while (enLigne(e)) e = e.parentElement;
        if (!blocs.has(e)) blocs.set(e, []);
        blocs.get(e).push(n);
    }
    const defile = (e) => {
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true;
        return false;
    };
    for (const [e, noeuds] of blocs) {
        const lignes = [];
        for (const n of noeuds) {
            for (const m of n.data.matchAll(/[^ \n\t\r]+/g)) {
                const r = document.createRange();
                r.setStart(n, m.index);
                r.setEnd(n, m.index + m[0].length);
                const cadres = [...r.getClientRects()].filter((c) => c.width > 0);
                const coupe = cadres.length > 1 && Math.abs(cadres[0].top - cadres.at(-1).top) > 4;
                // Un mot composé (peut-être) ou un groupe lié par une espace insécable peut passer à la ligne.
                if (coupe && !/^[\p{L}\d'’(]+(-[\p{L}\d'’]+)+/u.test(m[0]) && !m[0].includes('\u00a0')) defauts.push(['mot coupé', nom(e), m[0]]);
                cadres.forEach((c, i) => {
                    const milieu = (c.top + c.bottom) / 2;
                    const l = lignes.at(-1);
                    const t = i ? '' : m[0];
                    if (l && Math.abs(milieu - l.milieu) < c.height * 0.6) { l.texte += ` ${t}`; l.droite = Math.max(l.droite, c.right); }
                    else lignes.push({ texte: t, milieu, gauche: c.left, droite: c.right });
                });
            }
        }
        if (!lignes.length) continue;
        const extrait = lignes.map((l) => l.texte.trim()).join(' | ').slice(-110);
        const large = Math.max(...lignes.map((l) => l.droite - l.gauche));
        const fin = lignes.at(-1);
        if (lignes.length > 1 && fin.droite - fin.gauche < Math.min(large * 0.22, 70)) defauts.push(['mot seul', nom(e), extrait]);
        if (lignes.slice(1).some((l) => /^[?!:;»,.·)]/.test(l.texte.trim()))) defauts.push(['signe au début', nom(e), extrait]);
        if (lignes.some((l) => l.droite > innerWidth + 1) && getComputedStyle(e).position !== 'absolute' && !defile(e)) defauts.push(['hors écran', nom(e), extrait]);
    }
    if (document.documentElement.scrollWidth > innerWidth) defauts.push(['hors écran', 'page', `${document.documentElement.scrollWidth} px de large`]);
    return defauts;
}

const debut = Date.now();
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${serveur.address().port}`;
const navigateur = await chromium.launch();
const adresses = [...PAGES.flatMap((p) => LANGUES.map((l) => p[l])), ...FRANCAIS_SEUL];
const total = adresses.length;
const redirections = new Set(fs.readFileSync(path.join(DIST, '_redirects'), 'utf8').split('\n').map((l) => l.split(' ')[0]));
const defauts = new Map();
let mesures = 0;
const noter = (genre, ou, texte, page) => {
    if (ACCEPTES.some((a) => a.genre === genre && texte.includes(a.texte))) return;
    if (genre === 'introuvable' && PLUS_TARD.has(texte)) return;
    const cle = `${genre} | ${ou} | ${texte}`;
    if (!defauts.has(cle)) defauts.set(cle, []);
    defauts.get(cle).push(page);
};

await Promise.all(Array.from({ length: ONGLETS }, async () => {
    const page = await navigateur.newPage({ reducedMotion: 'reduce' });
    let adresse;
    // Le contrôle ne dépend d'aucun service extérieur (statut des serveurs, Turnstile).
    await page.route((u) => u.origin !== base, (r) => r.abort());
    page.on('response', (r) => { if (r.status() === 404) noter('introuvable', 'fichier', new URL(r.url()).pathname, adresse); });
    while ((adresse = adresses.shift())) {
        await page.setViewportSize({ width: LARGEURS[0], height: 900 });
        await page.goto(base + adresse, { waitUntil: 'load' });
        await page.evaluate(() => {
            document.querySelectorAll('details').forEach((d) => { d.open = true; });
            return document.fonts.ready;
        });
        await page.waitForTimeout(700);
        const liens = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"], img[src^="/"]')].map((e) => e.getAttribute('href') ?? e.getAttribute('src')));
        for (const lien of new Set(liens)) if (!existe(lien) && !redirections.has(lien)) noter('introuvable', 'lien', lien, adresse);
        for (const width of LARGEURS) {
            await page.setViewportSize({ width, height: 900 });
            await page.waitForTimeout(150);
            mesures++;
            for (const [genre, ou, texte] of await page.evaluate(mesurer)) noter(genre, ou, texte, `${adresse} à ${width} px`);
        }
    }
}));
await navigateur.close();
serveur.close();

console.log(`[textes] ${total} pages, ${mesures} mesures en ${Math.round((Date.now() - debut) / 1000)} s`);
for (const [cle, pages] of defauts) console.error(`  ${cle}\n      ${pages.slice(0, 3).join(' ; ')}${pages.length > 3 ? ` et ${pages.length - 3} autres` : ''}`);
if (defauts.size) {
    console.error(`[textes] ${defauts.size} défaut(s) : mise en ligne arrêtée.`);
    process.exit(1);
}
console.log('[textes] aucun défaut');
