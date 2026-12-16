// Menu déroulant « Projets » de la nav.
//
// Souris (desktop) : ouvre au survol, et ne se ferme qu'après un délai de grâce
// quand le pointeur quitte la zone. Une zone pont invisible (CSS) couvre l'espace
// entre le bouton et le menu, donc un trajet en diagonale ne le ferme plus.
// Clic sur le bouton : épingle le menu ouvert (ou le ferme s'il était épinglé).
// Clavier : Entrée/Espace/Flèche bas ouvrent et placent le focus sur le premier
// lien, flèches haut/bas/Début/Fin pour naviguer, Échap ferme et rend le focus.
// Tactile et menu burger (≤ 768 px) : simple bascule au toucher.
(function () {
    var CLOSE_DELAY = 280;   // ms de tolérance quand la souris sort
    var OPEN_DELAY = 40;     // évite l'ouverture au simple passage du curseur

    var mobile = window.matchMedia('(max-width: 768px)');
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

    function items(dd) { return Array.prototype.slice.call(dd.querySelectorAll('.nav-dropdown-menu a')); }

    function setOpen(dd, open) {
        clearTimeout(dd._openT); clearTimeout(dd._closeT);
        if (!open) dd._pinned = false;
        dd.classList.toggle('open', open);
        var btn = dd.querySelector('.nav-dropbtn');
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function closeAll(except) {
        document.querySelectorAll('.nav-dropdown.open').forEach(function (dd) { if (dd !== except) setOpen(dd, false); });
    }

    function wire(dd) {
        if (dd.dataset.ddWired) return;
        dd.dataset.ddWired = '1';
        var btn = dd.querySelector('.nav-dropbtn');
        var menu = dd.querySelector('.nav-dropdown-menu');
        if (!btn || !menu) return;
        if (!menu.id) menu.id = 'nav-projects-menu';
        btn.setAttribute('aria-controls', menu.id);
        btn.removeAttribute('aria-haspopup'); // motif « disclosure » : des liens, pas un menu applicatif

        var hoverMode = function () { return canHover.matches && !mobile.matches; };

        dd.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse' || !hoverMode()) return;
            clearTimeout(dd._closeT);
            if (dd.classList.contains('open')) return;
            dd._openT = setTimeout(function () { closeAll(dd); setOpen(dd, true); dd._openedByHover = Date.now(); }, OPEN_DELAY);
        });
        dd.addEventListener('pointerleave', function (e) {
            if (e.pointerType !== 'mouse' || !hoverMode()) return;
            clearTimeout(dd._openT);
            if (dd._pinned || dd.contains(document.activeElement) && dd._viaKeyboard) return;
            dd._closeT = setTimeout(function () { setOpen(dd, false); }, CLOSE_DELAY);
        });

        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var open = dd.classList.contains('open');
            // Ouvert par le survol à l'instant : le clic l'épingle au lieu de le refermer.
            if (open && hoverMode() && !dd._pinned && dd._openedByHover && Date.now() - dd._openedByHover < 1500) {
                dd._pinned = true;
                return;
            }
            if (open) { setOpen(dd, false); return; }
            closeAll(dd);
            setOpen(dd, true);
            dd._pinned = hoverMode();
        });

        btn.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown' || ((e.key === 'Enter' || e.key === ' ') && !dd.classList.contains('open'))) {
                e.preventDefault();
                dd._viaKeyboard = true;
                closeAll(dd); setOpen(dd, true); dd._pinned = true;
                var first = items(dd)[0]; if (first) first.focus();
            }
        });

        menu.addEventListener('keydown', function (e) {
            var list = items(dd), i = list.indexOf(document.activeElement);
            if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) btn.focus(); else list[i - 1].focus(); }
            else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
            else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
        });

        // Le focus sort du bloc (Tab) : on referme.
        dd.addEventListener('focusout', function (e) {
            if (e.relatedTarget && dd.contains(e.relatedTarget)) return;
            if (!e.relatedTarget && dd.matches(':hover')) return;
            dd._viaKeyboard = false;
            setOpen(dd, false);
        });

        // Un lien choisi : on ferme tout de suite (la page suivante arrive par transition).
        menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(dd, false); });
    }

    // Écouteurs globaux, posés une seule fois malgré les transitions de page.
    if (!window.__navDropdownGlobal) {
        window.__navDropdownGlobal = true;
        document.addEventListener('click', function (e) {
            document.querySelectorAll('.nav-dropdown.open').forEach(function (dd) { if (!dd.contains(e.target)) setOpen(dd, false); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') return;
            document.querySelectorAll('.nav-dropdown.open').forEach(function (dd) {
                var hadFocus = dd.contains(document.activeElement);
                setOpen(dd, false);
                if (hadFocus) { var b = dd.querySelector('.nav-dropbtn'); if (b) b.focus(); }
            });
        });
        document.addEventListener('astro:before-swap', function () { closeAll(); });
    }

    function init() { document.querySelectorAll('.nav-dropdown').forEach(wire); }
    document.addEventListener('astro:page-load', init);
    if (document.readyState !== 'loading') init();
})();
