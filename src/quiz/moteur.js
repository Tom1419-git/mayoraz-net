// Moteur du Quiz Tech : tirage, difficulté, correction, points. Aucun accès à la page :
// scripts/verifier-quiz.mjs l'exécute aussi, pour simuler des parties.
//
// RÈGLE DES POINTS (total sur 1000)
//   850  justesse  une question facile pèse 2, une moyenne 3, une difficile 4
//   100  vitesse   prime entière dans le temps de confort, puis elle baisse jusqu'à zéro à trois fois ce temps
//    50  série     chaque bonne réponse qui suit une autre bonne réponse
// Tout est divisé par ce que gagne une partie sans faute dans le même mode : 1000 est donc toujours
// atteignable, et deux parties du même mode se comparent. Une réponse en partie juste rapporte sa part.
// Avec un indice, la question rapporte la moitié. Sans chrono, les 100 points de vitesse passent à la justesse.
//
// DIFFICULTÉ : on commence en facile. Deux bonnes réponses de suite sans indice : un niveau de plus.
// Une erreur : un niveau de moins. Réponse à moitié juste ou avec indice : le niveau ne bouge pas.
//
// DÉFI DU JOUR : la date (heure de Suisse) fixe le tirage. Dix questions, mêmes niveaux pour tous, sans adaptation.
// Pas de question répétée dans un même bloc de sept jours.

import { GENERATEURS } from './generateurs.js';

export const THEMES = ['materiel', 'reseau', 'securite', 'web', 'code', 'linux', 'ia', 'culture'];
export const MODES = { rapide: { n: 10 }, complet: { n: 20 }, defi: { n: 10, niveaux: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3] } };
export const POIDS = [0, 2, 3, 4];
export const PARTS = { justesse: 850, vitesse: 100, serie: 50 };
export const RANGS = [0, 150, 300, 450, 600, 750, 900];
export const VUES_MAX = 170;

/** Tirage au hasard ; avec une graine (texte), la suite est toujours la même. */
export function hasard(graine) {
    let a = 2166136261;
    for (const c of graine ?? '') a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    const suivant = graine === undefined ? Math.random : () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const h = {
        reel: suivant,
        entier: (min, max) => min + Math.floor(suivant() * (max - min + 1)),
        parmi: (l) => l[Math.floor(suivant() * l.length)],
        melanger: (l) => {
            const r = [...l];
            for (let i = r.length - 1; i > 0; i--) {
                const j = Math.floor(suivant() * (i + 1));
                [r[i], r[j]] = [r[j], r[i]];
            }
            return r;
        },
    };
    return h;
}

export const jourSuisse = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);

/** Huit thèmes, puis on recommence : aucun thème oublié ni deux fois de suite. */
function suiteThemes(h, n) {
    const suite = [];
    while (suite.length < n) {
        const tour = h.melanger(THEMES);
        if (tour[0] === suite.at(-1)) tour.push(tour.shift());
        suite.push(...tour);
    }
    return suite.slice(0, n);
}

/** Une question du bon thème et du bon niveau, pas vue récemment, de forme peu jouée dans la partie. */
function tirer(h, banque, theme, niveau, deja, vues) {
    const libres = banque.filter((q) => q.n === niveau && !deja.some((d) => d.id === q.id || (q.g && d.g === q.g)));
    const duTheme = libres.filter((q) => q.t === theme);
    const pool = duTheme.length ? duTheme : libres; // jamais le cas avec la banque complète
    const age = (q) => (q.gen ? -1 : vues.lastIndexOf(q.id));
    let ok = pool.filter((q) => age(q) < 0);
    // Tout a été vu : on reprend le tiers vu il y a le plus longtemps.
    if (!ok.some((q) => !q.gen) && pool.length) ok = [...pool].sort((a, b) => age(a) - age(b)).slice(0, Math.ceil(pool.length / 3));
    const jouees = (q) => deja.filter((d) => forme(d) === forme(q)).length;
    const poids = ok.map((q) => 1 / (1 + 2 * jouees(q)) ** 2);
    let x = h.reel() * poids.reduce((a, b) => a + b, 0);
    return ok[poids.findIndex((p) => (x -= p) < 0)] ?? ok[0];
}
const forme = (q) => (q.gen ? 'gen' : q.f);

const remplir = (texte, v) => texte.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? `{${k}}`);

