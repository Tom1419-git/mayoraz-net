"use strict";
// Le serveur d'Infracarnet, refait en mémoire. Suit coeur.py et web.py : à relire quand ils changent.
// Les phrases françaises passent par T : construire.py y joint leur traduction (DEMO_TEXTES).
(() => {
  const T = (s, v = {}) => (DEMO_TEXTES[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  // Le carnet d'exemple vit le 16 mars 2026 : la démo s'ouvre ce matin-là, puis l'heure avance.
  const Vraie = Date, ecart = new Vraie(2026, 2, 16, 9, 41).getTime() - Vraie.now();
  window.Date = class extends Vraie {
    constructor(...a) { if (a.length) super(...a); else super(Vraie.now() + ecart); }
    static now() { return Vraie.now() + ecart; }
  };
  Demo.erreur = (t) => ({ erreur: t });
  const non = (t, code) => { throw new Demo.Refus(t, code); };

  const CLES = { name: "nom", summary: "resume", icon: "icone", access: "acces", links: "liens", backup: "sauvegarde", stopped: "arret", order: "ordre" };
  const simple = (s) => String(s || "").normalize("NFD").replace(/[^\x00-\x7f]/g, "").toLowerCase();
  const slug = (s) => simple(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/, "") || "note";
  const uneLigne = (s, n = 400) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
  const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
  const compact = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const heure = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  function decouper(t) {
    t = t.replace(/\r\n/g, "\n"); const meta = {}; let corps = t;
    const fin = t.startsWith("---\n") ? t.indexOf("\n---", 3) : -1;
    if (fin >= 0) {
      const reste = t.slice(fin + 4), nl = reste.indexOf("\n");
      corps = nl < 0 ? "" : reste.slice(nl + 1);
      for (const l of t.slice(4, Math.max(4, fin)).split("\n")) {
        const p = l.indexOf(":"); if (p < 0) continue;
        let k = l.slice(0, p).trim(); const v = l.slice(p + 1).trim();
        k = Object.hasOwn(CLES, k) ? CLES[k] : k;
        if (v || !(k in meta)) meta[k] = v;
      }
    }
    return [meta, corps.trim()];
  }
  // Le filtre à secrets, réduit aux formes courantes de masque.py.
  const MOT = "[A-Za-z0-9_.-]*(?:token|secret|passw(?:or)?d|passphrase|mots?[_-]de[_-]passe|mdp|pwd|api[_-]?key|apikey|private[_-]?key|credential|jwt)[A-Za-z0-9_-]*";
  function masquer(t) {
    const m = T("[masqué]");
    return String(t || "")
      .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, m)
      .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}(?:\.[A-Za-z0-9_-]+)?/g, m)
      .replace(/\b(?:gh[pousr]_|github_pat_|sk-|xox[bap]-|AKIA|AIza|glpat-)[A-Za-z0-9_-]{12,}/g, m)
      .replace(/(?<![0-9a-f])[0-9a-f]{32,}(?![0-9a-f])/gi, m)
      .replace(/\b((?:mots? de passe|mdp|password|passphrase|code PIN|PIN)\b[^.\n:=]{0,40}[:=][ \t]*[`*«"]*[ \t]*)([^\s`*«»",;()]{4,})/gi, (x, a, v) => (/^[/~$h[{<#-]/.test(v) || v.includes("/") || !/[\d!@#%&?$^+]/.test(v) ? x : a + m))
      .replace(new RegExp(`(["'\`]?\\b${MOT}["'\`]?\\s*[=:]\\s*["'\`]?)([A-Za-z0-9+/_\\-.!@#%^&*~=]{8,})`, "gi"), (x, a, v) => (/^(?:\/|http|os\.)/.test(v) || /^(?:[a-z_.-]+|[A-Z_]+)$/.test(v) ? x : a + m));
  }

  const { config, regles, fiches: F, journal: J, taches } = structuredClone(DEMO_CARNET);
  let connecte = true;
  const etats = () => ({ afaire: T("À faire"), encours: T("En cours"), attente: T("En attente de {qui}", { qui: config.proprietaire }), fait: T("Fait") });
  function fiches() {
    return Object.entries(F).map(([id, t]) => {
      const [m, corps] = decouper(masquer(t));
      return { ...m, id, nom: m.nom || id, liens: liste(m.liens).filter((x) => x.includes(">")).map((x) => { const p = x.indexOf(">"); return [x.slice(0, p).trim(), x.slice(p + 1).trim()]; }),
        services: liste(m.services), ordre: /^\d{1,6}$/.test(m.ordre || "") ? +m.ordre : 500, corps };
    }).sort((a, b) => a.ordre - b.ordre || (a.id < b.id ? -1 : 1));
  }
  const notes = () => Object.keys(J).sort().reverse().map((id) => { const [m, corps] = decouper(masquer(J[id])); return { m: { ...m, id }, corps, plein: simple([...Object.values(m), id].join(" ") + "\n" + corps) }; });
  function extrait(corps, mots) {
    const s = simple(corps), t = s.length === corps.length ? mots.map((x) => s.indexOf(x)).find((x) => x >= 0) : undefined;
    const brut = t === undefined ? corps.split("\n").find((x) => x.trim() && !/^(#|\||```)/.test(x)) || "" : corps.slice(Math.max(0, t - 70), t + 160);
    return uneLigne(brut, 230).replace(/[`*]+|^[-•\s]+/g, "");
  }
  function journal(q, f, debut = 0, n = 30) {
    const mots = simple(q).slice(0, 120).split(/\s+/).filter(Boolean);
    const res = notes().filter(({ m, plein }) => (!f || liste(m.fiches).includes(f)) && mots.every((x) => plein.includes(x)));
    return { total: res.length, debut, entrees: res.slice(debut, debut + n).map(({ m, corps }) => ({ id: m.id, date: m.date || "", heure: m.heure || "", titre: m.titre || "", auteur: m.auteur || "", fiches: liste(m.fiches), extrait: extrait(corps, mots) })) };
  }
  function resume() {
    const par = {}; for (const { m } of notes()) for (const f of liste(m.fiches)) par[f] = (par[f] || 0) + 1;
    return { ...config, etats: etats(), fiches: fiches(), taches, notes_par_fiche: par };
  }
  const version = (t) => { let h = 5381; for (const c of t) h = (h * 33 + c.codePointAt(0)) >>> 0; return "v" + h; };
  function contexte() {
    const e = etats(), o = taches.filter((t) => t.etat !== "fait");
    return masquer([T("# Contexte : {titre}", { titre: config.titre }), regles.trim(), "", T("## Machines et services"),
      ...fiches().map((f) => `- ${f.id}${T(" : ")}${f.nom}${f.ip ? ", " + f.ip : ""}. ${f.resume || ""}`.trimEnd() + (f.arret ? T(" ARRÊT VOLONTAIRE, ne pas redémarrer.") : "")),
      "", T("## Tâches ouvertes"), o.map((t) => `- [${t.no}] ${e[t.etat]}${t.prio === "haute" ? T(" (haute)") : ""}, ${t.qui === "ia" ? T("IA") : config.proprietaire}${T(" : ")}${t.titre}` + (t.fiche ? ` (${t.fiche})` : "") + (t.note ? `\n      ${t.note}` : "")).join("\n") || T("Aucune."),
      "", T("## Derniers travaux"), journal("", "", 0, 8).entrees.map((n) => `- ${n.date} ${n.heure} ${n.titre} [${n.fiches.join(", ")}]\n      id ${n.id}`).join("\n") || T("Rien."),
      "", T("Suite : `infracarnet fiche <id>`, `infracarnet chercher <mots>`, `infracarnet lire <id>`. À la fin du travail : `infracarnet note`.")].join("\n"));
  }
  function noter(d) {
    const titre = uneLigne(masquer(d.titre), 160), quand = new Date();
    if (!titre) non(T("Il faut un titre."));
    const base = `${compact(quand)}-${heure(quand).replace(":", "")}-${slug(titre)}`; let id = base, k = 2;
    while (id in J) id = `${base}-${k++}`;
    const meta = { date: compact(quand), heure: heure(quand), titre, auteur: config.proprietaire, fiches: liste(d.fiches).filter((x) => x in F).join(", "), retour: masquer(uneLigne(d.retour, 900)) };
    J[id] = "---\n" + Object.entries(meta).filter(([, v]) => v).map(([a, v]) => `${a}: ${v}\n`).join("") + "---\n\n" + masquer(d.corps).trim() + "\n";
    return { id };
  }
  function tache(d) {
    const quand = new Date(), mnt = compact(quand) + " " + heure(quand); let t;
    if (d.fiche && !(d.fiche in F)) non(T("Tâche introuvable."));
    const titre = d.titre == null ? null : uneLigne(masquer(d.titre), 160);
    if (titre === "" || (d.no == null && !titre)) non(T("Il faut un titre."));
    if (d.no == null) taches.push(t = { no: Math.max(0, ...taches.map((x) => x.no)) + 1, titre: "", note: "", etat: "afaire", qui: "moi", fiche: "", prio: "", cree: mnt });
    else t = taches.find((x) => String(x.no) === String(d.no)) || non(T("Tâche introuvable."));
    for (const k of ["titre", "note", "etat", "qui", "fiche", "prio"]) if (d[k] != null) t[k] = masquer(uneLigne(d[k], k === "titre" ? 160 : 900));
    t.maj = mnt;
    if (t.etat === "fait") t.fini ??= mnt; else delete t.fini;
    return t;
  }
  function ecrire(d) {
    const id = String(d.id || ""), texte = String(d.texte || "").replace(/\r\n/g, "\n");
    if (!/^[a-z0-9][a-z0-9-]{0,90}$/.test(id)) non(T("Identifiant de fiche invalide : lettres minuscules, chiffres et tirets seulement, par exemple mon-serveur."));
    if (!texte.startsWith("---\n") || !decouper(texte)[0].nom) non(T("Une fiche commence par un en-tête entre deux lignes ---, avec au moins « nom: ». Modèle : infracarnet modele"));
    if ((id in F ? version(F[id]) : "") !== String(d.version || "")) non(T("Cette fiche a changé ou existe déjà. Rechargez-la avant d'enregistrer."));
    F[id] = masquer(texte).trimEnd() + "\n";
    return { id };
  }
  Demo.repondre = (methode, u, d) => {
    const q = Object.fromEntries(u.searchParams), r = methode + " " + u.pathname;
    if (r === "GET /api/etat") return { nouveau: false };
    if (r === "POST /api/connexion") { connecte = true; return { ok: true }; }
    if (!connecte) non(T("Connexion nécessaire."), 401);
    switch (r) {
      case "GET /api/resume": return resume();
      case "GET /api/journal": return journal(q.q || "", q.fiche || "", +q.debut || 0);
      case "GET /api/note": { const n = notes().find((x) => x.m.id === q.id) || non(T("Note inconnue.")); return { titre: q.id, date: "", heure: "", auteur: "", retour: "", ...n.m, fiches: liste(n.m.fiches), corps: n.corps }; }
      case "GET /api/fiche": return q.id in F ? { id: q.id, texte: masquer(F[q.id]), version: version(F[q.id]) } : non(T("Introuvable."), 404);
      case "GET /api/contexte": return { texte: contexte() };
      case "POST /api/deconnexion": connecte = false; Demo.info(Demo.textes.ouvrir); return { ok: true };
      case "POST /api/note": return noter(d);
      case "POST /api/tache": return tache(d);
      case "POST /api/fiche": return ecrire(d);
    }
  };
})();
