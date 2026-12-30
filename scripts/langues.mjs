// Pages en anglais, allemand et italien, fabriquées après `astro build`.
//
// Les pages sont écrites une seule fois, en français (src/pages). Chaque texte traduisible porte
// un attribut data-i18n (ou -html, -aria, -placeholder) dont la valeur est le texte français, qui
// sert de clé dans src/data/langues/{en,de,it}.json. Ici, chaque page construite est copiée à
// l'adresse de sa langue (src/data/adresses.mjs), textes, titre, liens et données structurées traduits.
// Un texte absent du dictionnaire reste en français : c'est voulu pour les noms propres.

import fs from 'node:fs';
import path from 'node:path';
import { FRANCAIS_SEUL, LANGUES, PAGES, SITE } from '../src/data/adresses.mjs';

const DIST = 'dist';
const fichier = (adresse) => path.join(DIST, adresse, 'index.html');
const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;|&#34;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#38;|&amp;/g, '&');
const texte = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const BALISE = /<([a-z][a-z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>/gi;
const VIDES = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'source']);
const lireAttr = (attrs, nom) => {
    const m = attrs.match(new RegExp(`\\s${nom}="([^"]*)"`));
    return m ? decode(m[1]) : null;
};
const ecrireAttr = (balise, nom, valeur) => {
    const re = new RegExp(`(\\s${nom}=)"[^"]*"`);
    const neuf = `$1"${attr(valeur).replace(/\$/g, '$$$$')}"`;
    return re.test(balise) ? balise.replace(re, neuf) : balise.replace(/\s*\/?>$/, ` ${nom}="${attr(valeur)}">`);
};

/** Position de la balise fermante qui correspond à une balise ouverte juste avant `debut`. */
function fermeture(html, nom, debut) {
    const re = new RegExp(`<(/?)${nom}(?=[\\s>/])[^>]*>`, 'gi');
    re.lastIndex = debut;
    let niveau = 1;
    for (let m; (m = re.exec(html));) {
        niveau += m[1] ? -1 : 1;
        if (niveau === 0) return m.index;
    }
    throw new Error(`balise <${nom}> jamais fermée`);
}

function traduireBalises(html, dico) {
    let sortie = '';
    let pos = 0;
    const re = new RegExp(BALISE.source, 'gi');
    for (let m; (m = re.exec(html));) {
        if (/^(script|style)$/i.test(m[1])) { // le contenu d'un script n'est pas du HTML
            re.lastIndex = html.indexOf(`</${m[1]}`, re.lastIndex);
            continue;
        }
        if (!m[2].includes('data-i18n')) continue;
        let balise = m[0];
        const nom = m[1].toLowerCase();
        const aria = dico[lireAttr(m[2], 'data-i18n-aria')];
        if (aria) balise = ecrireAttr(balise, 'aria-label', aria);
        const indice = dico[lireAttr(m[2], 'data-i18n-placeholder')];
        if (indice) balise = ecrireAttr(balise, 'placeholder', indice);

        const simple = dico[lireAttr(m[2], 'data-i18n')];
        const riche = dico[lireAttr(m[2], 'data-i18n-html')];
        if (simple && nom === 'img') balise = ecrireAttr(balise, 'alt', simple);
        else if (simple && (nom === 'input' || nom === 'textarea')) balise = ecrireAttr(balise, 'placeholder', simple);
        else if ((simple || riche) && !VIDES.has(nom)) {
            const fin = fermeture(html, nom, re.lastIndex);
            sortie += html.slice(pos, m.index) + balise + (riche ?? texte(simple));
            pos = re.lastIndex = fin;
            continue;
        }
        sortie += html.slice(pos, m.index) + balise;
        pos = re.lastIndex;
    }
    return sortie + html.slice(pos);
}