/** Prépare une question pour l'affichage : valeurs tirées, réponses mélangées. */
export function preparer(q, h) {
    let base = q;
    if (q.gen) {
        const { v, ...g } = GENERATEURS[q.gen](h);
        base = { ...q, ...g, q: remplir(q.q, v), e: remplir(q.e, v), f: g.r ? 'saisie' : 'choix' };
    }
    const p = { id: q.id, t: q.t, n: q.n, g: q.g, gen: q.gen, f: base.f, q: base.q, e: base.e, code: base.code, img: base.img, alt: base.alt, pastille: base.pastille };
    switch (base.f) {
        case 'vf': p.genre = 'un'; p.choix = [{ vf: true, ok: base.v }, { vf: false, ok: !base.v }]; break;
        case 'bug': p.genre = 'un'; p.lignes = true; p.choix = base.code.map((txt, i) => ({ txt, ok: i === base.b })); delete p.code; break;
        case 'multi': p.genre = 'plusieurs'; p.choix = h.melanger([...base.b.map((txt) => ({ txt, ok: true })), ...base.m.map((txt) => ({ txt, ok: false }))]); break;
        case 'ordre': {
            p.genre = 'ordre';
            p.items = base.o;
            const place = base.o.map((_, i) => i);
            do p.depart = h.melanger(place); while (justesseOrdre(p.depart) > 0.5);
            break;
        }
        case 'paires':
            p.genre = 'paires';
            p.gauche = h.melanger(base.p.map(([txt], i) => ({ txt, i })));
            p.droite = h.melanger(base.p.map(([, txt], i) => ({ txt, i })));
            break;
        case 'saisie': p.genre = 'saisie'; p.r = base.r; break;
        default: p.genre = 'un'; p.choix = h.melanger([{ txt: base.b, ok: true }, ...base.m.map((txt) => ({ txt, ok: false }))]);
    }
    p.confort = confort(p);
    return p;
}

/** Temps de confort en secondes : lire tranquillement, réfléchir, répondre au clavier ou au doigt. */
function confort(p) {
    const lus = [p.q, ...(p.code ?? []), ...(p.choix ?? []).map((c) => c.txt ?? ''), ...(p.items ?? []), ...(p.gauche ?? []).concat(p.droite ?? []).map((c) => c.txt)].join(' ').length;
    const geste = { un: 0, plusieurs: 5, saisie: 8, ordre: 12, paires: 12 }[p.genre];
    return Math.round(8 + lus / 14 + geste + (p.lignes ? 8 : 0) + (p.gen ? 8 : 0) + 3 * p.n);
}

/** Part des éléments dans le bon ordre deux à deux ; un ordre au hasard vaut environ zéro. */
function justesseOrdre(rep) {
    let bons = 0;
    let total = 0;
    for (let i = 0; i < rep.length; i++) for (let j = i + 1; j < rep.length; j++) { total++; if (rep[i] < rep[j]) bons++; }
    return Math.max(0, (2 * bons) / total - 1);
}

const net = (s) => String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');

/** Justesse d'une réponse, de 0 à 1. */
export function corriger(p, rep) {
    if (rep === null || rep === undefined) return 0;
    switch (p.genre) {
        case 'un': return p.choix[rep]?.ok ? 1 : 0;
        case 'plusieurs': {
            const part = (ok) => { const l = p.choix.map((c, i) => [c, i]).filter(([c]) => c.ok === ok); return l.filter(([, i]) => rep.includes(i)).length / l.length; };
            return Math.max(0, part(true) - part(false));
        }
        case 'ordre': return justesseOrdre(rep);
        case 'paires': return p.gauche.filter((g, i) => p.droite[rep[i]]?.i === g.i).length / p.gauche.length;
        case 'saisie': return p.r.some((r) => net(r) === net(rep)) ? 1 : 0;
    }
    return 0;
}

/** Indice calculé d'après la question ; null quand il donnerait la réponse (vrai ou faux). */
export function indice(p, h = hasard()) {
    const faux = (p.choix ?? []).map((c, i) => (c.ok ? -1 : i)).filter((i) => i >= 0);
    switch (p.genre) {
        case 'un': return p.choix.length < 3 ? null : { genre: 'retirer', i: h.melanger(faux).slice(0, faux.length - 1) };
        case 'plusieurs': return { genre: 'nombre', n: p.choix.length - faux.length, i: h.melanger(faux).slice(0, 1) };
        case 'ordre': return { genre: 'premier', txt: p.items[0] };
        case 'paires': return { genre: 'paire', a: p.gauche[0].txt, b: p.droite.find((d) => d.i === p.gauche[0].i).txt };
        case 'saisie': {
            const n = Number(p.r[0]);
            if (!Number.isNaN(n)) return { genre: 'entre', a: Math.floor(n * 0.7), b: Math.ceil(n * 1.3) + 1 };
            return { genre: 'debut', txt: p.r[0][0], n: p.r[0].length };
        }
    }
    return null;
}

