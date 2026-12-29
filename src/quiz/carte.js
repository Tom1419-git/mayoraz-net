// Carte de résultat à partager, dessinée dans le navigateur (1200 × 630). Rien n'est envoyé.
export function dessinerCarte({ titre, mode, score, sur, rang, pseudo, resultats, themes }) {
    const toile = document.createElement('canvas');
    toile.width = 1200;
    toile.height = 630;
    const c = toile.getContext('2d');
    const sans = "'Inter Variable', Inter, system-ui, sans-serif";
    const mono = "'JetBrains Mono Variable', 'JetBrains Mono', monospace";
    const ecrire = (txt, x, y, taille, couleur, { gras = 400, police = sans, max, droite } = {}) => {
        c.fillStyle = couleur;
        c.textAlign = droite ? 'right' : 'left';
        do c.font = `${gras} ${taille}px ${police}`; while (max && c.measureText(txt).width > max && --taille > 14);
        c.fillText(txt, x, y);
        return c.measureText(txt).width;
    };
    const [fond, trait, clair, gris, orange] = ['#0E1013', '#242A33', '#F3F5F8', '#9AA1AC', '#FF6A3D'];
    c.fillStyle = fond;
    c.fillRect(0, 0, 1200, 630);
    c.fillStyle = orange;
    c.fillRect(0, 0, 1200, 8);

    ecrire(`// ${titre}`, 64, 92, 30, orange, { police: mono });
    ecrire(mode, 64, 136, 28, gris, { max: 480 });
    const large = ecrire(String(score), 58, 330, 190, clair, { gras: 700 });
    ecrire(sur, 74 + large, 330, 30, gris, { max: 500 - large });
    ecrire(rang, 64, 408, 52, orange, { gras: 600, max: 480 });
    if (pseudo) ecrire(pseudo, 64, 458, 30, clair, { max: 480 });

    const pas = Math.min(48, 480 / resultats.length);
    resultats.forEach((r, i) => {
        c.fillStyle = r.juste === 1 ? '#4ED28A' : r.juste > 0 ? '#E5B454' : '#D8504F';
        c.fillRect(64 + i * pas, 496, pas - 6, 18);
    });
    ecrire('mayoraz-net.ch', 64, 574, 28, clair, { police: mono });

    c.fillStyle = trait;
    c.fillRect(600, 64, 1, 510);
    themes.forEach(([nom, part], i) => {
        const y = 92 + i * 62;
        ecrire(nom, 650, y, 26, clair, { max: 400 });
        ecrire(`${Math.round(part * 100)}%`, 1136, y, 24, gris, { police: mono, droite: true });
        c.fillStyle = trait;
        c.fillRect(650, y + 14, 486, 8);
        c.fillStyle = orange;
        c.fillRect(650, y + 14, 486 * part, 8);
    });
    return toile;
}
