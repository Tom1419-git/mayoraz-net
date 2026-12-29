// Ce que le quiz retient, sur cet appareil seulement : pseudo, réglage du chrono, questions vues, records, défi du jour.
import { VUES_MAX } from './moteur.js';

const CLE = 'quiz_tech';
const RECORDS_MAX = 5;
const vide = () => ({ v: 1, pseudo: '', chrono: true, vues: [], records: {}, themes: {}, defi: null });

export function lire() {
    try {
        const m = JSON.parse(localStorage.getItem(CLE));
        return m?.v === 1 ? { ...vide(), ...m } : vide();
    } catch { return vide(); }
}
/** Modifie la mémoire ; sans effet si le navigateur bloque le stockage. */
export function noter(changer) {
    const m = lire();
    changer(m);
    m.vues = m.vues.slice(-VUES_MAX);
    try { localStorage.setItem(CLE, JSON.stringify(m)); } catch { /* stockage bloqué */ }
    return m;
}
export function effacer() { try { localStorage.removeItem(CLE); } catch { /* stockage bloqué */ } }

/** Ajoute le score aux meilleurs du mode ; rend vrai si c'est un nouveau record. */
export function ajouterRecord(m, mode, score, date) {
    const l = (m.records[mode] ??= []);
    const record = l.length > 0 && score > l[0].s;
    l.push({ s: score, d: date });
    l.sort((a, b) => b.s - a.s);
    l.length = Math.min(l.length, RECORDS_MAX);
    return record;
}

/** Niveau par thème au fil des parties : les anciennes comptent de moins en moins. */
export function suivreThemes(m, themes) {
    for (const [t, x] of Object.entries(themes)) {
        const a = m.themes[t] ?? [0, 0, 0];
        m.themes[t] = [+(a[0] * 0.85 + x.obtenu).toFixed(2), +(a[1] * 0.85 + x.max).toFixed(2), a[2] + x.n];
    }
}