/** Niveaux d'une partie sans faute : ils donnent le maximum possible du mode. */
export function parcoursParfait(mode) {
    if (MODES[mode].niveaux) return MODES[mode].niveaux;
    return Array.from({ length: MODES[mode].n }, (_, i) => Math.min(3, 1 + Math.floor(i / 2)));
}

export const primeVitesse = (temps, confortable) => Math.max(0, Math.min(1, (3 * confortable - temps) / (2 * confortable)));

export function creerPartie({ mode, banque, vues = [], jour, chrono = true, graine }) {
    const { n, niveaux } = MODES[mode];
    const h = hasard(niveaux ? `quiz-tech ${jour}` : graine);
    if (niveaux) vues = vuesDuBloc(banque, jour);
    const themes = suiteThemes(h, n);
    const totalPoids = parcoursParfait(mode).reduce((a, x) => a + POIDS[x], 0);
    const partJustesse = PARTS.justesse + (chrono ? 0 : PARTS.vitesse);
    const partie = { mode, n, jour, chrono, resultats: [], points: { justesse: 0, vitesse: 0, serie: 0 }, niveau: niveaux ? niveaux[0] : 1, serie: 0, meilleureSerie: 0, question: null };
    let montee = 0;
    const tirees = [];

    partie.total = () => Math.round(partie.points.justesse + partie.points.vitesse + partie.points.serie);
    partie.finie = () => partie.resultats.length >= n;
    partie.suivante = () => {
        const i = partie.resultats.length;
        if (niveaux) partie.niveau = niveaux[i];
        const q = tirer(h, banque, themes[i], partie.niveau, tirees, vues);
        tirees.push(q);
        partie.question = preparer(q, h);
        return partie.question;
    };
    partie.repondre = (rep, { temps = 0, aide = false } = {}) => {
        const p = partie.question;
        const juste = corriger(p, rep);
        const avant = partie.total();
        const part = juste * (aide ? 0.5 : 1);
        const poids = POIDS[p.n] / totalPoids;
        partie.points.justesse += partJustesse * poids * part;
        if (chrono) partie.points.vitesse += PARTS.vitesse * poids * part * primeVitesse(temps, p.confort);
        if (juste === 1) {
            if (partie.serie > 0) partie.points.serie += PARTS.serie / (n - 1);
            partie.serie++;
            partie.meilleureSerie = Math.max(partie.meilleureSerie, partie.serie);
        } else partie.serie = 0;
        if (!niveaux) {
            if (juste < 0.5) { partie.niveau = Math.max(1, partie.niveau - 1); montee = 0; }
            else if (juste < 1) montee = 0;
            else if (!aide && ++montee === 2) { partie.niveau = Math.min(3, partie.niveau + 1); montee = 0; }
        }
        const r = { p, rep, juste, aide, temps, gain: partie.total() - avant };
        partie.resultats.push(r);
        return r;
    };
    return partie;
}

/** Questions déjà sorties dans le défi depuis le début du bloc de sept jours. */
function vuesDuBloc(banque, jour) {
    const numero = Math.round(Date.parse(`${jour}T00:00:00Z`) / 864e5);
    const vues = [];
    for (let j = numero - (numero % 7); j < numero; j++) {
        const d = new Date(j * 864e5).toISOString().slice(0, 10);
        const h = hasard(`quiz-tech ${d}`);
        const themes = suiteThemes(h, MODES.defi.n);
        const tirees = [];
        MODES.defi.niveaux.forEach((niv, i) => { const q = tirer(h, banque, themes[i], niv, tirees, vues); tirees.push(q); preparer(q, h); });
        vues.push(...tirees.map((q) => q.id));
    }
    return vues;
}

export const rangDe = (score) => RANGS.findLastIndex((s) => score >= s);

/** Niveau par thème : points de justesse obtenus sur le maximum d'une question difficile. */
export function parTheme(resultats) {
    const t = {};
    for (const r of resultats) {
        const x = (t[r.p.t] ??= { obtenu: 0, max: 0, n: 0, justes: 0 });
        x.obtenu += POIDS[r.p.n] * r.juste * (r.aide ? 0.5 : 1);
        x.max += POIDS[3];
        x.n++;
        if (r.juste === 1) x.justes++;
    }
    return t;
}
/** 0 à revoir, 1 bases, 2 solide, 3 expert. Une facile réussie vaut « bases », une moyenne « solide », une difficile « expert ». */
export const niveauTheme = (part) => (part >= 0.85 ? 3 : part >= 0.65 ? 2 : part >= 0.4 ? 1 : 0);
