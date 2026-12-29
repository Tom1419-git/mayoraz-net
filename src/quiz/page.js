// Page /jeu/ : déroulement du quiz. Les règles sont dans moteur.js, les questions dans src/data/quiz/.
import { MODES, PARTS, RANGS, THEMES, creerPartie, indice, jourSuisse, niveauTheme, parTheme, primeVitesse, rangDe } from './moteur.js';
import { ajouterRecord, effacer, lire, noter, suivreThemes } from './memoire.js';
import { dessinerCarte } from './carte.js';
import { INVENTES } from './joueurs.js';
import { el, langue, libelle, riche, t } from './outils.js';
import { ZONES } from './zones.js';

const dateCourte = (jour) => jour.split('-').reverse().join('.');
const doux = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
const etatDe = (juste) => (juste === 1 ? 'est-juste' : juste > 0 ? 'est-partiel' : 'est-faux');

const nomTheme = (x) => ({ materiel: t('Matériel'), reseau: t('Réseau'), securite: t('Sécurité'), web: t('Web'), code: t('Code'), linux: t('Linux et homelab'), ia: t('Intelligence artificielle'), culture: t('Culture geek') })[x];
const nomNiveau = (n) => ['', t('Facile'), t('Moyen'), t('Difficile')][n];
const nomMode = (m) => ({ rapide: t('Rapide'), complet: t('Complet'), defi: t('Défi du jour') })[m];
const nomRang = (i) => [t('Invité'), t('Utilisateur'), t('Bidouilleur'), t('Technicien'), t('Administrateur'), t('Architecte'), t('Root')][i];
const phraseRang = (i) => [
    t('Tout le monde commence par là. Les explications ci-dessous sont faites pour ça.'),
    t('Vous connaissez les bases, il reste de la place pour la suite.'),
    t('Vous aimez démonter pour comprendre, et ça se voit.'),
    t('Du solide : vous dépannez sûrement toute la famille.'),
    t('Très bon niveau, vous tenez aussi sur les questions difficiles.'),
    t('Impressionnant : presque rien ne vous échappe.'),
    t('Accès root accordé. Il ne reste plus grand-chose à vous apprendre.'),
][i];
const niveauAcquis = (part) => [t('À revoir'), t('Bases'), t('Solide'), t('Expert')][niveauTheme(part)];

let banque = null;
/** Questions de la langue de la page, chargées une fois. */
async function charger(zone) {
    const adresse = zone.dataset.banque.replace('LANGUE', langue());
    if (banque?.adresse !== adresse) {
        const r = await fetch(adresse);
        if (!r.ok) throw new Error(`questions : ${r.status}`);
        banque = { adresse, ...(await r.json()) };
    }
    return banque;
}

