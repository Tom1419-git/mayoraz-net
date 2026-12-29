// Analyse de site : envoie l'adresse au Worker et affiche le bilan.
// Tout texte venu du site analysé passe par textContent, jamais par du HTML.
(function () {
    const SITEKEY = '0x4AAAAAAHEk_Qu7SR1ALyX6';
    // La demande suit le chemin du formulaire de contact, donc sa clé.
    const SITEKEY_CONTACT = '0x4AAAAAADhc2UTooOzxGXSX';
    const widgets = {};
    let chargement = null;

    // Turnstile : chargé seulement quand le visiteur touche au formulaire.
    function turnstilePret() {
        if (window.turnstile) return Promise.resolve();
        chargement ??= new Promise((ok, non) => {
            const s = document.createElement('script');
            s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
            s.async = true;
            s.onload = ok;
            s.onerror = () => { chargement = null; s.remove(); non(new Error('robot')); };
            document.head.appendChild(s);
        });
        return chargement;
    }

    /** Un jeton neuf à chaque analyse : il ne sert qu'une fois. */
    async function jeton(idCadre, sitekey, options) {
        await turnstilePret();
        return new Promise((ok, non) => {
            const cadre = document.getElementById(idCadre);
            if (!cadre) return non(new Error('robot'));
            if (widgets[idCadre] !== undefined) { try { window.turnstile.remove(widgets[idCadre]); } catch (e) { /* déjà parti */ } }
            const fin = setTimeout(() => non(new Error('robot')), 60000);
            widgets[idCadre] = window.turnstile.render(cadre, {
                sitekey,
                ...options,
                appearance: 'interaction-only',
                size: 'flexible',
                theme: document.documentElement.dataset.theme || 'auto',
                language: document.documentElement.lang || 'auto',
                callback: (j) => { clearTimeout(fin); ok(j); },
                'error-callback': () => { clearTimeout(fin); non(new Error('robot')); return true; }
            });
        });
    }

    const el = (nom, classe, texte) => {
        const e = document.createElement(nom);
        if (classe) e.className = classe;
        if (texte !== undefined) e.textContent = texte;
        return e;
    };

    document.addEventListener('astro:page-load', () => {
        const form = document.getElementById('an-form');
        if (!form) return;
        for (const k of Object.keys(widgets)) delete widgets[k];
        const T = JSON.parse(document.getElementById('an-textes').textContent);
        const lang = document.documentElement.lang;
        const champ = document.getElementById('an-url');
        const bouton = form.querySelector('button');
        const erreur = document.getElementById('an-erreur');
        const attente = document.getElementById('an-attente');
        const bilan = document.getElementById('an-bilan');
        const nombre = (n) => (lang === 'en' ? String(n) : String(n).replace('.', ','));

        /** Valeurs mises en place, puis espaces insécables, comme dans le reste du site. */
        const ecrire = (s, p = {}) => s
            .replace(/\{(\w+)\}/g, (_, k) => (typeof p[k] === 'number' ? nombre(p[k]) : String(p[k] ?? '')))
            .replace(/(\d) (%|Mo|MB|Mbit|secondes|seconds|Sekunden|secondi)/g, '$1\u00a0$2')
            .replace(/« /g, '«\u00a0')
            .replace(/ ([»:;?!])/g, '\u00a0$1')
            .replace(/ (\S{1,9})$/, '\u00a0$1');

        const montrerErreur = (code) => {
            erreur.textContent = ecrire(T.erreurs[code] ?? T.erreurs.panne);
            erreur.hidden = false;
            if (['adresse', 'introuvable', 'interne'].includes(code)) champ.setAttribute('aria-invalid', 'true');
        };

        /** Encart après un bilan qui a des défauts. Le serveur connaît déjà les points : seule la référence du bilan part avec l'e-mail. */
        function encart(r) {
            const D = T.demande;
            const f = document.getElementById('an-demande').content.cloneNode(true).querySelector('form');
            const email = f.elements.email;
            const envoyer = f.querySelector('button');
            const libelle = envoyer.textContent;
            const alerte = f.querySelector('.an-erreur');
            const refuser = (code) => {
                alerte.textContent = ecrire(D.erreurs[code] ?? D.erreurs.envoi);
                if (code === 'email') {
                    email.setAttribute('aria-invalid', 'true');
                    email.focus();
                } else {
                    const a = el('a', '', 'contact@mayoraz-net.ch');
                    a.href = 'mailto:contact@mayoraz-net.ch';
                    alerte.append(' ', a);
                }
                alerte.hidden = false;
            };
            f.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (envoyer.disabled) return;
                alerte.hidden = true;
                email.removeAttribute('aria-invalid');
                const adresse = email.value.trim();
                if (!email.checkValidity() || !/^\S+@\S+\.\S{2,}$/.test(adresse)) return refuser('email');
                envoyer.disabled = true;
                envoyer.textContent = D.envoi;
                try {
                    const corps = { ref: r.demande, email: adresse, nom: f.elements.nom.value, message: f.elements.message.value, website: f.elements.website.value, langue: lang };
                    if (!r.essai) corps.jeton = await jeton('an-demande-turnstile', SITEKEY_CONTACT);
                    const rep = await fetch('/api/analyse/demande', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps), signal: AbortSignal.timeout(40000) });
                    const j = await rep.json();
                    if (!j.ok) return refuser(j.erreur === 'occupe' ? 'quota' : j.erreur);
                    const titre = el('h3', '', D.ok);
                    titre.tabIndex = -1;
                    f.replaceChildren(titre, el('p', '', j.essai ? D.essai : D.okTexte.replace('{email}', () => adresse)));
                    titre.focus();
                } catch (x) {
                    refuser(x.message === 'robot' ? 'robot' : 'envoi');
                } finally {
                    envoyer.disabled = false;
                    envoyer.textContent = libelle;
                }
            });
            return f;
        }

        function afficher(r) {
            const hote = new URL(r.adresse).hostname.replace(/^www\./, '');
            const gauche = el('div');
            const liste = r.constats.filter((c) => T.constats[c.code]);
            gauche.append(el('h3', '', liste.length ? T.ordre : T.rien));
            if (liste.length) {
                const ol = el('ol', 'an-liste');
                liste.forEach((c, i) => {
                    const li = el('li');
                    const bloc = el('div');
                    const tags = el('p', 'an-tags');
                    tags.append(el('span', `an-${c.niveau}`, T.niveaux[c.niveau]), ` · ${T.themes[c.theme]}`);
                    bloc.append(tags, el('h4', '', ecrire(T.constats[c.code][0], c.p)), el('p', '', ecrire(T.constats[c.code][1], c.p)));
                    li.append(el('span', 'an-rang', String(i + 1)), bloc);
                    ol.append(li);
                });
                gauche.append(ol);
            }
            const bons = r.bons.filter((b) => T.bons[b.code]);
            if (bons.length) {
                const b = el('div', 'an-bloc');
                const ul = el('ul', 'an-bien');
                bons.forEach((x) => ul.append(el('li', '', ecrire(T.bons[x.code], x.p))));
                b.append(el('h3', '', T.bien), ul);
                gauche.append(b);
            }
            const doutes = r.nonVerifies.map((d) => T.doutes[d]).filter(Boolean);
            if (doutes.length) gauche.append(el('p', 'an-petit', ecrire(`${T.nonVerifie}${lang === 'fr' ? ' ' : ''}: ${doutes.join(', ')}.`)));
            gauche.append(el('p', 'an-petit', ecrire(r.partiel ? T.conditionsPartiel : T.conditions)));

            const contact = el('p', 'an-contact', `${liste.length ? T.contact : T.contactBien} `);
            const lien = el('a', 'sw-link', `${T.ecrire}\u00a0→`);
            const cible = new URL(document.getElementById('an-contact').href);
            cible.searchParams.set('site', hote);
            lien.href = cible.pathname + cible.search;
            contact.append(lien);
            const autre = el('button', 'sw-btn an-autre', T.autre);
            autre.type = 'button';
            autre.addEventListener('click', () => { champ.value = ''; champ.focus({ preventScroll: true }); champ.scrollIntoView({ block: 'center' }); });
            gauche.append(r.demande && liste.length ? encart(r) : contact, autre);

            const corps = el('div', 'an-corps');
            corps.append(gauche);
            if (/^data:image\/jpeg;base64,/.test(r.vue ?? '')) {
                const fig = el('figure', 'an-vue');
                const img = el('img');
                img.src = r.vue;
                img.alt = '';
                img.width = 390;
                img.height = 844;
                fig.append(img, el('figcaption', '', T.vue));
                corps.append(fig);
            }
            const heure = (d) => new Date(d).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' });
            const avis = r.partiel ? ecrire(T.partiel) : r.garde ? ecrire(T.garde, { heure: heure(r.mesure), prochaine: heure(r.prochaine) }) : '';
            bilan.replaceChildren(el('h2', '', `${T.titre} ${hote}`), ...(avis ? [el('p', 'an-avis', avis)] : []), corps);
            bilan.hidden = false;
            bilan.focus({ preventScroll: true });
            bilan.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }

        form.addEventListener('focusin', () => { turnstilePret().catch(() => {}); }, { once: true });
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (bouton.disabled) return;
            erreur.hidden = true;
            champ.removeAttribute('aria-invalid');
            const adresse = champ.value.trim();
            if (!/^\S+\.\S{2,}$/.test(adresse)) {
                montrerErreur('adresse');
                champ.focus();
                return;
            }
            bouton.disabled = true;
            bilan.hidden = true;
            attente.replaceChildren(el('strong', '', T.enCours), el('p', '', ecrire(T.patience)), el('div', 'an-barre'));
            attente.hidden = false;
            try {
                const j = await jeton('an-turnstile', SITEKEY, { action: 'analyse' });
                const rep = await fetch('/api/analyse', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ url: adresse, jeton: j }),
                    signal: AbortSignal.timeout(150000)
                });
                const r = await rep.json();
                if (r.erreur) montrerErreur(r.erreur);
                else afficher(r);
            } catch (x) {
                montrerErreur(x.message === 'robot' ? 'robot' : 'panne');
            } finally {
                attente.hidden = true;
                bouton.disabled = false;
            }
        });
    });
})();
