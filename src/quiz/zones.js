// Zones de réponse du quiz, une par genre : { noeud, prete(), lire(), corriger(rep), aider(indice) }.
// Tout se joue au clavier, à la souris et au doigt.
import { el, libelle, riche, sansCode, t } from './outils.js';

export const ZONES = {
    un: cases,
    plusieurs: cases,

    ordre(p) {
        let ordre = [...p.depart];
        const annonce = el('p', { class: 'sr-only', role: 'status' });
        const liste = el('ol', { class: 'qz-ordre' });
        const bouger = (i, vers, bouton) => {
            const a = ordre.indexOf(i);
            const b = a + vers;
            if (b < 0 || b >= ordre.length) return;
            [ordre[a], ordre[b]] = [ordre[b], ordre[a]];
            ranger();
            bouton.focus();
            annonce.textContent = t('{x} : place {n} sur {total}', { x: sansCode(p.items[i]), n: b + 1, total: ordre.length });
        };
        const lignes = p.items.map((txt, i) => {
            const x = sansCode(txt);
            const li = el('li', { 'data-i': i },
                el('span', { class: 'qz-poignee', 'aria-hidden': 'true' }, '⠿'),
                el('span', { class: 'qz-ordre-txt' }, riche(txt)),
                el('span', { class: 'qz-fleches' },
                    el('button', { type: 'button', 'aria-label': t('Monter : {x}', { x }), onclick: (e) => bouger(i, -1, e.currentTarget) }, '↑'),
                    el('button', { type: 'button', 'aria-label': t('Descendre : {x}', { x }), onclick: (e) => bouger(i, 1, e.currentTarget) }, '↓')));
            glisser(li, liste, () => { ordre = [...liste.children].map((e) => Number(e.dataset.i)); ranger(); });
            return li;
        });
        function ranger() {
            liste.append(...ordre.map((i) => lignes[i]));
            lignes.forEach((li, i) => {
                const [haut, bas] = li.querySelectorAll('button');
                haut.setAttribute('aria-disabled', String(ordre[0] === i));
                bas.setAttribute('aria-disabled', String(ordre.at(-1) === i));
            });
        }
        ranger();
        return {
            noeud: el('div', {}, liste, annonce),
            prete: () => true,
            lire: () => [...ordre],
            corriger(rep) {
                liste.classList.add('est-fige');
                rep.forEach((i, place) => lignes[i].classList.add(i === place ? 'est-juste' : 'est-faux'));
                liste.querySelectorAll('button').forEach((b) => { b.disabled = true; });
            },
        };
    },

    paires(p, change) {
        const liens = p.gauche.map(() => null);
        let actif = null; // { cote, i }
        const annonce = el('p', { class: 'sr-only', role: 'status' });
        const bouton = (cote) => (c, i) => el('button', { type: 'button', class: 'qz-paire', 'aria-pressed': 'false', onclick: () => choisir(cote, i) },
            el('span', { class: 'qz-jeton', 'aria-hidden': 'true' }), el('span', {}, riche(c.txt)), el('span', { class: 'sr-only' }));
        const g = p.gauche.map(bouton('g'));
        const d = p.droite.map(bouton('d'));
        function choisir(cote, i) {
            if (actif && actif.cote !== cote) {
                const [a, b] = cote === 'd' ? [actif.i, i] : [i, actif.i];
                liens.forEach((x, k) => { if (x === b) liens[k] = null; });
                liens[a] = b;
                actif = null;
                annonce.textContent = t('{a} associé à {b}', { a: sansCode(p.gauche[a].txt), b: sansCode(p.droite[b].txt) });
            } else actif = actif?.i === i ? null : { cote, i };
            peindre();
            change();
        }
        function peindre() {
            const poser = (b, cote, i, k, autre) => {
                b.setAttribute('aria-pressed', String(actif?.cote === cote && actif.i === i));
                b.classList.toggle('est-liee', k !== null);
                b.children[0].textContent = k === null ? '' : 'ABCDEF'[k];
                b.children[2].textContent = autre ? `, ${t('associé à {b}', { b: sansCode(autre.txt) })}` : '';
            };
            g.forEach((b, i) => poser(b, 'g', i, liens[i] === null ? null : i, p.droite[liens[i]]));
            d.forEach((b, i) => { const k = liens.indexOf(i); poser(b, 'd', i, k < 0 ? null : k, p.gauche[k]); });
        }
        peindre();
        return {
            noeud: el('div', {}, el('p', { class: 'qz-note' }, t('Touchez un élément à gauche, puis celui qui va avec à droite.')), el('div', { class: 'qz-paires' }, el('div', {}, g), el('div', {}, d)), annonce),
            prete: () => liens.every((x) => x !== null),
            lire: () => [...liens],
            corriger(rep) {
                actif = null;
                peindre();
                g.forEach((b, i) => { for (const x of [b, d[rep[i]]]) x.classList.add(p.droite[rep[i]].i === p.gauche[i].i ? 'est-juste' : 'est-faux'); });
                [...g, ...d].forEach((b) => { b.disabled = true; });
            },
        };
    },

    saisie(p, change) {
        const champ = el('input', { type: 'text', class: 'qz-saisie', 'aria-label': t('Votre réponse'), placeholder: t('Votre réponse'), autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', maxlength: '40', inputmode: /^\d+$/.test(p.r[0]) ? 'numeric' : 'text', oninput: change });
        return {
            noeud: champ,
            prete: () => champ.value.trim() !== '',
            lire: () => champ.value.trim(),
            corriger(rep, juste) { champ.readOnly = true; champ.classList.add(juste ? 'est-juste' : 'est-faux'); },
        };
    },
};

/** Une seule réponse (boutons radio) ou plusieurs (cases à cocher). Les touches 1 à 9 choisissent aussi. */
function cases(p, change) {
    const plusieurs = p.genre === 'plusieurs';
    const entrees = p.choix.map((c, i) => el('input', { type: plusieurs ? 'checkbox' : 'radio', name: 'reponse', value: i, onchange: change }));
    const lignes = p.choix.map((c, i) => el('label', { class: `qz-choix${p.lignes ? ' qz-ligne' : ''}` }, entrees[i],
        el('span', { class: 'qz-touche', 'aria-hidden': 'true' }, String(i + 1)), p.lignes ? el('code', {}, c.txt) : el('span', {}, riche(libelle(p, c)))));
    const cles = (e) => {
        if (!lignes[0].isConnected) return document.removeEventListener('keydown', cles);
        if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || e.target.closest?.('input:not([type=radio], [type=checkbox]), textarea, select')) return;
        const x = entrees[e.key - 1];
        if (x && !x.disabled) { x.focus(); x.click(); }
    };
    document.addEventListener('keydown', cles);
    return {
        noeud: el('fieldset', { class: `qz-liste${p.lignes ? ' qz-lignes' : ''}` },
            el('legend', {}, plusieurs ? t('Plusieurs réponses sont justes.') : p.lignes ? t('Choisissez la ligne fautive.') : t('Une seule réponse est juste.')), lignes),
        prete: () => entrees.some((x) => x.checked),
        lire: () => (plusieurs ? entrees.flatMap((x, i) => (x.checked ? [i] : [])) : entrees.findIndex((x) => x.checked)),
        aider(a) {
            for (const i of a.i) { entrees[i].checked = false; entrees[i].disabled = true; lignes[i].classList.add('est-retire'); }
            change();
        },
        corriger() {
            document.removeEventListener('keydown', cles);
            const mots = { 'est-juste': t('Juste'), 'est-oublie': t('Oubliée'), 'est-faux': t('Faux') };
            entrees.forEach((x, i) => {
                const etat = p.choix[i].ok ? (plusieurs && !x.checked ? 'est-oublie' : 'est-juste') : x.checked ? 'est-faux' : null;
                if (etat) { lignes[i].classList.add(etat); if (p.choix[i].vf === undefined) lignes[i].append(el('small', {}, mots[etat])); }
                x.disabled = true;
            });
        },
    };
}

/** Déplacer une ligne au doigt ou à la souris, par sa poignée. */
function glisser(li, liste, fini) {
    const poignee = li.firstElementChild;
    poignee.addEventListener('pointerdown', (e) => {
        if (liste.classList.contains('est-fige')) return;
        e.preventDefault();
        li.classList.add('est-pris');
        // Écoute sur la fenêtre : la poignée change de place dans la liste pendant le geste.
        const bouge = (ev) => {
            const voisin = [...liste.children].find((x) => { const r = x.getBoundingClientRect(); return x !== li && ev.clientY > r.top && ev.clientY < r.bottom; });
            if (!voisin) return;
            const r = voisin.getBoundingClientRect();
            const avant = ev.clientY < r.top + r.height / 2;
            if (avant && voisin.previousElementSibling !== li) voisin.before(li);
            else if (!avant && voisin.nextElementSibling !== li) voisin.after(li);
        };
        const lache = () => {
            removeEventListener('pointermove', bouge);
            removeEventListener('pointerup', lache);
            removeEventListener('pointercancel', lache);
            li.classList.remove('est-pris');
            fini();
        };
        addEventListener('pointermove', bouge);
        addEventListener('pointerup', lache);
        addEventListener('pointercancel', lache);
    });
}
