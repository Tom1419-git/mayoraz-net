// media/js/lang.js

// --- Chargement paresseux du dictionnaire EN (~145KB) ---
// Le site est en français par défaut : en.js n'est injecté que si un
// visiteur utilise (ou choisit) l'anglais. Une fois chargé, le binding
// global `frToEn` persiste pour toute la session (View Transitions OK).
let enDictPromise = null;

function loadEnDict() {
    if (typeof frToEn !== 'undefined') return Promise.resolve();
    if (!enDictPromise) {
        enDictPromise = new Promise((resolve, reject) => {
            const themeScript = document.querySelector('script[src*="/media/js/theme.js"]');
            const version = themeScript ? themeScript.src.split('?')[1] : '';
            const s = document.createElement('script');
            s.src = '/media/locales/en.js' + (version ? '?' + version : '');
            s.onload = resolve;
            s.onerror = () => { enDictPromise = null; reject(new Error('Dictionnaire EN introuvable')); };
            document.head.appendChild(s);
        });
    }
    return enDictPromise;
}

// Allemand et italien : petits dictionnaires (menu, pied de page, formulaire de contact).
const autresDicos = {};
async function loadDict(lang) {
    if (lang === 'EN') {
        await loadEnDict();
        return frToEn;
    }
    if (!autresDicos[lang]) {
        const res = await fetch('/media/locales/' + lang.toLowerCase() + '.json');
        if (!res.ok) throw new Error('Dictionnaire ' + lang + ' introuvable');
        autresDicos[lang] = await res.json();
    }
    return autresDicos[lang];
}

// La page d'offre a une vraie adresse par langue : depuis une page traduite, les liens y mènent.
const OFFRE_FR = '/creation-site-internet/';
const OFFRE = { EN: '/en/web-design-lausanne/', DE: '/de/website-erstellen-lassen/', IT: '/it/creazione-siti-web/' };

document.addEventListener('astro:page-load', () => {
    const langSelects = document.querySelectorAll('.lang-select');
    if (langSelects.length === 0) return;

    // Page écrite dans une langue précise : elle garde sa langue, quel que soit le choix enregistré.
    const languePage = document.documentElement.dataset.languePage;
    const langues = [...langSelects[0].options].map((o) => o.value);

    // --- Auto-detect browser language for first-time visitors ---
    function detectBrowserLang() {
        // Lien venant d'une page d'offre traduite (?lang=de) : ce choix est gardé pour la suite.
        const voulue = (new URLSearchParams(location.search).get('lang') || '').toUpperCase();
        if (langues.includes(voulue)) {
            localStorage.setItem('site_lang', voulue);
            return voulue;
        }
        const saved = localStorage.getItem('site_lang');
        // Allemand et italien n'existent que sur quelques pages : ailleurs, le français d'origine.
        if (saved) return langues.includes(saved) ? saved : 'FR';

        const nav = (navigator.language || navigator.userLanguage || 'fr').toLowerCase();
        if (nav.startsWith('en')) return 'EN';
        return 'FR'; // default
    }

    const hadSavedLang = !!localStorage.getItem('site_lang');
    let currentLang = languePage || detectBrowserLang();
    // Persist immediately so next page load is consistent
    if (!languePage && !localStorage.getItem('site_lang')) {
        localStorage.setItem('site_lang', currentLang);
    }

    // --- window.t() : textes affichés par les scripts (quiz, formulaire, badges) ---
    let dict = null;
    window.t = (key) => (dict && dict[key]) || key; // à défaut, le français (la clé)

    async function applyLanguage(lang) {
        currentLang = lang;
        if (lang === 'FR') {
            dict = null;
            document.documentElement.lang = 'fr';
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = key;
                } else if (el.tagName === 'IMG') {
                    el.alt = key;
                } else {
                    el.textContent = key;
                }
            });
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                el.placeholder = el.getAttribute('data-i18n-placeholder');
            });
            document.querySelectorAll('[data-i18n-aria]').forEach(el => {
                el.setAttribute('aria-label', el.getAttribute('data-i18n-aria'));
            });
            document.dispatchEvent(new Event('languageChanged'));
            return;
        }

        try {
            dict = await loadDict(lang);
        } catch (e) {
            console.error(e.message);
            return;
        }

        document.documentElement.lang = lang.toLowerCase();

        // Titre de l'onglet (en français, il revient avec le rechargement de la page)
        if (dict[document.title]) document.title = dict[document.title];

        // Textes simples
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const val = dict[key];
            if (val) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = val;
                } else if (el.tagName === 'IMG') {
                    el.alt = val;
                } else {
                    el.textContent = val;
                }
            }
        });

        // HTML complexe
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            if (dict[key]) el.innerHTML = dict[key];
        });

        // ARIA labels
        document.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria');
            if (dict[key]) el.setAttribute('aria-label', dict[key]);
        });

        // Placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (dict[key]) el.setAttribute('placeholder', dict[key]);
        });

        document.querySelectorAll('.home-ask a, .footer-nav a, .site-ask a, .ap-links a').forEach((a) => {
            const href = a.getAttribute('href');
            if (href === OFFRE_FR || Object.values(OFFRE).includes(href)) a.setAttribute('href', OFFRE[lang]);
        });

        document.dispatchEvent(new Event('languageChanged'));
    }

    // Initialiser les sélecteurs
    langSelects.forEach(select => {
        select.value = currentLang;
    });

    // Appliquer la langue détectée/sauvegardée. Une langue seulement *détectée*
    // (visiteur anglophone sans préférence enregistrée) attend l'inactivité du
    // navigateur : le dictionnaire EN pèse 169 Ko et n'a pas à retarder le
    // premier rendu. Une préférence enregistrée s'applique tout de suite, et le
    // français est le HTML d'origine, donc rien à faire.
    if (languePage || hadSavedLang || currentLang === 'FR') {
        applyLanguage(currentLang);
    } else {
        const whenIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 600));
        whenIdle(() => applyLanguage(currentLang), { timeout: 2500 });
    }

    // Écouter les changements manuels de langue
    langSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            currentLang = e.target.value;
            localStorage.setItem('site_lang', currentLang);

            const adresse = e.target.selectedOptions[0].dataset.adresse;
            if (adresse) {
                location.href = adresse;
                return;
            }
            // Un ?lang= resté dans l'adresse l'emporterait au rechargement suivant.
            const url = new URL(location.href);
            if (url.searchParams.has('lang')) {
                url.searchParams.delete('lang');
                history.replaceState(history.state, '', url);
            }

            if (currentLang === 'FR') {
                // Recharger pour restaurer parfaitement le HTML français
                location.reload();
            } else {
                applyLanguage(currentLang);
            }

            // Sync tous les sélecteurs (si plusieurs sur la page)
            langSelects.forEach(s => s.value = currentLang);
        });
    });
});
