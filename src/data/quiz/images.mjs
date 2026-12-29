// Dessins du quiz, faits pour ce site. Traits en currentColor (clair et sombre), classe « a » = couleur d'accent.
const svg = (dessin, l = 320, h = 160) => `<svg viewBox="0 0 ${l} ${h}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${dessin}</svg>`;
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const txt = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="t ${c}" text-anchor="middle">${t}</text>`;
const boite = (x, y, l, h, t = '', c = '') => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="4" class="${c}"/>${t && txt(x + l / 2, y + h / 2 + 5, t)}`;
const rond = (x, y, r = 9, c = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const fleche = (x1, y1, x2, y2, c = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (d) => `${(x2 - 9 * Math.cos(a + d)).toFixed(1)} ${(y2 - 9 * Math.sin(a + d)).toFixed(1)}`;
    return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(0.5)}L${x2} ${y2}L${p(-0.5)}" class="${c}"/>`;
};
const cle = (x, y) => `<g class="a">${rond(x, y, 7)}<path d="M${x + 7} ${y}h22m-6 0v7m-7 -7v5"/></g>`;

export default {
    // Matériel
    usbc: svg('<rect x="70" y="52" width="180" height="56" rx="28"/><rect x="84" y="64" width="152" height="32" rx="16"/><rect x="104" y="75" width="112" height="10" rx="2"/>' + serie(10, (i) => `<path d="M${111 + i * 11} 75v10" class="a"/>`)),
    vga: svg('<path d="M82 46h156a12 12 0 0 1 12 14l-9 42a12 12 0 0 1-12 10H91a12 12 0 0 1-12-10L70 60a12 12 0 0 1 12-14z"/>' + serie(3, (r) => serie(5, (i) => rond(108 + i * 26 - (r === 1 ? 13 : 0) + (r === 1 ? 4 : 0), 62 + r * 17, 4, 'a'))) + rond(40, 80, 9) + rond(280, 80, 9)),
    ram: svg('<path d="M30 48h260v52h-8v12H170v-8h-8v8H38v-12h-8z"/>' + serie(8, (i) => `<rect x="${44 + i * 30}" y="58" width="20" height="26" rx="2"/>`) + serie(28, (i) => `<path d="M${46 + i * 8.4} 100v8" class="a"/>`)),
    m2: svg('<path d="M40 56h232v16a8 8 0 0 0 0 16v16H40z"/><path d="M40 92h-0"/>' + serie(9, (i) => `<path d="M44 ${60 + i * 5}h10" class="a"/>`) + '<path d="M40 86h16v6H40" /><rect x="72" y="64" width="44" height="32" rx="2"/><rect x="128" y="64" width="56" height="32" rx="2"/><rect x="196" y="64" width="56" height="32" rx="2"/>'),
    // Réseau
    rj45: svg('<path d="M100 40h120v84H100z"/><path d="M116 60h88v52h-22v12h-44v-12h-22z"/>' + serie(8, (i) => `<path d="M${125 + i * 10} 60v18" class="a"/>`)),
    etoile: svg([[60, 40], [60, 120], [160, 18], [160, 142], [260, 40], [260, 120]].map(([x, y]) => `<path d="M160 80L${x} ${y}"/>` + `<circle cx="${x}" cy="${y}" r="11" class="f"/>`).join('') + '<rect x="136" y="64" width="48" height="32" rx="4" class="f a"/>'),
    nat: svg(serie(3, (i) => boite(14, 16 + i * 46, 86, 32, `10.0.0.${i + 2}`) + `<path d="M100 ${32 + i * 46}L138 78"/>`) + '<rect x="138" y="56" width="50" height="44" rx="4" class="a"/>' + txt(163, 84, '?', 'a') + fleche(188, 78, 212, 78) + boite(212, 62, 96, 32, '203.0.113.7')),
    // Sécurité
    adresse: svg('<rect x="10" y="50" width="400" height="44" rx="22"/><path d="M28 72h12v10H28zM30 72v-4a4 4 0 0 1 8 0v4"/><text x="50" y="77" class="t g">https://www.ma-banque.ch.compte-verif.net/login</text>', 420, 140),
    symetrique: svg(boite(14, 60, 66, 40, 'ABC') + fleche(80, 80, 124, 80) + boite(126, 60, 68, 40, '#x9?') + fleche(194, 80, 238, 80) + boite(240, 60, 66, 40, 'ABC') + cle(88, 40) + cle(204, 40)),
    mitm: svg(rond(40, 110, 16) + rond(280, 110, 16) + '<circle cx="160" cy="44" r="16" class="a"/>' + txt(40, 115, 'A') + txt(280, 115, 'B') + txt(160, 49, 'C', 'a') + fleche(58, 100, 142, 54, 'a') + fleche(178, 54, 262, 100, 'a') + '<path d="M62 116h196" stroke-dasharray="5 7"/>'),
    // Web
    boite: svg('<rect x="40" y="8" width="240" height="144" stroke-dasharray="5 6"/><rect x="66" y="26" width="188" height="108" stroke-width="5"/><path d="M69 29h182v102H69zM100 52v56h120V52z" fill="currentColor" fill-rule="evenodd" stroke="none" class="p"/><rect x="100" y="52" width="120" height="56" class="f"/>' + txt(160, 85, 'Hello')),
    flex: svg('<rect x="16" y="50" width="288" height="60" rx="4" stroke-dasharray="5 6"/>' + [16, 132, 248].map((x) => `<rect x="${x}" y="58" width="56" height="44" rx="3" class="p a"/>`).join('')),
    url: svg('<text x="210" y="66" text-anchor="middle" class="t g">https://<tspan class="a s">blog</tspan>.example.com/article?id=7</text><path d="M107 82h34" class="a" stroke-width="4"/>', 420, 120),
    // Code
    pile: svg(serie(4, (i) => boite(110, 114 - i * 26, 100, 22, 'ABCD'[i], i === 3 ? 'a' : '')) + fleche(50, 40, 104, 40, 'a') + fleche(216, 40, 270, 40, 'a') + '<path d="M100 30v112h120V30"/>'),
    boucle: svg(rond(160, 14, 6, 'a') + fleche(160, 20, 160, 40) + '<path d="M160 40l46 26-46 26-46-26z"/>' + txt(160, 71, 'i &lt; 5') + fleche(160, 92, 160, 116) + boite(120, 116, 80, 32, 'i = i + 1', 'a') + '<path d="M120 132H70V66"/>' + fleche(70, 66, 112, 66) + fleche(206, 66, 270, 66)),
    arbre: svg('<path d="M160 26L96 72M160 26l64 46M96 72l-34 50M96 72l34 50M224 72l34 50"/>' + [[160, 26, 8], [96, 72, 3], [224, 72, 12], [62, 122, 1], [130, 122, 5], [258, 122, 15]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="16" class="f"/>${txt(x, y + 5, n)}`).join('')),
    // Linux
    raid0: svg([60, 190].map((x, k) => `<path d="M${x} 34v96a35 10 0 0 0 70 0V34"/><ellipse cx="${x + 35}" cy="34" rx="35" ry="10"/>` + serie(3, (i) => txt(x + 35, 66 + i * 26, `A${i * 2 + k + 1}`, 'a'))).join('')),
    raid1: svg([60, 190].map((x) => `<path d="M${x} 34v96a35 10 0 0 0 70 0V34"/><ellipse cx="${x + 35}" cy="34" rx="35" ry="10"/>` + serie(3, (i) => txt(x + 35, 66 + i * 26, `A${i + 1}`, 'a'))).join('')),
    conteneur: svg(serie(3, (i) => boite(20 + i * 96, 14, 88, 40, `app ${i + 1}`, 'a')) + boite(20, 62, 280, 26, '?') + boite(20, 94, 280, 26, 'OS (kernel)') + boite(20, 126, 280, 26, 'CPU · RAM')),
    // IA
    neurones: svg([40, 80, 120].map((y) => [28, 60, 100, 132].map((z) => `<path d="M70 ${y}L160 ${z}" class="l"/>`).join('')).join('') + [28, 60, 100, 132].map((z) => [60, 100].map((y) => `<path d="M160 ${z}L250 ${y}" class="l"/>`).join('')).join('') + [40, 80, 120].map((y) => rond(70, y, 9, 'f')).join('') + [28, 60, 100, 132].map((y) => rond(160, y, 9, 'f a')).join('') + [60, 100].map((y) => rond(250, y, 9, 'f')).join('')),
    surapprentissage: svg('<path d="M40 10v130h260"/><path d="M50 30c40 70 90 92 240 98" stroke-dasharray="6 6"/><path d="M50 24c36 66 70 78 110 74s80-22 130-66" class="a"/><path d="M168 20v118" class="l"/>' + txt(270, 118, 'A') + txt(272, 30, 'B', 'a')),
    groupes: svg('<path d="M30 10v135h270"/>' + [[70, 40], [84, 56], [64, 60], [92, 36], [80, 72]].map(([x, y]) => rond(x, y, 5)).join('') + [[190, 100], [206, 116], [180, 120], [214, 98], [196, 84]].map(([x, y]) => rond(x, y, 5)).join('') + [[250, 36], [266, 50], [240, 54], [274, 32], [256, 68]].map(([x, y]) => rond(x, y, 5)).join('') + ['78 54 32 34', '198 104 36 32', '257 48 32 32'].map((e) => { const [x, y, a, b] = e.split(' '); return `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" stroke-dasharray="4 6" class="a"/>`; }).join('')),
    // Culture
    disquette: svg('<path d="M100 20h108l12 12v108H100z"/><rect x="126" y="20" width="66" height="40"/><rect x="168" y="26" width="14" height="28" class="a"/><rect x="114" y="78" width="92" height="62"/><path d="M126 94h68M126 108h68M126 122h40" class="l"/>'),
    planeur: svg(serie(4, (i) => `<path d="M${100 + i * 40} 20v120M100 ${20 + i * 40}h120" class="l"/>`) + [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].map(([x, y]) => `<circle cx="${120 + x * 40}" cy="${40 + y * 40}" r="13" class="p a"/>`).join('')),
    et: svg('<path d="M110 40h50a40 40 0 0 1 0 80h-50z"/><path d="M50 60h60M50 100h60M200 80h60"/>' + txt(38, 65, '1') + txt(38, 105, '0') + txt(276, 85, '?', 'a')),
};
