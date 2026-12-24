// media/js/lang.js
// Chaque page existe dans les quatre langues, à sa propre adresse : le menu y mène.
// Les textes affichés par les scripts (quiz, formulaire, badges) sont dans la page, dans #textes.

(function () {
    let bloc = null;
    let textes = {};
    // À défaut de traduction, le texte français (la clé).
    window.t = (cle) => {
        const el = document.getElementById('textes');
        if (el !== bloc) {
            bloc = el;
            textes = el ? JSON.parse(el.textContent) : {};
        }
        return textes[cle] || cle;
    };

    const enregistrer = (langue) => { try { localStorage.setItem('site_lang', langue); } catch (e) { /* stockage bloqué */ } };
    const enregistree = () => { try { return localStorage.getItem('site_lang'); } catch (e) { return null; } };
    const adresseDe = (langue) => [...document.querySelectorAll('#lang-select option')].find((o) => o.value === langue)?.dataset.adresse;

    /** Même page dans une autre langue, en gardant l'ancre et les paramètres (sauf l'ancien ?lang=). */
    function vers(langue) {
        const adresse = adresseDe(langue);
        if (!adresse) return null;
        const url = new URL(adresse, location.origin);
        new URLSearchParams(location.search).forEach((v, k) => { if (k !== 'lang') url.searchParams.set(k, v); });
        url.hash = location.hash;
        return url.href;
    }

    // Anciens liens ?lang=de, puis accueil : qui a déjà choisi une langue la retrouve en revenant.
    // Seulement à l'arrivée sur le site, jamais d'après la langue du navigateur (les moteurs verraient une redirection).
    const actuelle = document.documentElement.lang.toUpperCase();
    const demandee = (new URLSearchParams(location.search).get('lang') || '').toUpperCase();
    const interne = document.referrer.startsWith(location.origin + '/');
    const voulue = demandee || (location.pathname === '/' && !interne ? enregistree() : '');
    if (voulue && voulue !== actuelle && vers(voulue)) location.replace(vers(voulue));

    function initialiser() {
        const menu = document.getElementById('lang-select');
        if (!menu) return;
        menu.value = document.documentElement.lang.toUpperCase();
        if (menu.dataset.pret) return;
        menu.dataset.pret = '1';
        menu.addEventListener('change', () => {
            enregistrer(menu.value);
            const adresse = vers(menu.value);
            if (adresse) location.href = adresse;
        });
    }
    document.addEventListener('astro:page-load', initialiser);
    // Retour en arrière : le navigateur peut réafficher la page avec l'ancien choix dans le menu.
    window.addEventListener('pageshow', initialiser);
})();
