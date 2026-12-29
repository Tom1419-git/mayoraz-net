// Petits outils d'affichage du quiz : textes traduits et création d'éléments.
export const langue = () => document.documentElement.lang;

/** Pas de signe seul en début de ligne. */
export const fin = (s) => s.replace(/Wi-Fi/g, 'Wi\u2011Fi').replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Texte traduit (window.t, voir lang.js), avec ses valeurs. */
export const t = (cle, v = {}) => fin((window.t?.(cle) ?? cle).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ''));

export function el(nom, attrs = {}, ...enfants) {
    const e = document.createElement(nom);
    for (const [k, v] of Object.entries(attrs)) {
        if (v === false || v === null || v === undefined) continue;
        if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else if (k === 'html') e.innerHTML = v; // seulement nos dessins, jamais une saisie
        else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...enfants.flat(3).filter((x) => x !== null && x !== undefined && x !== false));
    return e;
}

/** Texte où `...` est affiché comme du code. */
export const riche = (s) => s.split('`').map((x, i) => (i % 2 ? el('code', {}, x) : fin(x)));
export const sansCode = (s) => s.replaceAll('`', '');

/** Unités françaises dans les réponses calculées. */
const unite = (s) => (langue() === 'fr' ? s.replace(/\bTB\b/g, 'To').replace(/\bGB\b/g, 'Go').replace(/\bMB\b/g, 'Mo') : s);
export const libelle = (p, c) => (c.vf === undefined ? (p.gen ? unite(c.txt) : c.txt) : c.vf ? t('Vrai') : t('Faux'));
