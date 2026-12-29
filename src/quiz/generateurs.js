// Questions dont les valeurs changent à chaque partie. Chaque fonction reçoit un tirage `h`
// (voir hasard() dans moteur.js) et rend { v: valeurs à insérer dans les textes, puis
// b + m (bonne et mauvaises réponses) ou r (réponses acceptées, à écrire), et parfois code }.

const bin = (n, taille) => n.toString(2).padStart(taille, '0');
const ip = (n) => [24, 16, 8, 0].map((d) => Math.floor(n / 2 ** d) % 256).join('.');
const masque = (p) => ip(2 ** 32 - 2 ** (32 - p));

/** Trois mauvaises réponses différentes entre elles et de la bonne. */
function autres(h, b, propositions) {
    const uniques = [...new Set(propositions.map(String))].filter((x) => x !== String(b));
    return h.melanger(uniques).slice(0, 3);
}
const choix = (h, v, b, propositions) => ({ v, b: String(b), m: autres(h, b, propositions) });

export const GENERATEURS = {
    // Matériel
    octets(h) {
        const o = h.entier(3, 12);
        return { v: { o, b: o * 8 }, r: [String(o * 8)] };
    },
    binaire(h) {
        const d = h.entier(9, 31);
        return { v: { a: bin(d, 5), d, s: [16, 8, 4, 2, 1].filter((p) => d & p).join(' + ') }, r: [String(d)] };
    },
    raid1(h) {
        const t = h.parmi([2, 4, 6, 8, 12]);
        return choix(h, { t }, `${t} TB`, [`${t * 2} TB`, `${t / 2} TB`, `${t * 1.5} TB`]);
    },
    raid5(h) {
        const n = h.entier(3, 6);
        const t = h.parmi([2, 4, 8, 10]);
        return choix(h, { n, t, k: n - 1, c: (n - 1) * t }, `${(n - 1) * t} TB`, [`${n * t} TB`, `${(n - 2) * t} TB`, `${(n + 1) * t} TB`, `${(n * t) / 2} TB`]);
    },
    transfert(h) {
        const s = h.parmi([20, 40, 50, 80]);
        const d = h.parmi([100, 200, 400, 500]);
        const mo = (d / 8) * s; // taille exacte en mégaoctets
        return choix(h, { mo, d, s, bits: mo * 8 }, `${s} s`, [`${s / 8} s`, `${s * 8} s`, `${s * 2} s`, `${s / 2} s`]);
    },
    // Réseau
    hotes(h) {
        const p = h.entier(24, 29);
        const n = 2 ** (32 - p);
        return choix(h, { p, k: 32 - p, n, u: n - 2 }, n - 2, [n, n - 1, 2 * n - 2, n / 2 - 2]);
    },
    masque(h) {
        const p = h.parmi([16, 20, 22, 23, 25, 26, 27, 28]);
        return choix(h, { p, k: 32 - p }, masque(p), [masque(p - 1), masque(p + 1), masque(p + 2), masque(p - 2)]);
    },
    adresseReseau(h) {
        const p = h.parmi([26, 27, 28]);
        const pas = 2 ** (32 - p);
        const base = `192.168.${h.entier(1, 60)}.`;
        const reseau = pas * h.entier(1, 256 / pas - 2);
        const hote = reseau + h.entier(3, pas - 3);
        return choix(h, { a: base + hote, p, pas, n: base + reseau }, base + reseau, [`${base}0`, base + (reseau - pas || pas * 3), base + (reseau + pas), base + (reseau + pas - 1)]);
    },
    ipPrivee(h) {
        const o = () => h.entier(1, 250);
        const b = h.parmi([`10.${o()}.${o()}.${o()}`, `172.${h.entier(16, 31)}.${o()}.${o()}`, `192.168.${o()}.${o()}`]);
        return { v: { a: b }, b, m: h.melanger([`172.${h.entier(33, 60)}.${o()}.${o()}`, `192.${h.entier(170, 200)}.${o()}.${o()}`, `11.${o()}.${o()}.${o()}`]) };
    },
    // Sécurité
    pin(h) {
        const n = h.entier(3, 6);
        const f = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
        return choix(h, { n }, f(10 ** n), [f(10 ** (n - 1)), f(10 ** (n + 1)), f(n * 10), f(9 ** n)]);
    },
    cesar(h) {
        const mot = h.parmi(['LINUX', 'PIXEL', 'ROBOT', 'MODEM', 'LASER', 'RADAR', 'CACHE']);
        const k = h.entier(1, 4);
        const decale = (m, d) => [...m].map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + d + 26) % 26) + 65)).join('');
        return { v: { a: decale(mot, k), k, mot }, r: [mot] };
    },
    // Web
    rem(h) {
        const r = h.parmi([1.25, 1.5, 1.75, 2, 2.5, 3]);
        return choix(h, { r, p: r * 16 }, `${r * 16}px`, [`${r * 10}px`, `${r * 12}px`, `${r * 20}px`, `${r * 8}px`]);
    },
    couleur(h) {
        const [nom, hexa] = h.parmi([['r', '#E01010'], ['v', '#10C020'], ['b', '#1020E0'], ['j', '#F0E010']]);
        const f = '#E01010 #10C020 #1020E0 #F0E010'.split(' ').filter((x) => x !== hexa);
        return { v: { hexa }, pastille: nom, b: hexa, m: h.melanger(f) };
    },
    // Code
    modulo(h) {
        const b = h.entier(3, 9);
        const a = b * h.entier(2, 6) + h.entier(1, b - 1);
        return { v: { a, b, q: Math.floor(a / b), r: a % b }, r: [String(a % b)] };
    },
    boucle(h) {
        const debut = h.entier(1, 4);
        const fin = debut + h.entier(3, 5);
        let s = 0;
        for (let i = debut; i < fin; i++) s += i;
        const termes = Array.from({ length: fin - debut }, (_, i) => debut + i).join(' + ');
        return { v: { fin, termes, s }, code: ['s = 0', `for i in range(${debut}, ${fin}):`, '    s = s + i', 'print(s)'], r: [String(s)] };
    },
    booleen(h) {
        const [a, b, c] = [h.entier(0, 1), h.entier(0, 1), h.entier(0, 1)].map(Boolean);
        const py = (x) => (x ? 'True' : 'False');
        const r = (a || b) && !c;
        return { v: { g: py(a || b), d: py(!c), r: py(r) }, code: [`a = ${py(a)}`, `b = ${py(b)}`, `c = ${py(c)}`, 'print((a or b) and not c)'], b: py(r), m: [py(!r)] };
    },
    tranche(h) {
        const mot = h.parmi(['keyboard', 'algorithm', 'javascript', 'processor', 'bluetooth']);
        const i = h.entier(1, 3);
        const j = i + h.entier(3, 4);
        return { ...choix(h, { i, j, k: j - 1, b: mot.slice(i, j) }, mot.slice(i, j), [mot.slice(i, j + 1), mot.slice(i - 1, j - 1), mot.slice(i - 1, j), mot.slice(i + 1, j + 1)]), code: [`s = "${mot}"`, `print(s[${i}:${j}])`] };
    },
    recursif(h) {
        const n = h.entier(4, 6);
        const p = h.entier(2, 3);
        return { v: { n, p, r: n * p }, code: ['def f(n):', '    if n == 0:', '        return 0', `    return ${p} + f(n - 1)`, '', `print(f(${n}))`], r: [String(n * p)] };
    },
    // Linux
    chmod(h) {
        const [a, b, c] = [h.parmi([7, 6]), h.parmi([5, 4]), h.parmi([5, 4, 0])];
        const t = (n) => (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-');
        return { v: { d: t(a) + t(b) + t(c), o: `${a}${b}${c}`, a, b, c }, r: [`${a}${b}${c}`, `0${a}${b}${c}`] };
    },
    cron(h) {
        const hh = h.entier(1, 11);
        const mm = h.parmi([15, 20, 30, 45, 50]);
        const v = { t: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, l: `${mm} ${hh} * * *` };
        return { v, b: v.l, m: h.melanger([`${hh} ${mm} * * *`, `* * ${hh} ${mm} *`, `*/${mm} ${hh} * * *`]) };
    },
    // IA
    precision(h) {
        const tot = h.parmi([20, 40, 50]);
        const p = h.parmi([60, 70, 80, 90]);
        const vrai = (tot * p) / 100;
        return choix(h, { tot, vrai, p, faux: tot - vrai }, `${p}%`, [`${100 - p}%`, `${p - 15}%`, `${p + 5}%`, `${p / 2}%`]);
    },
    neurone(h) {
        const [x, y] = [h.entier(1, 4), h.entier(1, 4)];
        const [a, b, c] = [h.entier(2, 5), h.entier(2, 4), h.entier(1, 5)];
        return { v: { x, y, a, b, c, s: x * a + y * b + c }, r: [String(x * a + y * b + c)] };
    },
    // Culture
    ascii(h) {
        const k = h.entier(3, 20);
        const l = (i) => String.fromCharCode(65 + i);
        return choix(h, { n: 65 + k, k, l: l(k) }, l(k), [l(k - 1), l(k + 1), l(k + 2), l(k - 2)]);
    },
    hexa(h) {
        const g = h.entier(1, 4);
        const d = h.entier(10, 15);
        const n = g * 16 + d;
        return { v: { a: n.toString(16).toUpperCase(), g, d, l: d.toString(16).toUpperCase(), n }, r: [String(n)] };
    },
};