function demarrer() {
    const zone = document.getElementById('quiz');
    if (!zone || zone.dataset.pret) return;
    zone.dataset.pret = '1';
    const accueil = document.getElementById('quiz-accueil');
    const jeu = document.getElementById('quiz-jeu');
    const pseudo = document.getElementById('quiz-pseudo');
    const sansChrono = document.getElementById('quiz-sans-chrono');
    const etat = document.getElementById('quiz-etat');
    const oublier = document.getElementById('quiz-effacer');
    const boutonsMode = accueil.querySelectorAll('[data-mode]');

    const enHaut = () => scrollTo({ top: zone.getBoundingClientRect().top + scrollY - 84, behavior: doux() });

    function montrerAccueil(focus) {
        const m = lire();
        jeu.hidden = true;
        accueil.hidden = false;
        pseudo.value = m.pseudo;
        sansChrono.checked = !m.chrono;
        for (const b of boutonsMode) {
            const { mode } = b.dataset;
            const info = b.querySelector('.qz-mode-info');
            const best = m.records[mode]?.[0]?.s;
            const defi = mode === 'defi' && m.defi?.jour === jourSuisse() ? m.defi : null;
            if (defi?.score !== undefined) info.textContent = t('Fait aujourd\'hui : {s} sur 1000', { s: defi.score });
            else if (defi?.reponses.length) info.textContent = t('En cours : question {n} sur {total}', { n: Math.min(defi.reponses.length + 1, MODES.defi.n), total: MODES.defi.n });
            else info.textContent = best === undefined ? '' : t('Votre record : {s} sur 1000', { s: best });
        }
        oublier.hidden = !m.pseudo && !Object.keys(m.records).length && !m.vues.length && !m.defi;
        if (focus) { boutonsMode[0].focus({ preventScroll: true }); enHaut(); }
    }

    for (const b of boutonsMode) {
        const precharger = () => charger(zone).catch(() => {});
        b.addEventListener('pointerenter', precharger, { once: true });
        b.addEventListener('focus', precharger, { once: true });
        b.addEventListener('click', () => lancer(b.dataset.mode));
    }
    pseudo.addEventListener('change', () => noter((m) => { m.pseudo = pseudo.value.trim(); }));
    sansChrono.addEventListener('change', () => noter((m) => { m.chrono = !sansChrono.checked; }));
    oublier.addEventListener('click', () => {
        effacer();
        montrerAccueil(true);
        etat.textContent = t('Pseudo, records et questions vues effacés de cet appareil.');
    });

    async function lancer(mode) {
        etat.textContent = t('Chargement des questions...');
        let questions;
        try { ({ questions } = await charger(zone)); } catch {
            etat.textContent = t('Les questions n\'ont pas pu être chargées. Vérifiez votre connexion et réessayez.');
            return;
        }
        etat.textContent = '';
        const m = noter((x) => { x.pseudo = pseudo.value.trim(); x.chrono = !sansChrono.checked; });
        const jour = jourSuisse();
        const defi = mode === 'defi' && m.defi?.jour === jour ? m.defi : null;
        const compte = mode !== 'defi' || defi?.score === undefined;
        // Un défi commencé garde son réglage de chrono et reprend à la question suivante.
        const reprise = compte ? defi?.reponses ?? [] : [];
        const partie = creerPartie({ mode, banque: questions, vues: m.vues, jour, chrono: reprise.length ? defi.chrono : m.chrono });
        for (const [rep, temps, aide] of reprise) {
            if (partie.finie()) break;
            partie.suivante();
            partie.repondre(rep, { temps, aide: Boolean(aide) });
        }
        if (mode === 'defi' && compte && !reprise.length) noter((x) => { x.defi = { jour, chrono: partie.chrono, reponses: [] }; });
        accueil.hidden = true;
        jeu.hidden = false;
        if (partie.finie()) bilan(partie, compte);
        else jouer(partie, compte);
        enHaut();
    }

    function jouer(partie, compte) {
        const p = partie.suivante();
        const numero = partie.resultats.length + 1;
        let aide = null;
        let valideA = null;

        // Temps passé sur la question, onglet visible seulement.
        let cumul = 0;
        let depuis = performance.now();
        const temps = () => (cumul + (depuis === null ? 0 : performance.now() - depuis)) / 1000;
        const pause = () => {
            if (document.hidden && depuis !== null) { cumul += performance.now() - depuis; depuis = null; }
            else if (!document.hidden && depuis === null) depuis = performance.now();
        };
        document.addEventListener('visibilitychange', pause);
        const jauge = el('span', { style: 'width:100%' });
        const minuterie = setInterval(() => {
            if (!jeu.isConnected) finir();
            else jauge.style.width = `${Math.round(primeVitesse(temps(), p.confort) * 100)}%`;
        }, 500);
        const finir = () => { clearInterval(minuterie); document.removeEventListener('visibilitychange', pause); };

        const reponse = ZONES[p.genre](p, () => { valider.disabled = !reponse.prete(); });
        const valider = el('button', { type: 'submit', class: 'sw-btn sw-btn--accent', disabled: !reponse.prete() }, t('Valider'));
        const aideDe = indice(p);
        const texteIndice = el('p', { class: 'qz-indice', role: 'status' });
        const boutonIndice = aideDe && el('button', { type: 'button', class: 'sw-btn', onclick() {
            aide = aideDe;
            this.disabled = true;
            reponse.aider?.(aide);
            texteIndice.textContent = direIndice(aide);
        } }, t('Indice (moitié des points)'));
        const retour = el('div', { class: 'qz-retour', 'aria-live': 'polite' });
        const titre = el('h2', { class: 'qz-question', tabindex: '-1', id: 'qz-titre' }, riche(p.q));
        const score = el('strong', {}, t('{s} points', { s: partie.total() }));
        const avance = Array.from({ length: partie.n }, (_, i) => el('span', { class: partie.resultats[i] ? etatDe(partie.resultats[i].juste) : i === numero - 1 ? 'est-la' : '' }));

        function verifier() {
            valideA = performance.now();
            const duree = Math.round(temps() * 10) / 10;
            finir();
            const rep = reponse.lire();
            const r = partie.repondre(rep, { temps: duree, aide: Boolean(aide) });
            noter((m) => {
                if (!p.gen) m.vues.push(p.id);
                if (partie.mode === 'defi' && compte && m.defi?.jour === partie.jour) m.defi.reponses.push([rep, duree, aide ? 1 : 0]);
            });
            reponse.corriger(rep, r.juste === 1);
            boutonIndice?.remove();
            score.textContent = t('{s} points', { s: partie.total() });
            avance[numero - 1].className = etatDe(r.juste);
            retour.classList.add(etatDe(r.juste));
            retour.append(
                el('p', { class: 'qz-verdict' }, el('strong', {}, r.juste === 1 ? t('Juste') : r.juste > 0 ? t('En partie juste') : t('Raté')), ' ', el('span', {}, t('{s} points', { s: `+${r.gain}` }))),
                r.juste < 1 ? solution(p) : '',
                el('p', {}, riche(p.e)));
            valider.textContent = partie.finie() ? t('Voir le bilan') : t('Question suivante');
            valider.focus({ preventScroll: true });
            // Montrer le bouton sans couper le titre ; si tout ne tient pas, la correction passe avant.
            const haut = (e) => e.getBoundingClientRect().top - 72 - jeu.firstElementChild.offsetHeight;
            const manque = form.getBoundingClientRect().bottom + 16 - innerHeight;
            const tient = valider.getBoundingClientRect().bottom + 8 - innerHeight <= haut(titre);
            if (manque > 0) scrollBy({ top: Math.min(manque, Math.max(0, haut(tient ? titre : retour))), behavior: doux() });
        }

        const form = el('form', { class: 'qz-carte', 'aria-labelledby': 'qz-titre', onsubmit(e) {
            e.preventDefault();
            if (valideA === null) { if (reponse.prete()) verifier(); return; }
            if (performance.now() - valideA < 350) return; // double appui sur « Valider »
            if (partie.finie()) bilan(partie, compte);
            else jouer(partie, compte);
        } },
        el('div', { class: 'qz-haut' },
            el('p', { class: 'qz-etiquettes' }, el('span', {}, nomTheme(p.t)), el('span', { class: `qz-niveau-${p.n}` }, nomNiveau(p.n))),
            partie.chrono && el('p', { class: 'qz-jauge', 'aria-hidden': 'true' }, t('Prime de vitesse'), el('span', {}, jauge))),
        titre,
        p.pastille && el('div', { class: `qz-pastille qz-pastille-${p.pastille}`, role: 'img', 'aria-label': { r: t('Carré rouge'), v: t('Carré vert'), b: t('Carré bleu'), j: t('Carré jaune') }[p.pastille] }),
        p.img && el('div', { class: 'qz-image', role: 'img', 'aria-label': p.alt, html: banque.images[p.img] }),
        p.code && el('pre', { class: 'qz-code' }, p.code.join('\n')),
        reponse.noeud, texteIndice, retour,
        el('div', { class: 'qz-boutons' }, valider, boutonIndice));

        jeu.replaceChildren(
            el('div', { class: 'qz-barre' },
                el('p', {}, t('Question {n} sur {total}', { n: numero, total: partie.n })),
                el('p', {}, score),
                el('button', { type: 'button', class: 'qz-lien', onclick() { finir(); montrerAccueil(true); } }, partie.mode === 'defi' && compte ? t('Finir plus tard') : t('Arrêter'))),
            el('div', { class: 'qz-avance', 'aria-hidden': 'true' }, avance),
            form);
        titre.focus({ preventScroll: true });
        if (zone.getBoundingClientRect().top < 84) enHaut();
    }

    function bilan(partie, compte) {
        const score = partie.total();
        const rang = rangDe(score);
        const themes = parTheme(partie.resultats);
        let record = false;
        const m = noter((x) => {
            if (!compte) return;
            record = ajouterRecord(x, partie.mode, score, partie.jour);
            suivreThemes(x, themes);
            if (partie.mode === 'defi' && x.defi?.jour === partie.jour) x.defi.score = score;
        });
        const joues = THEMES.filter((x) => themes[x]).map((x) => ({ x, part: themes[x].obtenu / themes[x].max }));
        const justes = partie.resultats.filter((r) => r.juste === 1).length;
        const erreurs = partie.resultats.filter((r) => r.juste < 1);
        const titre = el('h2', { class: 'qz-score', tabindex: '-1' }, String(score), ' ', el('small', {}, t('sur 1000')));
        const note = el('p', { class: 'qz-note', role: 'status' });
        const image = () => dessinerCarte({
            titre: t('Quiz Tech'), mode: partie.mode === 'defi' ? `${nomMode('defi')}, ${dateCourte(partie.jour)}` : nomMode(partie.mode),
            score, sur: t('sur 1000'), rang: nomRang(rang), pseudo: m.pseudo, resultats: partie.resultats, themes: joues.map(({ x, part }) => [nomTheme(x), part]),
        });
        const ligne = (nom, n, max) => el('li', {}, el('span', {}, nom), el('strong', {}, t('{n} sur {max}', { n: Math.round(n), max })));

        jeu.replaceChildren(
            el('section', { class: 'qz-carte qz-resultat' },
                el('p', { class: 'qz-etiquettes' }, el('span', {}, nomMode(partie.mode)), !compte && el('span', {}, t('Entraînement, non compté'))),
                titre,
                el('p', { class: 'qz-rang' }, t('Rang : '), el('strong', {}, nomRang(rang))),
                el('p', {}, phraseRang(rang)),
                record && el('p', { class: 'qz-record' }, t('Nouveau record sur cet appareil.')),
                RANGS[rang + 1] && el('p', { class: 'qz-note' }, t('Rang suivant, {rang}, à partir de {n} points.', { n: RANGS[rang + 1], rang: nomRang(rang + 1) })),
                el('ul', { class: 'qz-detail' },
                    ligne(t('Bonnes réponses'), justes, partie.n),
                    ligne(t('Justesse'), partie.points.justesse, PARTS.justesse + (partie.chrono ? 0 : PARTS.vitesse)),
                    partie.chrono && ligne(t('Vitesse'), partie.points.vitesse, PARTS.vitesse),
                    ligne(t('Série'), partie.points.serie, PARTS.serie)),
                el('div', { class: 'qz-boutons' },
                    el('button', { type: 'button', class: 'sw-btn sw-btn--accent', onclick: () => lancer(partie.mode) }, partie.mode === 'defi' ? t('Rejouer pour s\'entraîner') : t('Rejouer')),
                    el('button', { type: 'button', class: 'sw-btn', onclick: () => montrerAccueil(true) }, t('Changer de mode')),
                    el('button', { type: 'button', class: 'sw-btn', onclick: () => partager(partie, score, rang, image, note) }, t('Partager le résultat')),
                    el('button', { type: 'button', class: 'sw-btn', onclick: () => telecharger(image()) }, t('Enregistrer la carte'))),
                note,
                partie.mode === 'defi' && el('p', { class: 'qz-note' }, t('Le prochain défi arrive à minuit, heure de Suisse.'))),
            el('section', { class: 'qz-carte' },
                el('h3', {}, t('Niveau par thème')),
                el('ul', { class: 'qz-themes' }, joues.map(({ x, part }) => {
                    const [obtenu, max, n] = m.themes[x] ?? [0, 1, 0];
                    return el('li', {},
                        el('span', {}, nomTheme(x)), el('strong', {}, niveauAcquis(part)),
                        el('span', { class: 'qz-theme-barre', 'aria-hidden': 'true' }, el('span', { style: `width:${Math.round(part * 100)}%` })),
                        n > themes[x].n && el('span', { class: 'qz-note' }, t('Au fil de vos parties : {niveau}', { niveau: niveauAcquis(obtenu / max) })));
                }))),
            el('section', { class: 'qz-carte' },
                el('h3', {}, erreurs.length ? t('À retenir de cette partie') : t('Aucune erreur, bravo')),
                erreurs.map(({ p, rep }) => el('article', { class: 'qz-erreur' },
                    el('p', { class: 'qz-etiquettes' }, el('span', {}, nomTheme(p.t)), el('span', { class: `qz-niveau-${p.n}` }, nomNiveau(p.n))),
                    el('h4', {}, riche(p.q)),
                    p.code && el('pre', { class: 'qz-code' }, p.code.join('\n')),
                    el('div', {}, el('strong', {}, t('Votre réponse : ')), dire(p, rep)),
                    solution(p),
                    el('p', { class: 'qz-note' }, riche(p.e))))),
            classement(partie, score, m, compte));
        titre.focus({ preventScroll: true });
        enHaut();
    }

    function classement(partie, score, m, compte) {
        const miens = (m.records[partie.mode] ?? []).map((r) => ({ ...r, moi: true }));
        const ici = compte && miens.find((r) => r.s === score && r.d === partie.jour);
        if (ici) ici.ici = true;
        else miens.push({ s: score, d: partie.jour, moi: true, ici: true, hors: !compte });
        const tous = [...INVENTES.map(([nom, s]) => ({ nom, s })), ...miens].sort((a, b) => b.s - a.s || (a.moi ? -1 : 1));
        return el('section', { class: 'qz-carte' },
            el('h3', {}, t('Classement')),
            el('table', { class: 'qz-classement' },
                el('thead', {}, el('tr', {}, [t('Rang'), t('Pseudo'), t('Score')].map((x) => el('th', { scope: 'col' }, x)))),
                el('tbody', {}, tous.map((j, i) => el('tr', { class: j.ici ? 'est-moi est-ici' : j.moi ? 'est-moi' : '' },
                    el('td', {}, String(i + 1)),
                    // Le pseudo est saisi par le visiteur : toujours du texte, jamais du HTML.
                    el('td', {}, j.moi ? m.pseudo || t('Vous') : t(j.nom), ' ', el('small', {}, !j.moi ? t('inventé') : j.hors ? t('entraînement') : dateCourte(j.d))),
                    el('td', {}, String(j.s)))))),
            el('p', { class: 'qz-note' }, t('Les autres joueurs sont inventés. Vos scores sont réels et restent sur cet appareil : rien n\'est envoyé.')));
    }

    async function partager(partie, score, rang, image, note) {
        const carres = partie.resultats.map((r) => (r.juste === 1 ? '🟩' : r.juste > 0 ? '🟨' : '🟥')).join('');
        const nom = partie.mode === 'defi' ? `${nomMode('defi')} ${dateCourte(partie.jour)}` : nomMode(partie.mode);
        const texte = `${t('Quiz Tech')}, ${nom}\n${score}/1000, ${nomRang(rang)}\n${carres}\nhttps://mayoraz-net.ch${location.pathname}`;
        try {
            // Téléphone et tablette : menu de partage. Ordinateur : texte copié.
            if (matchMedia('(pointer: coarse)').matches && navigator.share) {
                const files = [new File([await enPng(image())], 'quiz-tech.png', { type: 'image/png' })];
                await navigator.share(navigator.canShare?.({ files }) ? { files, text: texte } : { text: texte });
                return;
            }
            await navigator.clipboard.writeText(texte);
            note.textContent = t('Résultat copié : collez-le où vous voulez.');
        } catch (e) {
            if (e.name !== 'AbortError') note.textContent = t('Le partage n\'a pas marché ici. La carte peut être enregistrée en image.');
        }
    }

    montrerAccueil();
}

