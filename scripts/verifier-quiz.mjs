// Contrôle de la banque du Quiz Tech et du moteur, lancé par `npm run build`. Une erreur arrête la construction.
//   node scripts/verifier-quiz.mjs             contrôles
//   node scripts/verifier-quiz.mjs --simuler   ajoute la simulation de parties (scores, rangs, défi du jour)

import { LANGUES_QUIZ, PAR_THEME, banqueDe } from '../src/data/quiz/banque.mjs';
import IMAGES from '../src/data/quiz/images.mjs';
import { GENERATEURS } from '../src/quiz/generateurs.js';
import { MODES, RANGS, THEMES, corriger, creerPartie, hasard, preparer, rangDe } from '../src/quiz/moteur.js';

const MINIMUM = 251; // la page annonce « Plus de 250 questions »
const erreurs = [];
const dire = (id, m) => erreurs.push(`${id} : ${m}`);
const banques = Object.fromEntries(LANGUES_QUIZ.map((l) => [l, banqueDe(l)]));
const total = banques.fr.length;

// 1. Forme de chaque question, telle qu'elle est écrite
const vus = new Set();
for (const [t, liste] of Object.entries(PAR_THEME)) for (const q of liste) {
    const texte = (x, ou) => {
        const l = Array.isArray(x) ? x : [x];
        if (Array.isArray(x) && x.length !== 4) dire(q.id, `${ou} : ${x.length} langues au lieu de 4`);
        for (const s of l) {
            if (typeof s !== 'string' || !s.trim()) dire(q.id, `${ou} : texte vide`);
            else if ((s.split('`').length - 1) % 2) dire(q.id, `${ou} : accent grave non fermé`);
        }
    };
    if (vus.has(q.id)) dire(q.id, 'identifiant en double');
    vus.add(q.id);
    if (![1, 2, 3].includes(q.n)) dire(q.id, 'niveau');
    for (const c of ['q', 'e']) { if (!Array.isArray(q[c])) dire(q.id, `${c} non traduit`); texte(q[c], c); }
    if (q.gen) { if (!GENERATEURS[q.gen]) dire(q.id, 'générateur inconnu'); continue; }
    if (['choix', 'trou', 'image'].includes(q.f)) { texte(q.b, 'b'); if (q.m?.length !== 3) dire(q.id, 'il faut 3 mauvaises réponses'); }
    if (q.f === 'trou' && q.code.filter((l) => l.includes('___')).length !== 1) dire(q.id, 'il faut un seul ___');
    if (q.f === 'image' && (!IMAGES[q.img] || !q.alt)) dire(q.id, 'image ou description absente');
    if (q.f === 'multi' && (q.b.length < 2 || q.m.length < 2)) dire(q.id, 'multi : il faut 2 bonnes et 2 mauvaises');
    if (q.f === 'multi') q.b.forEach((x) => texte(x, 'b'));
    if (q.f === 'vf' && typeof q.v !== 'boolean') dire(q.id, 'v');
    if (q.f === 'bug' && !q.code[q.b]) dire(q.id, 'ligne fautive');
    if (q.f === 'saisie' && !q.r.length) dire(q.id, 'r');
    if (q.alt) texte(q.alt, 'alt');
    for (const x of q.m ?? []) texte(x, 'm');
    for (const x of q.o ?? []) texte(x, 'o');
    for (const p of q.p ?? []) { if (p.length !== 2) dire(q.id, 'paire'); p.forEach((x) => texte(x, 'p')); }
    if (!THEMES.includes(t)) dire(q.id, 'thème');
}

