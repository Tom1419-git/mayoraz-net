// media/js/toast.js
// Petite confirmation en bas de l'écran, une seule à la fois. À réserver aux actions
// dont le résultat ne se voit pas (adresse copiée), jamais à un changement déjà visible.
(() => {
    let timer;
    window.showToast = (message, duration = 2600) => {
        let el = document.getElementById('toast');
        if (!el) {
            el = document.createElement('p');
            el.id = 'toast';
            el.setAttribute('role', 'status');
            document.body.appendChild(el);
            el.getBoundingClientRect(); // l'état de départ doit être peint pour que l'apparition s'anime
        }
        el.textContent = message;
        el.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => el.classList.remove('show'), duration);
    };
})();
