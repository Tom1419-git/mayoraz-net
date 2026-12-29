// Banque du Quiz Tech : un fichier par thème, les quatre langues côte à côte.
//
// Une question : { id, n (niveau 1 à 3), f (forme), q (question), e (explication), ... }. Un texte est soit
// une chaîne (la même partout), soit [français, anglais, allemand, italien]. `...` s'affiche comme du code.
//   choix   b bonne réponse, m trois mauvaises       trou    comme choix, une commande où ___ est à compléter (code)
//   image   comme choix, avec img (images.mjs) et alt, une description qui ne donne pas la réponse
//   multi   b plusieurs bonnes, m plusieurs mauvaises          vf      v : true ou false
//   ordre   o éléments dans le bon ordre                       paires  p : [gauche, droite]
//   bug     code, b numéro de la ligne fautive (à partir de 0)
//   saisie  r réponses acceptées, à écrire           gen: 'nom'  valeurs tirées au hasard (src/quiz/generateurs.js)
//   g       facultatif : deux questions du même groupe ne sortent jamais dans la même partie
// Contrôles : node scripts/verifier-quiz.mjs
import materiel from './materiel.mjs';
import reseau from './reseau.mjs';
import securite from './securite.mjs';
import web from './web.mjs';
import code from './code.mjs';
import linux from './linux.mjs';
import ia from './ia.mjs';
import culture from './culture.mjs';

export const LANGUES_QUIZ = ['fr', 'en', 'de', 'it'];
export const PAR_THEME = { materiel, reseau, securite, web, code, linux, ia, culture };

/** Banque d'une seule langue, telle que la page la charge. L'ordre ne dépend pas de la langue : le défi du jour en dépend. */
export function banqueDe(langue) {
    const i = LANGUES_QUIZ.indexOf(langue);
    const l = (x) => (Array.isArray(x) ? x[i] : x);
    return Object.entries(PAR_THEME).flatMap(([t, liste]) => liste.map((q) => {
        const r = { ...q, t, q: l(q.q), e: l(q.e) };
        if (q.alt) r.alt = l(q.alt);
        if (q.o) r.o = q.o.map(l);
        if (q.p) r.p = q.p.map((x) => x.map(l));
        if (q.m) r.m = q.m.map(l);
        if (q.f === 'multi') r.b = q.b.map(l);
        else if (q.b !== undefined) r.b = l(q.b);
        return r;
    }));
}