// 2. Dans chaque langue : réponses différentes, bonne réponse juste, valeurs toutes remplies
const h = hasard('controle');
for (const l of LANGUES_QUIZ) {
    const questions = new Map();
    for (const q of banques[l]) {
        const enonce = q.q + (q.gen ?? (q.code ?? []).join('\n'));
        if (questions.has(enonce)) dire(q.id, `${l} : même question que ${questions.get(enonce)}`);
        questions.set(enonce, q.id);
        const typo = [q.q, q.e, q.b, q.m, q.o, q.p, q.alt].flat(3).filter((x) => typeof x === 'string').join('\n');
        if (l === 'de' && /ß/.test(typo)) dire(q.id, 'de : ß');
        if (l === 'de' && /«\s|\s»/.test(typo)) dire(q.id, 'de : espace dans les guillemets');
        if (l === 'en' && /[«»]/.test(typo)) dire(q.id, 'en : guillemets');
        if (/[—–]/.test(typo)) dire(q.id, `${l} : tiret long`);
        for (let i = 0; i < (q.gen ? 400 : 3); i++) {
            const p = preparer(q, h);
            if (q.gen && /\{\w+\}|undefined|NaN/.test(JSON.stringify([p.q, p.e, p.choix ?? p.r]))) { dire(q.id, `${l} : valeur manquante`); break; }
            const listes = [p.choix?.map((c) => c.txt ?? String(c.vf)), p.items, p.gauche?.map((x) => x.txt), p.droite?.map((x) => x.txt)].filter(Boolean);
            if (!p.lignes && listes.some((x) => new Set(x).size !== x.length)) { dire(q.id, `${l} : deux réponses identiques`); break; }
            if (q.gen && p.f === 'choix' && p.choix.length !== 4 && q.gen !== 'booleen') { dire(q.id, `${l} : ${p.choix.length} réponses`); break; }
            if (corriger(p, bonne(p)) !== 1) { dire(q.id, `${l} : la bonne réponse n'est pas acceptée`); break; }
        }
    }
}

/** La bonne réponse, dans la forme attendue par corriger(). */
function bonne(p) {
    switch (p.genre) {
        case 'un': return p.choix.findIndex((c) => c.ok);
        case 'plusieurs': return p.choix.flatMap((c, i) => (c.ok ? [i] : []));
        case 'ordre': return p.items.map((_, i) => i);
        case 'paires': return p.gauche.map((g) => p.droite.findIndex((d) => d.i === g.i));
        default: return p.r[0];
    }
}

// 3. Pas de réponse qui se devine sans savoir
if (total < MINIMUM) dire('banque', `${total} questions, il en faut ${MINIMUM}`);
for (const t of THEMES) for (const n of [1, 2, 3]) {
    const k = PAR_THEME[t].filter((q) => q.n === n).length;
    if (k < 8) dire('banque', `${t}, niveau ${n} : ${k} questions, il en faut 8`);
}
const bilan = {};
for (const l of LANGUES_QUIZ) {
    let plusLongue = 0;
    let plusCourte = 0;
    let n = 0;
    for (const q of banques[l].filter((x) => !x.gen && ['choix', 'image'].includes(x.f) && x.id !== 's-longueur')) { // là, la longueur est le sujet
        const [b, ...m] = [q.b, ...q.m].map((s) => s.length);
        const [max, min] = [Math.max(...m), Math.min(...m)];
        n++;
        if (b > max) plusLongue++;
        if (b < min) plusCourte++;
        if (b > 12 && b > max * 1.45) dire(q.id, `${l} : bonne réponse trop longue (${b} contre ${max})`);
        if (min > 12 && b < min * 0.6) dire(q.id, `${l} : bonne réponse trop courte (${b} contre ${min})`);
    }
    bilan[l] = `la plus longue ${Math.round((100 * plusLongue) / n)} %, la plus courte ${Math.round((100 * plusCourte) / n)} %`;
    if (plusLongue / n > 0.4) dire('banque', `${l} : la bonne réponse est la plus longue dans ${Math.round((100 * plusLongue) / n)} % des cas`);
}
const vf = banques.fr.filter((q) => q.f === 'vf');
const vrais = vf.filter((q) => q.v).length;
if (Math.abs(vrais / vf.length - 0.5) > 0.12) dire('banque', `${vrais} « vrai » sur ${vf.length}`);

if (process.argv.includes('--simuler')) simuler();
if (erreurs.length) {
    console.error(`Quiz Tech : ${erreurs.length} erreur(s)\n${erreurs.join('\n')}`);
    process.exit(1);
}
console.log(`Quiz Tech : ${total} questions en ${LANGUES_QUIZ.length} langues, sans erreur.`);

