// Coupures de ligne propres, dans toutes les langues : pas de « ? » ni de petit mot seul sur une ligne.
// Appliqué à dist/ après la construction ; les textes sources et les clés de traduction ne changent pas.
// Complété par text-wrap (balance, pretty) dans main.css.

const NB = '\u00a0';
const IGNORER = /^(script|style|pre|code|textarea|title|option|svg|head)$/;
const EN_LIGNE = /^(a|abbr|b|br|cite|em|i|kbd|mark|small|span|strong|sub|sup|time|code)$/;

const lier = (t) => t
    .replace(/[ \n]+([?!:;»→↗↓↑·–—])/g, `${NB}$1`)
    .replace(/«[ \n]+/g, `«${NB}`)
    .replace(/(\d)[ \n]+(CHF|heures|Go|MT\/s|%)/g, `$1${NB}$2`)
    .replace(/CHF[ \n]+(\d)/g, `CHF${NB}$1`)
    .replace(/(\d)[ \n]+(\d{3})(?!\d)/g, `$1${NB}$2`);

/** Garde au moins 12 caractères ensemble à la fin d'un bloc, sans créer de groupe de plus de 24. */
const finir = (t) => {
    const [, corps, blanc] = t.match(/^([\s\S]*?)(\s*)$/);
    const mots = corps.split(/[ \n]+/);
    let fin = mots.pop();
    while (mots.length > 1 && fin.length < 12 && fin.length + mots.at(-1).length < 24) fin = `${mots.pop()}${NB}${fin}`;
    return `${mots.join(' ')} ${fin}${blanc}`;
};

/** Un court morceau de code reste entier, avec la parenthèse ou la ponctuation qui le touche. */
const lierCode = (h) => h.replace(/(\(?)(<code>([^<]{1,28})<\/code>)([),.;:!?]*)/g, (tout, avant, code, contenu, apres) =>
    (contenu.length <= 16 || avant || apres ? `<span class="nb">${avant}${code}${apres}</span>` : tout))
    // Option de commande dans un code plus long : « -a » ne se coupe pas après son tiret.
    .replace(/<code>[^<]{17,}<\/code>/g, (code) => code.replace(/(?<=\s)--?[a-zA-Z]{1,12}\b/g, '<span class="nb">$&</span>'))
    // Adresse e-mail entière, avec la virgule ou le point qui suit.
    .replace(/<a href="mailto:[^"]*"[^>]*>[^<]*<\/a>(?:<!--\/email_off-->)?[.,]?/g, '<span class="nb">$&</span>');

export function typographie(html) {
    const debut = html.indexOf('<body');
    if (debut < 0) return html;
    const morceaux = lierCode(html.slice(debut)).split(/(<!--[\s\S]*?-->|<[^>]+>)/);
    let saut = null;
    let niveau = 0;
    for (let i = 0; i < morceaux.length; i++) {
        const m = morceaux[i];
        if (i % 2) {
            const nom = m.match(/^<\/?([a-z][a-z0-9-]*)/i)?.[1].toLowerCase();
            if (!nom) continue;
            const ferme = m.startsWith('</');
            if (saut) {
                if (nom === saut) niveau += ferme ? -1 : 1;
                if (niveau === 0) saut = null;
            } else if (!ferme && IGNORER.test(nom) && !m.endsWith('/>')) { saut = nom; niveau = 1; }
            continue;
        }
        if (saut || !m.trim()) continue;
        let t = lier(m);
        // Fin de bloc : la prochaine balise qui n'est pas en ligne ferme un bloc, sans autre texte avant.
        let j = i + 1;
        while (j < morceaux.length && ((j % 2 && EN_LIGNE.test(morceaux[j].match(/^<\/([a-z0-9-]+)/i)?.[1] ?? '')) || (!(j % 2) && !morceaux[j].trim()) || morceaux[j].startsWith('<!--'))) j++;
        if (/^<\//.test(morceaux[j] ?? '') && t.trim().split(/\s+/).length >= 4) {
            t = finir(t);
            // Fin très courte juste après un lien ou un mot en gras : elle le suit.
        } else if (/^<\//.test(morceaux[j] ?? '') && t.trim().length < 12 && /^<\//.test(morceaux[i - 1] ?? '') && EN_LIGNE.test(morceaux[i - 1].slice(2, -1))) t = t.replace(/[ \n]+(?=\S)/g, NB);
        // Point final juste après un lien : ce sont les derniers mots du lien qu'il faut garder ensemble.
        if (/^[.,;:!?)]+\s*$/.test(t) && i >= 2 && morceaux[i - 2].trim().split(/\s+/).length >= 2) morceaux[i - 2] = morceaux[i - 2].replace(/[ \n]+(?=\S+\s*$)/, NB).replace(/[ \n]+(?=\S{1,10}\s*$)/, NB);
        // Le nom du site et les sigles (AES-256-GCM) ne se coupent pas à leur tiret.
        morceaux[i] = t.replace(/(?<![@.\w])mayoraz-net\.ch(?![\w/])|(?<=^|[\s\u00a0])--?[a-z]{1,12}\b|\bup-to-date\b|\(?\b[A-Z]{2,5}-(?:[A-Z0-9]{1,4}-?)+\b\)?/g, '<span class="nb">$&</span>');
    }
    return html.slice(0, debut) + morceaux.join('');
}