const enPng = (toile) => new Promise((ok, non) => { toile.toBlob((b) => (b ? ok(b) : non(new Error('image'))), 'image/png'); });
async function telecharger(toile) {
    const url = URL.createObjectURL(await enPng(toile));
    el('a', { href: url, download: 'quiz-tech.png' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function direIndice(a) {
    switch (a.genre) {
        case 'retirer': return t('Indice : mauvaises réponses retirées, {n} en tout.', { n: a.i.length });
        case 'nombre': return t('Indice : il y a {n} bonnes réponses, et une mauvaise est retirée.', { n: a.n });
        case 'premier': return t('Indice : le premier est « {x} ».', { x: a.txt.replaceAll('`', '') });
        case 'paire': return t('Indice : « {a} » va avec « {b} ».', { a: a.a.replaceAll('`', ''), b: a.b.replaceAll('`', '') });
        case 'entre': return t('Indice : la réponse est entre {a} et {b}.', a);
        default: return t('Indice : cela commence par « {x} », en {n} caractères.', { x: a.txt, n: a.n });
    }
}

/** La réponse donnée, pour le bilan. */
function dire(p, rep) {
    switch (p.genre) {
        case 'un': return p.lignes ? el('code', {}, p.choix[rep].txt.trim()) : riche(libelle(p, p.choix[rep]));
        case 'plusieurs': return el('ul', {}, rep.map((i) => el('li', {}, riche(p.choix[i].txt))));
        case 'ordre': return el('ol', {}, rep.map((i) => el('li', {}, riche(p.items[i]))));
        case 'paires': return el('ul', {}, p.gauche.map((g, i) => el('li', {}, riche(g.txt), ' → ', riche(p.droite[rep[i]].txt))));
        default: return el('code', {}, rep);
    }
}

/** La bonne réponse, affichée après une erreur. */
function solution(p) {
    const bloc = (...x) => el('div', { class: 'qz-solution' }, el('strong', {}, t('Bonne réponse : ')), ...x);
    switch (p.genre) {
        case 'un': { const c = p.choix.find((x) => x.ok); return bloc(p.lignes ? el('code', {}, c.txt.trim()) : riche(libelle(p, c))); }
        case 'plusieurs': return bloc(el('ul', {}, p.choix.filter((c) => c.ok).map((c) => el('li', {}, riche(c.txt)))));
        case 'ordre': return bloc(el('ol', {}, p.items.map((x) => el('li', {}, riche(x)))));
        case 'paires': return bloc(el('ul', {}, p.gauche.map((g) => el('li', {}, riche(g.txt), ' → ', riche(p.droite.find((d) => d.i === g.i).txt)))));
        default: return bloc(el('code', {}, p.r[0]));
    }
}

document.addEventListener('astro:page-load', demarrer);
