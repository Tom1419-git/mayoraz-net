document.addEventListener('astro:page-load', () => {
        // Les boutons d'appel sont traités par /media/js/call.js, partagé avec
        // les pages de remerciement.

        // ── Chips génériques (budget + urgence) ──────────────────────────
        document.querySelectorAll('.chip-group').forEach(group => {
            const hidden = group.querySelector('input[type="hidden"]');
            const chips  = group.querySelectorAll('.chip');
            chips.forEach(chip => {
                chip.addEventListener('click', () => {
                    chips.forEach(c => { c.classList.remove('active'); c.setAttribute('aria-pressed', 'false'); });
                    chip.classList.add('active');
                    chip.setAttribute('aria-pressed', 'true');
                    if (hidden) hidden.value = chip.dataset.value;
                });
            });
        });

        // ── Détails facultatifs (téléphone, budget, fichier…) ─────────────
        const extraToggle = document.getElementById('toggle-extra');
        const extraBlock  = document.getElementById('form-extra');
        if (extraToggle && extraBlock) {
            const label      = document.getElementById('toggle-extra-label');
            const moreLabel  = label ? (label.dataset.i18n || label.textContent) : '';
            const lessLabel  = 'Masquer les détails';
            extraToggle.addEventListener('click', () => {
                const vaOuvrir = extraBlock.hidden;
                extraBlock.hidden = !vaOuvrir;
                extraToggle.setAttribute('aria-expanded', vaOuvrir ? 'true' : 'false');
                extraToggle.classList.toggle('open', vaOuvrir);
                if (label) {
                    const txt = vaOuvrir ? lessLabel : moreLabel;
                    label.textContent = window.t ? window.t(txt) : txt;
                }
            });
        }

        // ── Compteur de caractères ────────────────────────────────────────
        const textarea  = document.getElementById('message');
        const charCount = document.getElementById('char-count');
        if (textarea && charCount) {
            textarea.addEventListener('input', () => {
                const len = textarea.value.length;
                charCount.textContent = len;
                charCount.style.color = len > 2700 ? 'var(--danger)' : '';
            });
        }

        // ── Erreurs affichées dans la page plutôt qu'en alert() ────────────
        // Déclarées avant les gestionnaires de fichier : un fichier trop lourd
        // s'affiche au même endroit que les autres erreurs du formulaire.
        const errorBox = document.getElementById('form-error');
        function showFormError(message, withEmail) {
            const text = window.t ? window.t(message) : message;
            if (!errorBox) {
                alert(text);
                return;
            }
            // textContent + lien construit à la main : aucune injection HTML.
            errorBox.textContent = text;
            if (withEmail) {
                const link = document.createElement('a');
                link.href = 'mailto:contact@mayoraz-net.ch';
                link.textContent = ' contact@mayoraz-net.ch';
                errorBox.appendChild(link);
            }
            errorBox.hidden = false;
            errorBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        function hideFormError() {
            if (errorBox) errorBox.hidden = true;
        }

        // ── Fichier joint — plafond, affichage du nom + drag&drop ─────────
        const fileInput  = document.getElementById('attachment');
        const fileNameEl = document.getElementById('file-name');
        const fileLabel  = document.querySelector('.file-upload-label');
        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo
        let fileErrorShown = false;

        // Confort pour le visiteur uniquement : ce contrôle se contourne. Le vrai
        // filtre est le nœud « File Check » du workflow n8n, à garder aligné.
        const FILE_TYPES = {
            pdf:  [0x25, 0x50, 0x44, 0x46, 0x2d],
            jpg:  [0xff, 0xd8, 0xff],
            jpeg: [0xff, 0xd8, 0xff],
            png:  [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
            webp: [0x52, 0x49, 0x46, 0x46]
        };

        const rejectFile = (text) => {
            fileErrorShown = true;
            showFormError(text);
            if (fileInput) fileInput.value = '';
            if (fileNameEl) fileNameEl.textContent = '';
        };

        const checkFile = async (file) => {
            if (!file) {
                if (fileNameEl) fileNameEl.textContent = '';
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                const sizeMo = (file.size / 1024 / 1024).toFixed(1);
                const tpl = 'Fichier trop lourd ({taille} Mo). Maximum : 10 Mo.';
                rejectFile((window.t ? window.t(tpl) : tpl).replace('{taille}', sizeMo));
                return;
            }
            // L'extension et les premiers octets doivent concorder.
            const ext = (/\.([a-z0-9]+)$/i.exec(file.name) || [])[1];
            const key = ext ? ext.toLowerCase() : '';
            const magic = Object.hasOwn(FILE_TYPES, key) ? FILE_TYPES[key] : null;
            let valid = false;
            if (magic) {
                try {
                    const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
                    valid = magic.every((octet, i) => head[i] === octet);
                } catch (e) { valid = false; }
            }
            // Un autre fichier a pu être choisi pendant la lecture.
            if (fileInput && fileInput.files[0] !== file) return;
            if (!valid) {
                rejectFile('Fichier refusé. Formats acceptés : PDF, JPG, PNG ou WebP, sans contenu actif.');
                return;
            }
            // Le message de fichier disparaît dès qu'un fichier valide est choisi,
            // sans effacer une erreur d'envoi éventuelle.
            if (fileErrorShown) { hideFormError(); fileErrorShown = false; }
            if (fileNameEl) fileNameEl.textContent = '✓ ' + file.name + ' (' + (file.size / 1024 / 1024).toFixed(2) + ' Mo)';
        };

        if (fileInput) {
            fileInput.addEventListener('change', () => checkFile(fileInput.files[0]));
        }
        if (fileLabel) {
            fileLabel.addEventListener('dragover', e => { e.preventDefault(); fileLabel.classList.add('dragover'); });
            fileLabel.addEventListener('dragleave', () => fileLabel.classList.remove('dragover'));
            fileLabel.addEventListener('drop', e => {
                e.preventDefault();
                fileLabel.classList.remove('dragover');
                if (e.dataTransfer.files.length && fileInput) {
                    // Un seul fichier accepté, même si plusieurs sont déposés.
                    const one = new DataTransfer();
                    one.items.add(e.dataTransfer.files[0]);
                    fileInput.files = one.files;
                    checkFile(fileInput.files[0]);
                }
            });
        }

        // ── Soumission du formulaire ──────────────────────────────────────
        const contactForm = document.querySelector('.contact-form');
        if (!contactForm) return;

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            hideFormError();
            const turnstileInput = document.querySelector('[name="cf-turnstile-response"]');
            if (!turnstileInput || !turnstileInput.value) {
                // Widget pas encore rendu (chargement à la demande) : on le déclenche
                // et on laisse l'utilisateur revalider — pas d'envoi sans token.
                if (typeof window.loadTurnstile === 'function') window.loadTurnstile();
                showFormError('Veuillez valider le captcha avant d\'envoyer.');
                return;
            }
            const form      = this;
            const submitBtn = form.querySelector('button[type="submit"]');
            const origHTML  = submitBtn.innerHTML;
            // Un jeton Turnstile ne sert qu'une fois : après tout échec, il en faut un neuf,
            // sinon le renvoi serait refusé par la vérification anti-robot.
            const renewToken = () => {
                if (window.turnstile && typeof window.turnstile.reset === 'function') {
                    try { window.turnstile.reset(); } catch (e) {}
                }
            };
            submitBtn.innerHTML = '<svg class="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite;"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg> <span>' + (window.t ? window.t('Envoi en cours...') : 'Envoi en cours...') + '</span>';
            submitBtn.disabled  = true;
            submitBtn.style.opacity = '0.7';
            submitBtn.style.cursor = 'not-allowed';

            const formData = new FormData(form);
            formData.delete('cf-turnstile-response-empty');
            // Le token Turnstile part avec le formulaire : le webhook n8n le fait
            // vérifier par Cloudflare (siteverify) avant d'envoyer quoi que ce soit.

            // Supprimer la pièce jointe vide si l'utilisateur n'a rien sélectionné
            const fileInput = document.getElementById('attachment');
            if (fileInput && fileInput.files.length === 0) {
                formData.delete('attachment');
            }

            // On combine prénom + nom
            const prenom = (formData.get('prenom') || '').trim();
            const nom    = (formData.get('nom') || '').trim();
            formData.set('name', [prenom, nom].filter(Boolean).join(' '));
            formData.delete('prenom');
            formData.delete('nom');

            // Note: pour n8n on peut envoyer en FormData (multipart) si on a des fichiers joints !
            // On laisse donc fetch gérer le multipart tout seul.

            fetch('https://n8n.mayoraz-net.ch/webhook/contact-form', {
                method: 'POST',
                body: formData
            }).then(res => {
                if (res.ok) { window.location.href = '/contact/merci/'; }
                else {
                    renewToken();
                    if (res.status === 403) {
                        showFormError('Vérification anti-robot échouée. Attendez la nouvelle vérification et réessayez, ou écrivez-moi à', true);
                    } else if (res.status === 413 || res.status === 415) {
                        // Le serveur précise quand un vrai PDF est refusé pour son contenu.
                        res.text().catch(() => '').then(raison => rejectFile(raison.includes('PDF avec')
                            ? 'Ce PDF contient un script ou un fichier intégré. Réenregistrez-le avec « Imprimer en PDF », puis réessayez.'
                            : 'Fichier refusé. Formats acceptés : PDF, JPG, PNG ou WebP, sans contenu actif.'));
                    } else if (res.status === 400) {
                        showFormError('Vérifiez votre adresse e-mail et la longueur de vos réponses, ou écrivez-moi à', true);
                    } else if (res.status === 429) {
                        showFormError('Trop de messages envoyés depuis cet appareil. Réessayez plus tard, ou écrivez-moi à', true);
                    } else {
                        showFormError('L\'envoi n\'a pas abouti (erreur serveur). Réessayez ou écrivez-moi à', true);
                    }
                    submitBtn.innerHTML = origHTML;
                    submitBtn.disabled  = false;
                    submitBtn.style.opacity = '1';
                    submitBtn.style.cursor = 'pointer';
                }
            }).catch(() => {
                renewToken();
                showFormError('Connexion interrompue. Vérifiez votre réseau, ou écrivez-moi à', true);
                submitBtn.innerHTML = origHTML;
                submitBtn.disabled  = false;
                submitBtn.style.opacity = '1';
                submitBtn.style.cursor = 'pointer';
            });
        });
    });