function simuler() {
    const compter = (f) => JSON.stringify(Object.groupBy(banques.fr, f), (k, v) => (Array.isArray(v) ? v.length : v)).replace(/"/g, '');
    console.log(`Thèmes ${compter((q) => q.t)}\nNiveaux ${compter((q) => q.n)}\nFormes ${compter((q) => (q.gen ? 'générée' : q.f))}\nVrai/faux : ${vrais} vrais sur ${vf.length}\nLongueur de la bonne réponse :`, bilan);
    const s = hasard('simulation');
    // Chance de savoir répondre selon le niveau de la question ; sinon le joueur répond au hasard.
    const JOUEURS = {
        'au hasard': { sait: [0, 0, 0], vite: 0.5 },
        débutant: { sait: [0.55, 0.25, 0.08], vite: 1.4 },
        moyen: { sait: [0.85, 0.55, 0.25], vite: 1.1 },
        'très bon': { sait: [0.98, 0.93, 0.85], vite: 0.8 },
        parfait: { sait: [1, 1, 1], vite: 0.5 },
    };
    const auHasard = (p) => {
        switch (p.genre) {
            case 'un': return s.entier(0, p.choix.length - 1);
            case 'plusieurs': return p.choix.flatMap((_, i) => (s.reel() < 0.5 ? [i] : []));
            case 'ordre': return s.melanger(p.items.map((_, i) => i));
            case 'paires': return s.melanger(p.gauche.map((_, i) => i));
            default: return '?';
        }
    };
    const jour = (i) => new Date(Date.parse('2027-01-01') + i * 864e5).toISOString().slice(0, 10);
    for (const mode of Object.keys(MODES)) for (const [nom, j] of Object.entries(JOUEURS)) {
        const scores = [];
        let vues = [];
        for (let i = 0; i < 3000; i++) {
            const partie = creerPartie({ mode, banque: banques.fr, vues, jour: jour(i % 365) });
            while (!partie.finie()) {
                const p = partie.suivante();
                const rep = s.reel() < j.sait[p.n - 1] ? bonne(p) : auHasard(p);
                partie.repondre(rep, { temps: p.confort * j.vite * (0.6 + 0.8 * s.reel()) });
                vues = [...vues, p.id].slice(-170);
            }
            scores.push(partie.total());
        }
        scores.sort((a, b) => a - b);
        const c = (x) => scores[Math.floor(x * (scores.length - 1))];
        const rangs = RANGS.map((_, r) => Math.round((100 * scores.filter((x) => rangDe(x) === r).length) / scores.length));
        if (nom === 'parfait' && scores[0] !== 1000) dire('moteur', `${mode} : une partie parfaite donne ${scores[0]}`);
        if (scores.at(-1) > 1000) dire('moteur', `${mode} : ${scores.at(-1)} points`);
        console.log(`${mode.padEnd(8)} ${nom.padEnd(10)} de ${c(0)} à ${c(1)}, 5 % ${c(0.05)}, médiane ${c(0.5)}, 95 % ${c(0.95)}, rangs en % ${rangs.join(' ')}`);
    }
    // Défi du jour : le même pour tous et dans toutes les langues, sans répétition dans un bloc de sept jours.
    const defi = (l, d) => { const p = creerPartie({ mode: 'defi', banque: banques[l], jour: d }); return Array.from({ length: 10 }, () => { const q = p.suivante(); p.repondre(null); return q; }); };
    let bloc = new Map();
    for (let i = 0; i < 365; i++) {
        const d = jour(i);
        if (Math.round(Date.parse(d) / 864e5) % 7 === 0) bloc = new Map();
        const ids = LANGUES_QUIZ.map((l) => defi(l, d).map((q) => q.id + (q.r ?? '')).join());
        if (ids.slice(1, 3).some((x) => x !== ids[0]) && !/tetris/.test(ids[0])) dire('défi', `${d} : différent selon la langue`);
        for (const q of defi('fr', d)) {
            if (!q.gen && bloc.has(q.id)) dire('défi', `${d} : ${q.id} déjà sortie le ${bloc.get(q.id)}`);
            bloc.set(q.id, d);
        }
    }
}