/** Attributs de traduction retirés du HTML livré, sauf sur les éléments que les scripts relisent (ils ont un id). */
const alleger = (html) => html.replace(BALISE, (balise, nom, attrs) =>
    !attrs.includes('data-i18n') || /\sid="/.test(attrs) ? balise : balise.replace(/\sdata-i18n(?:-html|-aria|-placeholder)?="[^"]*"/g, ''));

const parAdresse = new Map(PAGES.map((page) => [page.fr, page]));
function lien(href, langue) {
    const m = href.match(/^(https:\/\/mayoraz-net\.ch)?(\/[^?#]*)?([?#].*)?$/);
    if (!m || (!m[1] && !m[2])) return href;
    if (m[2]?.startsWith('/demos/')) return `${m[1] ?? ''}${m[2]}?lang=${langue}`; // même page, langue choisie par l'adresse
    const page = parAdresse.get(m[2] ?? '/');
    return page ? (m[1] ?? '') + page[langue] + (m[3] ?? '') : href;
}

// Les données structurées reprennent les textes des guides sans leurs balises.
const cacheNu = new Map();
function sansBalises(dico) {
    if (!cacheNu.has(dico)) {
        const nu = (x) => x.replace(/<[^>]*>/g, '');
        cacheNu.set(dico, Object.fromEntries(Object.entries(dico).filter(([k]) => k.includes('<')).map(([k, v]) => [nu(k), nu(v)])));
    }
    return cacheNu.get(dico);
}

function traduireJson(v, dico, langue, cle) {
    if (Array.isArray(v)) return v.map((x) => traduireJson(x, dico, langue, cle));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, traduireJson(x, dico, langue, k)]));
    if (typeof v !== 'string') return v;
    if (cle === 'inLanguage' && v === 'fr') return langue;
    // @id désigne la même personne, le même site ou le même service dans toutes les langues.
    if (cle === 'url' || cle === 'item') return lien(v, langue);
    return dico[v] ?? sansBalises(dico)[v] ?? v;
}

