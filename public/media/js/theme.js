// media/js/theme.js

// Thème effectif : choix manuel (data-theme) sinon réglage de l'appareil.
function currentTheme() {
    const forced = document.documentElement.dataset.theme;
    if (forced === 'light' || forced === 'dark') return forced;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

document.addEventListener('astro:page-load', () => {
    // 0. Bouton clair/sombre. Si le choix revient au réglage de l'appareil,
    //    on oublie la préférence : le site suit à nouveau le système.
    const themeSwitch = document.getElementById('theme-switch');
    if (themeSwitch) {
        themeSwitch.addEventListener('click', () => {
            const next = currentTheme() === 'dark' ? 'light' : 'dark';
            const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            if (next === system) {
                localStorage.removeItem('theme');
                delete document.documentElement.dataset.theme;
            } else {
                localStorage.setItem('theme', next);
                document.documentElement.dataset.theme = next;
            }
        });
    }

    // 1. Grafana : l'embed suit le thème du site.
    document.querySelectorAll('iframe').forEach(iframe => {
        if (iframe.src.includes('grafana') && iframe.src.includes('theme=')) {
            iframe.src = iframe.src.replace(/theme=[^&]+/, 'theme=' + currentTheme());
        }
    });

    // 2. Scroll Reveal Animations
    const reveals = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, {
        root: null,
        threshold: 0.1, // Trigger when 10% of the element is visible
        rootMargin: "0px 0px -50px 0px"
    });

    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });

    // 3. Skill Bars Animation
    const skillBars = document.querySelectorAll('.skill-progress');
    const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                bar.style.width = bar.getAttribute('data-width');
                observer.unobserve(bar);
            }
        });
    }, { threshold: 0.5 });

    skillBars.forEach(bar => {
        skillObserver.observe(bar);
    });

    // 4. Mobile Navigation Menu (Burger)
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('nav-links');
    const navOverlay = document.getElementById('nav-overlay');

    // 4b. Dropdown "Projets" (clic/tactile ; le hover est géré en CSS desktop)
    document.querySelectorAll('.nav-dropdown').forEach(dd => {
        const btn = dd.querySelector('.nav-dropbtn');
        if (!btn) return;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dd.classList.toggle('open');
            btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });
    document.addEventListener('click', (e) => {
        document.querySelectorAll('.nav-dropdown.open').forEach(dd => {
            if (!dd.contains(e.target)) {
                dd.classList.remove('open');
                const b = dd.querySelector('.nav-dropbtn');
                if (b) b.setAttribute('aria-expanded', 'false');
            }
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.nav-dropdown.open').forEach(dd => {
                dd.classList.remove('open');
                const b = dd.querySelector('.nav-dropbtn');
                if (b) b.setAttribute('aria-expanded', 'false');
            });
        }
    });

    if (burger && navLinks && navOverlay) {
        // État exposé aux lecteurs d'écran : le bouton annonce s'il ouvre ou ferme.
        function setMenuState(open) {
            burger.classList.toggle('active', open);
            navLinks.classList.toggle('active', open);
            navOverlay.classList.toggle('active', open);
            document.body.classList.toggle('menu-open', open);
            burger.setAttribute('aria-expanded', open ? 'true' : 'false');
            burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
        }

        function toggleMenu() {
            setMenuState(!navLinks.classList.contains('active'));
        }

        burger.addEventListener('click', toggleMenu);
        navOverlay.addEventListener('click', toggleMenu);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                setMenuState(false);
                burger.focus();
            }
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenuState(false));
        });
    }

    // 5. Back to Top Button
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            backToTopBtn.style.display = window.scrollY > 500 ? 'flex' : 'none';
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 6. Active Nav Link Highlight
    document.querySelectorAll('.main-nav a').forEach(link => {
        // Match link href with current URL path, stripping host/trailing slash for robust comparison
        const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\/$/, "");
        const currentPath = window.location.pathname.replace(/\/$/, "");
        
        if (linkPath === currentPath) {
            link.classList.add('active');
        }
    });

    // 7. Page Loader Fade-Out
    const loader = document.getElementById('loader');
    if (loader) {
        const fadeOutLoader = () => {
            setTimeout(() => {
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.style.display = 'none';
                }, 300);
            }, 500);
        };
        
        if (document.readyState === 'complete') {
            fadeOutLoader();
        } else {
            window.addEventListener('load', fadeOutLoader);
        }
    }
});

// Widget de Statut Uptime Kuma : géré uniquement par status.js (sonde
// d'image sans CORS) — le doublon ici causait des courses d'écriture.

// Copier l'email au clic tout en gardant l'ouverture de l'app de messagerie
document.addEventListener('astro:page-load', () => {
    document.querySelectorAll('a[href^="mailto:"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const email = this.getAttribute('href').replace('mailto:', '');
            navigator.clipboard.writeText(email).then(() => {
                if (typeof showToast === 'function') {
                    let msg = document.documentElement.lang === 'en' ? 'Email copied to clipboard!' : (document.documentElement.lang === 'de' ? 'E-Mail in die Zwischenablage kopiert!' : 'Email copié dans le presse-papier !');
                    showToast(msg, 'success');
                }
            });
            // On ne fait pas e.preventDefault() pour que l'app mail s'ouvre normalement !
        });
    });
});