/** Commentaires et messages des exemples de code : les commandes, elles, ne changent pas. */
const CODE = JSON.parse(fs.readFileSync('src/data/langues/code.json', 'utf8'));
const traduireCode = (html, langue) => html.replace(/<pre[\s\S]*?<\/pre>/g, (bloc) => {
    for (const [fr, t] of Object.entries(CODE)) {
        for (const forme of new Set([fr, texte(fr), texte(fr).replace(/'/g, '&#39;')])) bloc = bloc.replaceAll(forme, () => texte(t[langue]));
    }
    return bloc;
});

/** Textes dont les scripts de la page ont besoin (window.t), et eux seuls. */
const cacheScripts = new Map();
function textesDesScripts(html, dico) {
    const sources = [...html.matchAll(/<script(?![^>]*json)([^>]*)>([\s\S]*?)<\/script>/g)].map(([, attrs, corps]) => {
        const src = attrs.match(/src="(\/[^"?]+)/)?.[1];
        if (!src) return corps;
        if (!cacheScripts.has(src)) cacheScripts.set(src, fs.readFileSync(path.join(DIST, src), 'utf8'));
        return cacheScripts.get(src);
    }).join('\n').replace(/\\(['"])/g, '$1');
    const relus = new Set([...html.matchAll(BALISE)].filter((m) => /\sid="/.test(m[2])).map((m) => lireAttr(m[2], 'data-i18n')));
    return Object.fromEntries(Object.entries(dico).filter(([k, v]) => v !== k && (relus.has(k) || sources.includes(k))));
}

function versLangue(html, page, langue, dico) {
    const textes = JSON.stringify(textesDesScripts(html, dico)).replace(/</g, '\\u003c');
    if (!page?.aPart) {
        html = traduireCode(traduireBalises(html, dico), langue);
        html = html.replace(/<title>([^<]*)<\/title>/, (t, x) => `<title>${texte(dico[decode(x)] ?? decode(x))}</title>`);
        html = html.replace(/<meta (?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description|twitter:image:alt)"[^>]*>/g, (t) => {
            const v = dico[lireAttr(t, 'content')];
            return v ? ecrireAttr(t, 'content', v) : t;
        });
        html = html.replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (t, a, json, b) =>
            a + JSON.stringify(traduireJson(JSON.parse(json), dico, langue)).replace(/</g, '\\u003c') + b);
        html = html.replace(/ title="([^"]*)"/g, (t, x) => ` title="${attr(dico[decode(x)] ?? decode(x))}"`);
        if (page) {
            html = html.replace(/<(?:link rel="canonical"|meta (?:property="og:url"|name="twitter:url"))[^>]*>/g, (t) => t.replace(`${SITE}${page.fr}"`, `${SITE}${page[langue]}"`));
        }
        const locales = { fr: 'fr_CH', en: 'en_GB', de: 'de_CH', it: 'it_CH' };
        html = html.replace(/(<meta property="og:locale" content=")[^"]*/, `$1${locales[langue]}`)
            .replace('<html lang="fr"', `<html lang="${langue}"`)
            .replace(/(<option value="FR"[^>]*?) selected/, '$1')
            .replace(`<option value="${langue.toUpperCase()}"`, `<option value="${langue.toUpperCase()}" selected`);
    }
    // Liens vers une page qui n'existe qu'en français : retirés des autres langues.
    html = html.replace(/<a\b[^>]*\sdata-fr-seul[^>]*>[\s\S]*?<\/a>/g, '');
    // Captures d'une interface traduite : la version anglaise remplace la française.
    html = html.replace(/(\/media\/img\/projets\/[a-z-]+)-fr\.(webp|jpg)/g, '$1-en.$2');
    // Liens internes vers la même langue. Les <link hreflang> et le menu de langue gardent les leurs.
    html = html.replace(/(<a\b[^>]*?\shref=")([^"]*)"/g, (t, avant, href) => `${avant}${lien(href, langue)}"`);
    html = html.replace(/data-merci="([^"]*)"/, (t, href) => `data-merci="${lien(href, langue)}"`);
    // Année d'apprentissage : même écriture que le script de la page « À propos ».
    const annee = { en: '3rd', de: '3.', it: '3°' };
    html = html.replace('<strong id="dynamic-year">3e<', `<strong id="dynamic-year">${annee[langue]}<`);
    return html.replace('</body>', `<script type="application/json" id="textes">${textes}</script></body>`);
}

export function fabriquerLangues() {
    let nombre = 0;
    const index = JSON.parse(fs.readFileSync(path.join(DIST, 'search-index.json'), 'utf8'));
    for (const langue of LANGUES.filter((l) => l !== 'fr')) {
        const dico = JSON.parse(fs.readFileSync(`src/data/langues/${langue}.json`, 'utf8'));
        const ecrire = (source, cible, page) => {
            const html = versLangue(fs.readFileSync(source, 'utf8'), page, langue, dico);
            fs.mkdirSync(path.dirname(cible), { recursive: true });
            fs.writeFileSync(cible, alleger(html));
            nombre++;
        };
        for (const page of PAGES) ecrire(fichier(page.aPart ? page[langue] : page.fr), fichier(page[langue]), page);
        // Cloudflare sert la page 404 la plus proche : /de/404.html sous /de/.
        ecrire(path.join(DIST, '404.html'), path.join(DIST, langue, '404.html'), null);
        fs.writeFileSync(path.join(DIST, `search-index-${langue}.json`), JSON.stringify({
            pages: index.pages.filter((p) => !FRANCAIS_SEUL.includes(p.url)).map((p) => ({ ...p, url: lien(p.url, langue), title: dico[p.title] ?? p.title })),
        }));
    }
    for (const source of [...PAGES.map((p) => fichier(p.fr)), path.join(DIST, '404.html')]) {
        fs.writeFileSync(source, alleger(fs.readFileSync(source, 'utf8')));
    }
    console.log(`[langues] ${nombre} pages en anglais, allemand et italien`);
}
