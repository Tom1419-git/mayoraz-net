"use strict";
const $ = (s) => document.querySelector(s);
const page = $("#page");
let R = null; // résumé du carnet : fiches, tâches, états

/* ---------- outils ---------- */
// Icônes au trait, 24 sur 24. Une fiche choisit la sienne avec « icone: » dans son en-tête.
const P = {
 serveur:"M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01M12 8h5M12 16h5", stockage:"M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
 reseau:"M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.5a4 4 0 0 1 6 0M12 20h.01", photo:"M4 7h3l2-3h6l2 3h3v12H4zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", livre:"M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6",
 musique:"M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z", maison:"M4 11l8-7 8 7v9h-5v-6H9v6H4z", bouclier:"M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.8-1.4-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", ecran:"M3 5h18v11H3zM9 20h6M12 16v4",
 fiole:"M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9", nuage:"M7 19a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 19z", globe:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", coffre:"M4 4h16v15H4zM7 19v2M17 19v2M12 15a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 8v3.5",
 service:"M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9", carte:"M3 4h7v6H3zM14 14h7v6h-7zM6.5 10v4a3 3 0 0 0 3 3H14", chevron:"M9 6l6 6-6 6",
 accueil:"M4 11l8-7 8 7v9H4zM10 20v-6h4v6", baie:"M5 3h14v18H5zM5 9h14M5 15h14M15.5 6h.01M15.5 12h.01M15.5 18h.01", journal:"M12 7v5l3 2M12 21a9 9 0 1 0-9-9M3 6v6h5", taches:"M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6h8M12 12h8M12 18h8", oeil:"M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
 loupe:"M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21", copier:"M9 9h11v11H9zM5 15H4V4h11v1", retour:"M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6v1", plus:"M12 5v14M5 12h14", crayon:"M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", pause:"M9 6v12M15 6v12", drapeau:"M6 21V4h11l-2 4 2 4H6", coche:"M5 12.5l4.5 4.5L19 7.5", sortir:"M10 4H5v16h5M14 8l4 4-4 4M18 12H9", fleche:"M5 12h14M13 6l6 6-6 6"};
const NS = "http://www.w3.org/2000/svg";
function svg(nom, attrs, ...enfants) {
  const e = document.createElementNS(NS, nom);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...enfants);
  return e;
}
// Le texte français sert de clé ; l'anglais est dans en.js. La langue : le choix fait ici, sinon celle du navigateur.
const LANGUE = (() => {
  let c = null;
  try { c = localStorage.getItem("langue"); } catch { /* stockage refusé : langue du navigateur */ }
  if (c === "fr" || c === "en") return c;
  return Demo.lang; return (navigator.languages || [navigator.language]).map((x) => String(x).slice(0, 2).toLowerCase()).find((x) => x === "fr" || x === "en") || "en";
})();
const REGION = {"fr": "fr-CH", "en": "en-GB", "de": "de-CH", "it": "it-CH"}[LANGUE];
const T = (s, v = {}) => (Object.hasOwn(EN, s) ? EN[s] : s).replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(v, k) ? v[k] : m));
document.documentElement.lang = LANGUE;
const ANGLAISES = { server: "serveur", storage: "stockage", network: "reseau", book: "livre", music: "musique", home: "maison", shield: "bouclier", screen: "ecran", flask: "fiole", cloud: "nuage", safe: "coffre" };
const ico = (n) => svg("svg", { viewBox: "0 0 24 24", class: "ico", "aria-hidden": "true" }, svg("path", { d: P[Object.hasOwn(ANGLAISES, n) ? ANGLAISES[n] : Object.hasOwn(P, n) ? n : "service"] }));
// Tout passe par du texte, jamais par du HTML : une note ne peut pas injecter de code.
function el(nom, attrs, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "value") e.value = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...enfants.flat(9).filter((x) => x != null && x !== false && x !== ""));
  return e;
}
async function api(chemin, corps) {
  let r;
  try {
    r = await fetch(chemin, corps ? { method: "POST", headers: { "Accept-Language": LANGUE, "Content-Type": "application/json", "X-Infracarnet": "1" }, body: JSON.stringify(corps) } : { headers: { "Accept-Language": LANGUE } });
  } catch { throw new Error(T("Le serveur ne répond pas.")); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && chemin !== "/api/connexion" && chemin !== "/api/premier") { await connexion(); throw new Error(T("Session terminée : reconnectez-vous.")); }
  if (!r.ok) throw new Error(d.erreur || T("Erreur {n}", { n: r.status }));
  return d;
}
let minuteur;
function avis(t) { $("#avis").textContent = t; clearTimeout(minuteur); minuteur = setTimeout(() => ($("#avis").textContent = ""), 4000); }
function montrer(...x) { page.replaceChildren(...x.flat(9).filter(Boolean)); }
const pl = (n, un, plusieurs) => `${n} ${(LANGUE !== "fr" ? n !== 1 : n > 1) ? plusieurs : un}`;
const sansAccent = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const COURT = LANGUE === "de" ? ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."] : LANGUE === "it" ? ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"] : LANGUE === "en" ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const jour = (d) => { const x = new Date(String(d || "").slice(0, 10) + "T12:00"); return isNaN(x) ? null : x; };
function quand(d) {
  const x = jour(d);
  if (!x) return "";
  const e = Math.round((new Date().setHours(12, 0, 0, 0) - x) / 864e5);
  return e === 0 ? T("aujourd'hui") : e === 1 ? T("hier") : e > 1 && e < 14 ? T("il y a {n} jours", { n: e }) : T("le {date}", { date: x.toLocaleDateString(REGION, { day: "numeric", month: "short", year: x.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }) });
}
const majuscule = (s) => s[0].toUpperCase() + s.slice(1);

const choixLangue = () => el("div", { class: "langues", role: "group", "aria-label": "Langue, language" }, [["fr", "Français"], ["en", "English"], ["de", "Deutsch"], ["it", "Italiano"]].map(([k, nom]) =>
  el("button", { type: "button", lang: k, "aria-pressed": String(k === LANGUE), onclick: () => { if (k === LANGUE) return; try { Demo.langue(k); } catch { avis(T("Ce navigateur refuse de garder votre choix.")); } } }, nom)));

/* ---------- fiches : parents, liens, voyants ---------- */
const fiche = (i) => R.parId.get(i);
const enfants = (i) => R.enfants.get(i) || [];
const ouvertes = () => R.taches.filter((t) => t.etat !== "fait").sort((a, b) => (b.prio === "haute") - (a.prio === "haute"));
const tachesDe = (i) => ouvertes().filter((t) => t.fiche === i);
function recevoir(r) {
  R = r; R.parId = new Map(R.fiches.map((f) => [f.id, f])); R.enfants = new Map();
  for (const f of R.fiches) {
    // Un parent inconnu, ou deux fiches parentes l'une de l'autre : la fiche reste visible, au premier niveau.
    const vus = new Set([f.id]); let p = f.parent;
    while (p && R.parId.has(p) && !vus.has(p)) { vus.add(p); p = R.parId.get(p).parent; }
    f.hote = f.parent && R.parId.has(f.parent) && !vus.has(p) ? f.parent : "";
    if (f.hote) R.enfants.set(f.hote, [...enfants(f.hote), f]);
  }
  const paires = R.fiches.flatMap((f) => f.liens).filter(([a, b]) => a !== b && R.parId.has(a) && R.parId.has(b));
  R.cables = [...new Map(paires.map((p) => [p.join(">"), p])).values()];
}
const descendance = (i) => [fiche(i), ...enfants(i).flatMap((x) => descendance(x.id))];
const racine = (i) => { let f = fiche(i); while (f.hote) f = fiche(f.hote); return f; };
// Le carnet ne surveille rien : le voyant dit ce qui est écrit, jamais si la machine répond.
const MOTS = { haute: T("Tâche prioritaire"), ouv: T("Tâche ouverte"), calme: T("Rien à signaler"), arret: T("Arrêté exprès") };
function voyant(f) { const t = tachesDe(f.id); return f.arret ? "arret" : t.some((x) => x.prio === "haute") ? "haute" : t.length ? "ouv" : "calme"; }
const led = (f) => { const v = voyant(f); return el("i", { class: "led " + v, title: MOTS[v] }, el("span", { class: "cache" }, MOTS[v])); };
const legende = () => el("p", { class: "legende" }, Object.keys(MOTS).map((k) => el("span", {}, el("i", { class: "led " + k }), MOTS[k])));
const icone = (f) => ico(f.icone || (f.hote ? "service" : "serveur"));
const puce = (i) => { const f = fiche(i); return f ? el("a", { class: "puce", href: "#/fiche/" + i }, icone(f), f.nom) : el("span", { class: "puce" }, i); };
const unite = (f, c = "") => el("a", { class: "unite " + c + (f.arret ? " off" : ""), href: "#/fiche/" + f.id, "data-f": f.id }, icone(f), el("span", {}, f.nom), el("small", {}, f.resume), led(f));
function baie() {
  const zones = new Map();
  for (const f of R.fiches) if (!f.hote) { const z = f.zone || T("Sans zone"); zones.set(z, [...(zones.get(z) || []), f]); }
  return [...zones].map(([z, L]) => el("section", {}, el("h2", {}, z), L.map((f) => el("div", { class: "chassis" }, descendance(f.id).map((x, k) => unite(x, k ? "fille" : ""))))));
}
const tete = (t, s, ...x) => el("header", { class: "tete" }, el("div", {}, el("h1", {}, t), s && el("p", {}, s)), x);
const champ = (nom, controle) => el("label", {}, nom, controle);
const choixFiche = (v) => el("select", { name: "fiche" }, el("option", { value: "" }, T("Aucune")), R.fiches.map((f) => el("option", { value: f.id, selected: f.id === v }, f.nom)));
function copier(v) {
  return el("button", { class: "copier", title: T("Copier"), "aria-label": T("Copier {x}", { x: v }), onclick: async () => { try { await navigator.clipboard.writeText(v); avis(T("Copié")); } catch { avis(T("Copie impossible ici : sélectionnez le texte à la main.")); } } }, ico("copier"));
}

function formulaire(enfants, bouton, envoyer) {
  const err = el("p", { class: "erreur", role: "alert" });
  const b = el("button", { class: "bouton" }, bouton);
  return el("form", {
    onsubmit: async (ev) => {
      ev.preventDefault(); err.textContent = ""; b.disabled = true;
      try { await envoyer(Object.fromEntries(new FormData(ev.target))); } catch (e) { err.textContent = e.message; }
      b.disabled = false;
    },
  }, enfants, err, b);
}

/* ---------- petit rendu Markdown ---------- */
function enLigne(t) {
  return t.split(/(`[^`]+`|\*\*[^*]+\*\*|https?:\/\/[^\s<>)"»]+)/).map((x, i) => {
    if (i % 2 === 0) return x;
    if (x[0] === "`") return el("code", {}, x.slice(1, -1));
    if (x[0] === "*") return el("strong", {}, x.slice(2, -2));
    return el("a", { href: x, rel: "noreferrer noopener", target: "_blank" }, x);
  });
}
function markdown(t) {
  const out = el("div", { class: "prose" });
  let liste = null, para = null, bloc = null;
  for (const l of t.split("\n")) {
    if (l.startsWith("```")) { if (bloc) { out.append(el("pre", {}, bloc.join("\n"))); bloc = null; } else bloc = []; liste = para = null; continue; }
    if (bloc) { bloc.push(l); continue; }
    let m;
    if (!l.trim()) { liste = para = null; }
    else if ((m = l.match(/^(#{1,6})\s+(.*)/))) { out.append(el(m[1].length < 3 ? "h2" : "h3", {}, enLigne(m[2]))); liste = para = null; }
    else if ((m = l.match(/^\s*([-*]|\d+[.)])\s+(.*)/))) {
      const genre = /\d/.test(m[1]) ? "ol" : "ul";
      if (!liste || liste.localName !== genre) { liste = el(genre); out.append(liste); }
      liste.append(el("li", {}, enLigne(m[2]))); para = null;
    }
    else if (/^\s*\|/.test(l)) { if (!para || para.localName !== "pre") { para = el("pre"); out.append(para); } para.append(l + "\n"); liste = null; }
    else if (liste && /^\s/.test(l)) liste.lastChild.append(" ", ...enLigne(l.trim()));
    else { if (!para || para.localName !== "p") { para = el("p"); out.append(para); } else para.append(" "); para.append(...enLigne(l.trim())); liste = null; }
  }
  if (bloc) out.append(el("pre", {}, bloc.join("\n")));
  return out;
}

/* ---------- connexion ---------- */
function plaque(titre, sousTitre, ...x) {
  R = null; document.body.dataset.vue = "connexion"; document.title = "Infracarnet";
  montrer(el("div", { class: "ferme" }, el("div", { class: "elastique", "aria-hidden": "true" }), el("div", { class: "plaque" }, el("img", { src: "../icone.svg", alt: "" }), el("h1", {}, titre), el("p", {}, sousTitre), x, choixLangue())));
  page.querySelector("input").focus();
}
async function connexion() {
  if ((await api("/api/etat")).nouveau) return premier();
  plaque("Infracarnet", T("La mémoire de votre infra."),
    formulaire([champ(T("Mot de passe"), el("input", { type: "password", name: "mot_de_passe", readonly: true, value: "demonstration", required: true }))], T("Ouvrir le carnet"), async (d) => { await api("/api/connexion", d); await demarrer(); }));
}
function premier() {
  const secret = (nom) => el("input", { type: "password", name: nom, autocomplete: "new-password", required: true, minlength: 10, maxlength: 500 });
  plaque(T("Bienvenue"), T("Choisissez le mot de passe de votre carnet."), formulaire([
    champ(T("Code à usage unique"), el("input", { name: "code", autocomplete: "one-time-code", autocapitalize: "none", spellcheck: "false", required: true })),
    el("p", { class: "aide" }, T("Affiché dans le terminal où Infracarnet a démarré, ou par docker compose logs.")),
    champ(T("Mot de passe, 10 caractères au moins"), secret("mot_de_passe")), champ(T("Le même, encore une fois"), secret("encore"))], T("Ouvrir mon carnet"), async (d) => {
    if (d.mot_de_passe !== d.encore) throw new Error(T("Les deux mots de passe ne sont pas identiques."));
    await api("/api/premier", { code: d.code, mot_de_passe: d.mot_de_passe }); await demarrer();
  }));
}

/* ---------- tâches et notes ---------- */
function ligneTache(t, { sansFiche, etats } = {}) {
  const changer = async (etat) => { try { await api("/api/tache", { no: t.no, etat }); await rafraichir(); avis(T("Tâche mise à jour")); } catch (e) { avis(e.message); if (R) await aller(); } };
  const fait = t.etat === "fait";
  return el("li", { class: "tache " + t.etat + (t.prio === "haute" ? " haute" : "") },
    el("button", { class: "case", "aria-label": fait ? T("Rouvrir : {x}", { x: t.titre }) : T("Marquer comme faite : {x}", { x: t.titre }), onclick: () => changer(fait ? "afaire" : "fait") }, ico("coche")),
    el("div", {}, el("strong", {}, t.titre), t.note && el("p", {}, t.note), el("small", {}, t.prio === "haute" && el("mark", {}, ico("drapeau"), T("Prioritaire")),
      el("span", {}, T("Pour {x}", { x: t.qui === "ia" ? T("une IA") : R.proprietaire })), el("span", {}, fait ? T("Faite {quand}", { quand: quand(t.fini || t.maj) }) : quand(t.cree)), el("span", {}, T("n° {n}", { n: t.no })))),
    el("div", { class: "droite" }, !sansFiche && t.fiche && puce(t.fiche),
      etats && el("select", { "aria-label": T("État de la tâche {x}", { x: t.titre }), onchange: (ev) => changer(ev.target.value) }, Object.entries(R.etats).map(([k, v]) => el("option", { value: k, selected: k === t.etat }, v)))));
}
const dateNote = (d) => { const x = jour(d); return el("time", { datetime: d }, x && [el("b", {}, String(x.getDate())), " ", el("span", {}, COURT[x.getMonth()])]); };
const corpsNote = (e, sansFiches) => [e.corps && markdown(e.corps), e.retour && el("div", { class: "arriere" }, ico("retour"), el("div", {}, el("b", {}, T("Revenir en arrière")), el("p", {}, enLigne(e.retour)))),
  !sansFiches && e.fiches.length > 0 && el("div", { class: "puces" }, e.fiches.map(puce))];
function ligneNote(n, { ouverte, sansFiches, extrait } = {}) {
  const corps = el("div", { class: "corps" });
  const d = el("details", {}, el("summary", {}, el("strong", {}, n.titre), el("small", {}, [n.auteur, n.heure].filter(Boolean).join(", ")), extrait && n.extrait && el("span", { class: "extrait" }, n.extrait)), corps);
  d.addEventListener("toggle", async () => {
    if (!d.open || corps.childNodes.length) return;
    try { const e = await api("/api/note?id=" + encodeURIComponent(n.id)); corps.replaceChildren(...[corpsNote(e, sansFiches), el("a", { class: "suite", href: "#/note/" + n.id }, T("Lien de cette note"), ico("fleche"))].flat(9).filter(Boolean)); } catch (e) { avis(e.message); }
  });
  d.open = !!ouverte;
  return el("li", { class: "note" }, dateNote(n.date), d);
}
/** Liste paginée du journal, pour la page Journal et pour une fiche. */
function listeNotes({ q = () => "", fiche: f = "", total } = {}) {
  const res = el("div", {}), suite = el("button", { class: "bouton clair", hidden: true, onclick: () => charger(true) }, T("Notes plus anciennes"));
  let debut = 0, tour = 0, mois = null, liste = null;
  async function charger(plus) {
    const t = ++tour, mots = q();
    if (!plus) debut = 0;
    try {
      const d = await api("/api/journal?" + new URLSearchParams({ q: mots, fiche: f, debut }));
      if (t !== tour) return;
      if (!plus) { res.replaceChildren(); mois = null; }
      d.entrees.forEach((n, k) => {
        const x = jour(n.date), m = f ? "" : x ? majuscule(x.toLocaleDateString(REGION, { month: "long", year: "numeric" })) : T("Sans date");
        if (m !== mois) { mois = m; liste = el("ul", { class: "lignes notes" }); res.append(el("section", {}, m && el("h2", {}, m), liste)); }
        liste.append(ligneNote(n, { ouverte: !plus && k === 0 && !mots, sansFiches: !!f, extrait: !!mots }));
      });
      debut += d.entrees.length; suite.hidden = debut >= d.total;
      if (!d.total) res.append(el("p", { class: "vide" }, mots ? T("Rien pour « {x} ». Essayez un mot plus court.", { x: mots }) : T("Aucun travail noté. Le prochain apparaîtra ici.")));
      if (total) total.textContent = pl(d.total, T("note"), T("notes"));
    } catch (e) { avis(e.message); }
  }
  return { noeuds: [res, suite], charger };
}

/* ---------- accueil ---------- */
async function vueAccueil() {
  const o = ouvertes(), u = o.filter((t) => t.prio === "haute").length, arrets = R.fiches.filter((f) => f.arret), { entrees: J } = await api("/api/journal");
  const phrase = [u && pl(u, T("tâche prioritaire"), T("tâches prioritaires")), o.length - u && pl(o.length - u, u ? T("autre ouverte") : T("tâche ouverte"), u ? T("autres ouvertes") : T("tâches ouvertes"))].filter(Boolean).join(", ") || T("Aucune tâche ouverte");
  const date = majuscule(new Date().toLocaleDateString(REGION, { weekday: "long", day: "numeric", month: "long" }));
  if (!R.fiches.length) return montrer(tete(date, T("Votre carnet est vide.")), el("section", { class: "etiquette depart" }, el("h2", {}, T("Commencez par votre machine principale")),
    el("p", {}, T("À quoi elle sert, comment on y accède, ce qui tourne dessus. Une IA peut aussi remplir le carnet pour vous.")), el("a", { class: "bouton", href: "#/modifier/" }, ico("plus"), T("Première fiche"))));
  montrer(tete(date, `${phrase}.${J.length ? " " + T("Dernier changement {quand}.", { quand: quand(J[0].date) }) : ""}`), el("div", { class: "double" },
    el("section", {}, el("h2", {}, T("À faire")), o.length ? el("ul", { class: "lignes" }, o.slice(0, 5).map((t) => ligneTache(t))) : el("p", { class: "vide" }, T("Rien à faire. Les tâches ajoutées par vous ou par une IA apparaîtront ici.")),
      el("a", { class: "suite", href: "#/taches" }, o.length > 5 ? T("Voir les {n} tâches", { n: o.length }) : T("Toutes les tâches"), ico("fleche"))),
    el("div", { class: "cote" },
      arrets.length > 0 && el("section", { class: "etiquette" }, el("h2", {}, ico("pause"), T("Arrêté exprès")), el("p", {}, T("Ne pas redémarrer sans lire la fiche.")),
        arrets.slice(0, 6).map((f) => el("a", { href: "#/fiche/" + f.id }, el("strong", {}, f.nom), el("span", {}, majuscule(f.arret)), f.hote && el("small", {}, T("sur {x}", { x: fiche(f.hote).nom })))), arrets.length > 6 && el("p", {}, T("Et {n} de plus, marqués dans la baie.", { n: arrets.length - 6 }))),
      el("section", { class: "recents" }, el("h2", {}, T("Derniers travaux")), J.length ? el("ul", { class: "lignes" }, J.slice(0, 5).map((n) => el("li", {}, el("a", { href: "#/note/" + n.id }, dateNote(n.date), el("span", {}, n.titre))))) : el("p", { class: "vide" }, T("Aucun travail noté.")),
        el("a", { class: "suite", href: "#/journal" }, T("Tout le journal"), ico("fleche"))))), choixLangue());
}

/* ---------- fiches ---------- */
function vueFiches() {
  montrer(tete(T("La baie"), `${pl(R.fiches.length, T("fiche"), T("fiches"))}, ${R.fiches.length > 1 ? T("rangées là où elles tournent") : T("rangée là où elle tourne")}.`, el("a", { class: "bouton", href: "#/modifier/" }, ico("plus"), T("Nouvelle fiche"))),
    R.fiches.length ? [el("div", { class: "baie grande" }, baie()), legende(), el("p", { class: "aide" }, T("Le voyant montre ce qui est écrit dans le carnet. Il ne dit pas si la machine répond."))] : el("p", { class: "vide" }, T("Aucune fiche. Commencez par votre machine principale.")));
}
async function vueFiche(i) {
  const f = fiche(i);
  if (!f) return montrer(tete(T("Fiche introuvable"), T("Elle a peut-être été renommée.")), el("a", { class: "suite", href: "#/fiches" }, T("Toutes les fiches"), ico("fleche")));
  const t = tachesDe(i), e = enfants(i), v = voyant(f), vers = R.cables.filter(([a]) => a === i).map((x) => x[1]), de = R.cables.filter(([, b]) => b === i).map((x) => x[0]);
  const ligne = (k, x, c) => x && [el("dt", {}, k), el("dd", {}, el("span", {}, x), c && copier(c))];
  const acces = f.acces && /^https?:\/\//.test(f.acces) ? enLigne(f.acces) : f.acces, notes = listeNotes({ fiche: i });
  montrer(el("header", { class: "tete fiche" }, el("div", { class: "vignette" }, icone(f)), el("div", {}, el("p", { class: "fil" }, f.hote ? [T("Sur "), el("a", { href: "#/fiche/" + f.hote }, fiche(f.hote).nom)] : f.zone || T("Sans zone")), el("h1", {}, f.nom), f.resume && el("p", {}, f.resume)),
      el("a", { class: "bouton clair", href: "#/modifier/" + i }, ico("crayon"), T("Modifier"))),
    f.arret && el("div", { class: "bandeau" }, ico("pause"), el("div", {}, el("b", {}, T("Arrêté exprès, ne pas redémarrer")), el("p", {}, majuscule(f.arret)))),
    el("div", { class: "double" },
      el("div", {}, f.corps ? markdown(f.corps) : el("p", { class: "vide" }, T("Rien d'autre d'écrit pour l'instant.")), t.length > 0 && el("section", {}, el("h2", {}, T("À faire ici")), el("ul", { class: "lignes" }, t.map((x) => ligneTache(x, { sansFiche: true })))),
        el("section", {}, el("h2", {}, T("Ce qui a été fait")), notes.noeuds)),
      el("aside", { class: "etiquette faits", "aria-label": f.nom }, el("dl", {}, ligne(T("Carnet"), el("span", { class: "etat" }, el("i", { class: "led " + v }), MOTS[v])), ligne(T("Identifiant"), i), ligne(T("Adresse"), f.ip && el("code", {}, f.ip), f.ip), ligne(T("Accès"), acces || T("Non noté"), f.acces),
          ligne("SSH", f.ssh && el("code", {}, f.ssh), f.ssh), ligne(T("Services"), f.services.join(", ")), ligne(T("Sauvegarde"), f.sauvegarde || el("span", { class: "manque" }, T("Aucune notée")))),
        e.length > 0 && el("div", {}, el("h3", {}, T("Héberge")), el("div", { class: "mini" }, e.map((x) => unite(x)))),
        vers.length > 0 && el("div", {}, el("h3", {}, T("Envoie vers")), el("div", { class: "puces" }, vers.map(puce))), de.length > 0 && el("div", {}, el("h3", {}, T("Reçoit de")), el("div", { class: "puces" }, de.map(puce))),
        el("a", { class: "suite", href: "#/carte/" + i }, T("Voir sur la carte"), ico("fleche")))));
  await notes.charger(false);
}
const MODELE = T("---\nnom: \nzone: \nresume: \nicone: \nip: \nacces: \nparent: \nservices: \nliens: \nsauvegarde: \narret: \n---\n\n");
async function vueModifier(i) {
  const s = i ? await api("/api/fiche?id=" + encodeURIComponent(i)) : { texte: MODELE, version: "" };
  montrer(tete(i ? T("Modifier la fiche") : T("Nouvelle fiche"), T("Seul le nom est obligatoire. Aucun mot de passe ici : ils vont dans un gestionnaire de mots de passe.")),
    formulaire([
      !i && champ(T("Identifiant : lettres minuscules, chiffres et tirets"), el("input", { name: "id", required: true, pattern: "[a-z0-9][a-z0-9\\-]*", maxlength: 90, placeholder: T("mon-serveur") })),
      champ(T("Contenu"), el("textarea", { class: "source", name: "texte", spellcheck: "false", value: s.texte })),
      el("p", { class: "aide" }, T("Icônes possibles : {liste}.", { liste: (LANGUE !== "fr" ? ICONES.map((x) => Object.keys(ANGLAISES).find((k) => ANGLAISES[k] === x) || x) : ICONES).join(", ") })),
    ], T("Enregistrer"), async (d) => {
      const r = await api("/api/fiche", { id: i || d.id, texte: d.texte, version: s.version });
      avis(T("Fiche enregistrée")); location.hash = "#/fiche/" + r.id;
    }));
}
const ICONES = ["serveur", "stockage", "reseau", "service", "photo", "livre", "musique", "maison", "bouclier", "ecran", "fiole", "nuage", "globe", "coffre"];

/* ---------- carte des câbles ---------- */
const deplies = new Set(); // machines ouvertes sur la carte, gardées tant que la page reste ouverte
let filtreCarte = { q: "", zone: "" };
const lame = (f, sous) => el("a", { class: "lame" + (f.arret ? " off" : ""), href: "#/carte/" + f.id, "data-n": f.id }, icone(f), el("span", {}, f.nom, sous && f.hote && el("small", {}, T("sur {x}", { x: fiche(f.hote).nom }))), led(f));
function chassis(f, ouvert, basculer, garde) {
  const e = descendance(f.id).slice(1);
  return el("div", { class: "bloc", "data-n": f.id }, el("div", { class: "chef" }, el("a", { href: basculer ? "#/carte/" + f.id : "#/fiche/" + f.id }, icone(f), el("strong", {}, f.nom)), led(f),
    basculer && e.length > 0 && el("button", { class: "plier", "aria-expanded": String(ouvert), "aria-label": e.length + ", " + (ouvert ? T("Replier {x}", { x: f.nom }) : T("Déplier {x}", { x: f.nom })), onclick: () => basculer(f.id) }, String(e.length), ico("chevron"))),
    ouvert && e.filter((x) => !garde || garde.has(x.id)).map((x) => lame(x)));
}
/** Dessine les câbles entre les éléments de `cadre`. Plusieurs liens entre les deux mêmes endroits font un seul câble, plus épais. */
function cabler(cadre, liens, trouver) {
  const dessin = svg("svg", { class: "cables", "aria-hidden": "true" });
  cadre.prepend(dessin);
  function tracer() {
    if (!cadre.isConnected) return;
    const R0 = cadre.getBoundingClientRect(), groupes = new Map(), prises = new Map();
    dessin.setAttribute("viewBox", `0 0 ${R0.width} ${R0.height}`); dessin.replaceChildren();
    if (matchMedia("(max-width: 820px)").matches) return;
    for (const [a, b] of liens) {
      const A = trouver(a, "de"), B = trouver(b, "vers");
      if (!A || !B || A === B) continue;
      const cle = A.dataset.n + ">" + B.dataset.n + (A.closest(".cote") ? "g" : "") + (B.closest(".cote") ? "d" : "");
      if (!groupes.has(cle)) groupes.set(cle, { A, B, liens: [] });
      groupes.get(cle).liens.push([a, b]);
    }
    const boite = (E) => (E.closest(".bloc") || E).getBoundingClientRect(), tige = (E) => (E.classList.contains("bloc") ? E.querySelector(".chef") : E).getBoundingClientRect();
    // Une place par câble sur chaque côté d'une machine : les prises ne se recouvrent pas.
    const place = (E, cote, vise) => { const k = E.dataset.n + cote + (E.closest(".cote") ? "c" : ""); if (!prises.has(k)) prises.set(k, []); const p = { vise }; prises.get(k).push(p); return p; };
    const T = [...groupes.values()].map(({ A, B, liens: L }) => {
      const a = boite(A), b = boite(B), ta = tige(A), tb = tige(B), sa = b.left > a.right ? 1 : b.right < a.left ? -1 : 1, sb = b.left > a.right ? -1 : 1;
      return { L, sa, sb, xa: (sa > 0 ? a.right : a.left) - R0.left, xb: (sb > 0 ? b.right : b.left) - R0.left, ya: ta.top + ta.height / 2 - R0.top, yb: tb.top + tb.height / 2 - R0.top, pa: place(A, sa, tb.top), pb: place(B, sb, ta.top), ha: ta.height, hb: tb.height };
    });
    for (const L of prises.values()) { L.sort((x, y) => x.vise - y.vise); L.forEach((p, k) => { p.d = k - (L.length - 1) / 2; p.n = L.length; }); }
    for (const t of T) {
      const ecart = (p, h) => p.d * Math.min(13, Math.max(3, (h - 8) / p.n)), ya = t.ya + ecart(t.pa, t.ha), yb = t.yb + ecart(t.pb, t.hb), d = Math.max(44, Math.abs(t.xb - t.xa) * .5);
      const c = `M${t.xa} ${ya}C${t.xa + t.sa * d} ${ya + 12} ${t.xb + t.sb * d} ${yb + 12} ${t.xb} ${yb}`, w = 2.5 + Math.min(4, t.L.length - 1);
      const g = svg("g", {}, svg("path", { d: c, class: "gaine", "stroke-width": w + 2.5 }), svg("path", { d: c, class: "cuivre", "stroke-width": w }),
        ...[[t.xa, ya, t.sa], [t.xb, yb, t.sb]].map(([x, y, s]) => svg("rect", { x: s > 0 ? x - 2 : x - 10, y: y - 4, width: 12, height: 8, rx: 2.5 })));
      g.liens = t.L; dessin.append(g);
    }
    viser(vises);
  }
  let vises = [];
  function viser(ids) {
    vises = ids;
    const V = new Set(ids);
    for (const g of dessin.children) { const on = g.liens.some(([a, b]) => ids.includes(a) || ids.includes(b)); g.classList.toggle("on", on); if (on) g.liens.forEach(([a, b]) => { if (ids.includes(a) || ids.includes(b)) [a, b].forEach((x) => { V.add(x); V.add(racine(x).id); }); }); }
    cadre.classList.toggle("vise", !!dessin.querySelector(".on"));
    cadre.querySelectorAll("[data-n]").forEach((x) => x.classList.toggle("on", V.has(x.dataset.n)));
  }
  const cible = (ev) => { const n = ev.target.closest?.("[data-n]"); if (!n) return []; return n.classList.contains("bloc") ? descendance(n.dataset.n).map((x) => x.id) : [n.dataset.n]; };
  cadre.addEventListener("mouseover", (ev) => viser(cible(ev))); cadre.addEventListener("mouseleave", () => viser([]));
  cadre.addEventListener("focusin", (ev) => viser(cible(ev))); cadre.addEventListener("focusout", () => viser([]));
  new ResizeObserver(tracer).observe(cadre); document.fonts?.ready.then(tracer);
}
/** Range les machines en trois colonnes : celles qui envoient à gauche, celles qui reçoivent à droite. */
function colonnes(blocs, liens, hauteur) {
  const bilan = new Map(blocs.map((f) => [f.id, 0])), voisins = new Map(blocs.map((f) => [f.id, []]));
  for (const [a, b] of liens) { const x = racine(a).id, y = racine(b).id; if (x === y || !bilan.has(x) || !bilan.has(y)) continue; bilan.set(x, bilan.get(x) - 1); bilan.set(y, bilan.get(y) + 1); voisins.get(x).push(y); voisins.get(y).push(x); }
  const n = Math.min(innerWidth < 1200 ? 2 : 3, blocs.length), total = blocs.reduce((s, f) => s + hauteur(f), 0), cols = Array.from({ length: n }, () => []);
  let c = 0, plein = 0;
  for (const f of [...blocs].sort((x, y) => bilan.get(x.id) - bilan.get(y.id))) {
    if (c < n - 1 && plein && plein + hauteur(f) / 2 > (total * (c + 1)) / n) c++;
    cols[c].push(f); plein += hauteur(f);
  }
  // Chaque machine se rapproche de la hauteur de ses voisines : moins de câbles qui se croisent.
  for (let tour = 0; tour < 6; tour++) {
    const y = new Map();
    for (const col of cols) { let h = 0; for (const f of col) { y.set(f.id, h + hauteur(f) / 2); h += hauteur(f); } }
    const vise = (f) => { const v = voisins.get(f.id); return v.length ? v.reduce((s, x) => s + y.get(x), 0) / v.length : y.get(f.id); };
    for (const col of cols) col.sort((a, b) => vise(a) - vise(b));
  }
  return cols;
}
function vueCarte(i) {
  if (i && fiche(i)) return vueCarteDe(fiche(i));
  const zones = [...new Set(R.fiches.map((f) => f.zone).filter(Boolean))], grand = R.fiches.length > 20, plan = el("div", {}), compte = el("p", { class: "aide", role: "status" });
  if (!grand && !deplies.size) R.fiches.forEach((f) => deplies.add(f.id));
  const relies = new Set(R.cables.flat());
  const tout = el("button", { class: "bouton clair", onclick: () => { const plein = R.fiches.some((f) => !f.hote && enfants(f.id).length && !deplies.has(f.id)); deplies.clear(); if (plein) R.fiches.forEach((f) => deplies.add(f.id)); else deplies.add(""); dessiner(); } });
  function dessiner() {
    const mots = sansAccent(filtreCarte.q).split(/\s+/).filter(Boolean), actif = mots.length || filtreCarte.zone;
    const direct = (f) => (!filtreCarte.zone || f.zone === filtreCarte.zone || racine(f.id).zone === filtreCarte.zone) && mots.every((m) => sansAccent([f.nom, f.id, f.resume, f.services.join(" ")].join(" ")).includes(m));
    const trouves = new Set(R.fiches.filter(direct).map((f) => f.id)), garde = new Set(trouves);
    // Avec un filtre, on garde aussi ce qui est relié : c'est la question qu'on se pose devant une carte.
    if (actif) R.cables.forEach(([a, b]) => { if (trouves.has(a)) garde.add(b); if (trouves.has(b)) garde.add(a); });
    const racines = R.fiches.filter((f) => !f.hote && descendance(f.id).some((x) => garde.has(x.id))), liens = R.cables.filter(([a, b]) => !actif || trouves.has(a) || trouves.has(b));
    const lie = (f) => descendance(f.id).some((x) => relies.has(x.id)), blocs = racines.filter(lie), seules = racines.filter((f) => !lie(f));
    // Filtrée, une machine montre seulement ses services utiles ; dépliée, elle les montre tous.
    const ouvert = (f) => actif || deplies.has(f.id), montres = (f) => (deplies.has(f.id) ? null : garde);
    const basculer = (id) => { if (!deplies.delete(id)) deplies.add(id); dessiner(); plan.querySelector(`[data-n="${CSS.escape(id)}"] .plier`)?.focus(); };
    const cols = colonnes(blocs, liens, (f) => 1.7 + (ouvert(f) ? descendance(f.id).slice(1).filter((x) => !montres(f) || montres(f).has(x.id)).length : 0)), cadre = el("div", { class: "plan c" + cols.length }, cols.map((col) => el("div", { class: "col" }, col.map((f) => chassis(f, ouvert(f), basculer, montres(f))))));
    plan.replaceChildren(...[blocs.length > 0 && cadre, seules.length > 0 && el("section", { class: "seules" }, el("h2", {}, T("Sans lien noté")), el("div", { class: "puces" }, seules.flatMap((f) => descendance(f.id)).map((f) => el("a", { class: "puce", href: "#/fiche/" + f.id }, icone(f), f.nom)))),
      !racines.length && el("p", { class: "vide" }, T("Aucune fiche ne correspond. Essayez un mot plus court ou une autre zone."))].filter(Boolean));
    if (actif) cadre.querySelectorAll(".lame, .bloc").forEach((x) => x.classList.toggle("trouve", trouves.has(x.dataset.n)));
    if (blocs.length) cabler(cadre, liens, (id) => cadre.querySelector(`.lame[data-n="${CSS.escape(id)}"]`) || cadre.querySelector(`.bloc[data-n="${CSS.escape(racine(id).id)}"]`));
    compte.textContent = actif ? pl(trouves.size, T("fiche trouvée, avec ce qui lui est relié."), T("fiches trouvées, avec ce qui leur est relié.")) : `${pl(R.fiches.length, T("fiche"), T("fiches"))}, ${pl(R.cables.length, T("lien"), T("liens"))}. ${innerWidth > 820 ? T("Survolez une machine pour voir ses câbles, ouvrez-la pour ne garder qu'elle.") : T("Ouvrez une machine pour voir ses liens.")}`;
    tout.textContent = R.fiches.some((f) => !f.hote && enfants(f.id).length && !deplies.has(f.id)) ? T("Tout déplier") : T("Tout replier");
  }
  montrer(tete(T("La carte"), T("Qui dépend de quoi. Les câbles viennent de la ligne « liens » des fiches.")),
    el("div", { class: "filtres" }, el("input", { type: "search", "aria-label": T("Filtrer la carte"), placeholder: T("Filtrer : nom, service…"), value: filtreCarte.q, oninput: (ev) => { filtreCarte.q = ev.target.value; dessiner(); } }),
      zones.length > 1 && el("select", { "aria-label": T("Zone"), onchange: (ev) => { filtreCarte.zone = ev.target.value; dessiner(); } }, el("option", { value: "" }, T("Toutes les zones")), zones.map((z) => el("option", { value: z, selected: z === filtreCarte.zone }, z))), tout),
    compte, plan, legende());
  if (!zones.includes(filtreCarte.zone)) filtreCarte.zone = "";
  dessiner();
}
/** Une seule machine au centre : à gauche ce qu'elle reçoit, à droite ce qu'elle envoie. */
function vueCarteDe(f) {
  const dedans = new Set(descendance(f.id).map((x) => x.id)), entrent = R.cables.filter(([a, b]) => dedans.has(b) && !dedans.has(a)), sortent = R.cables.filter(([a, b]) => dedans.has(a) && !dedans.has(b));
  const unique = (L) => [...new Set(L)].map(fiche), cote = (k, L, c, rien) => el("div", { class: "cote " + c }, el("h2", {}, k), L.length ? L.map((x) => lame(x, true)) : el("p", { class: "vide" }, rien));
  const s = el("div", { class: "voisins" }, cote(T("Reçoit de"), unique(entrent.map((x) => x[0])), "de", T("Personne n'envoie rien ici.")), el("div", { class: "centre" }, chassis(f, true)), cote(T("Envoie vers"), unique(sortent.map((x) => x[1])), "vers", T("N'envoie rien ailleurs.")));
  montrer(el("header", { class: "tete" }, el("div", {}, el("p", { class: "fil" }, f.hote ? [T("Sur "), el("a", { href: "#/carte/" + f.hote }, fiche(f.hote).nom)] : f.zone || T("Sans zone")), el("h1", {}, f.nom), f.resume && el("p", {}, f.resume)),
    el("div", { class: "boutons" }, el("a", { class: "bouton clair", href: "#/carte" }, ico("carte"), T("Toute la carte")), el("a", { class: "bouton", href: "#/fiche/" + f.id }, T("Ouvrir la fiche")))), s, legende());
  cabler(s, [...entrent, ...sortent, ...R.cables.filter(([a, b]) => dedans.has(a) && dedans.has(b))], (id, sens) => (dedans.has(id) ? s.querySelector(`.centre .lame[data-n="${CSS.escape(id)}"]`) || s.querySelector(".centre .bloc") : s.querySelector(`.cote.${sens} [data-n="${CSS.escape(id)}"]`)));
}

/* ---------- journal ---------- */
async function vueJournal() {
  const total = el("p", { class: "aide", role: "status" }), q = el("input", { type: "search", "aria-label": T("Chercher dans le journal"), placeholder: T("Chercher dans le journal") }), notes = listeNotes({ q: () => q.value.trim(), total });
  let attente;
  q.addEventListener("input", () => { clearTimeout(attente); attente = setTimeout(() => notes.charger(false), 200); });
  montrer(tete(T("Journal"), T("Chaque travail, ce qui a été vérifié, et comment revenir en arrière."), el("a", { class: "bouton", href: "#/noter" }, ico("plus"), T("Nouvelle note"))), el("div", { class: "filtres" }, q), total, notes.noeuds);
  await notes.charger(false);
}
function vueNoter() {
  montrer(tete(T("Nouvelle note"), T("Ce qui a été fait, ce qui a été vérifié, ce qui ne l'a pas été.")), formulaire([
    champ(T("Titre"), el("input", { name: "titre", required: true, maxlength: 160 })), champ(T("Ce qui a été fait et vérifié"), el("textarea", { name: "corps" })),
    el("div", { class: "deux" }, champ(T("Fiche concernée"), choixFiche()), champ(T("Comment revenir en arrière"), el("input", { name: "retour" }))),
  ], T("Ajouter au journal"), async (d) => { const r = await api("/api/note", { titre: d.titre, corps: d.corps, retour: d.retour, fiches: d.fiche }); avis(T("Note ajoutée")); location.hash = "#/note/" + r.id; }));
}
async function vueNote(i) {
  const e = await api("/api/note?id=" + encodeURIComponent(i)), x = jour(e.date);
  montrer(el("header", { class: "tete" }, el("div", {}, el("p", { class: "fil" }, el("a", { href: "#/journal" }, T("Journal"))), el("h1", {}, e.titre), el("p", {}, [x && x.toLocaleDateString(REGION, { day: "numeric", month: "long", year: "numeric" }), e.heure, e.auteur].filter(Boolean).join(", ")))), el("div", { class: "seule" }, corpsNote(e)));
}

/* ---------- tâches ---------- */
function vueTaches() {
  const finies = R.taches.filter((t) => t.etat === "fait").sort((a, b) => String(b.fini || b.maj).localeCompare(String(a.fini || a.maj))), o = ouvertes();
  const f = formulaire([
    el("input", { name: "titre", required: true, maxlength: 160, placeholder: T("Écrire une nouvelle tâche"), "aria-label": T("Nouvelle tâche") }),
    el("div", { class: "plus" }, champ(T("Détail"), el("input", { name: "note", maxlength: 900 })), champ(T("Pour"), el("select", { name: "qui" }, el("option", { value: "moi" }, R.proprietaire), el("option", { value: "ia" }, T("Une IA")))),
      champ(T("Fiche"), choixFiche()), champ(T("Priorité"), el("select", { name: "prio" }, el("option", { value: "" }, T("Normale")), el("option", { value: "haute" }, T("Haute"))))),
  ], T("Ajouter"), async (d) => { await api("/api/tache", d); await rafraichir(); avis(T("Tâche ajoutée")); });
  f.classList.add("ajout");
  montrer(tete(T("Tâches"), `${pl(o.length, T("ouverte"), T("ouvertes"))}, ${pl(finies.length, T("terminée"), T("terminées"))}.`), f,
    ["encours", "afaire", "attente"].map((e) => { const L = o.filter((t) => t.etat === e); return L.length > 0 && el("section", {}, el("h2", {}, R.etats[e], el("span", { class: "nb" }, String(L.length))), el("ul", { class: "lignes" }, L.map((t) => ligneTache(t, { etats: true })))); }),
    !o.length && el("p", { class: "vide" }, T("Aucune tâche ouverte.")),
    finies.length > 0 && el("section", {}, el("h2", {}, R.etats.fait, el("span", { class: "nb" }, String(finies.length))), el("ul", { class: "lignes" }, finies.slice(0, 30).map((t) => ligneTache(t, { etats: true })))));
}

/* ---------- vue de l'IA ---------- */
async function vueContexte() {
  const { texte } = await api("/api/contexte");
  montrer(tete(T("Vue de l'IA"), T("Exactement ce que l'IA lit au début de chaque session. Vous pouvez aussi le coller dans n'importe quelle discussion."),
    el("button", { class: "bouton", onclick: async () => { try { await navigator.clipboard.writeText(texte); avis(T("Copié")); } catch { avis(T("Copie impossible ici : sélectionnez le texte à la main.")); } } }, ico("copier"), T("Copier"))), el("pre", {}, texte));
}

/* ---------- recherche partout ---------- */
function rechercher() {
  const res = el("div", { class: "resultats", hidden: true }), ch = el("input", { type: "search", placeholder: T("Chercher"), "aria-label": T("Chercher partout"), autocomplete: "off" }), box = $("#recherche");
  let tour = 0, attente;
  const lien = (i, titre, detail, genre, url) => el("a", { href: url, onclick: () => { ch.value = ""; res.hidden = true; } }, i, el("span", {}, el("b", {}, titre), el("small", {}, detail)), el("em", {}, genre));
  async function maj() {
    const t = ++tour, q = ch.value.trim(), mots = sansAccent(q).split(/\s+/).filter(Boolean);
    if (!mots.length || !R) { res.hidden = true; return; }
    const ok = (...s) => mots.every((m) => sansAccent(s.filter(Boolean).join(" ")).includes(m));
    const L = [...R.fiches.filter((f) => ok(f.nom, f.id, f.resume, f.ip, f.acces, f.services.join(" "), f.corps)).sort((a, b) => ok(b.nom) - ok(a.nom)).slice(0, 5).map((f) => lien(icone(f), f.nom, f.resume, T("Fiche"), "#/fiche/" + f.id)),
      ...R.taches.filter((x) => x.etat !== "fait" && ok(x.titre, x.note)).slice(0, 3).map((x) => lien(ico("taches"), x.titre, R.etats[x.etat], T("Tâche"), "#/taches"))];
    let notes = [];
    try { notes = (await api("/api/journal?" + new URLSearchParams({ q }))).entrees; } catch (e) { return avis(e.message); }
    if (t !== tour || !R || ch.value.trim() !== q) return;
    L.push(...notes.slice(0, 5).map((n) => lien(ico("journal"), n.titre, quand(n.date), T("Note"), "#/note/" + n.id)));
    res.replaceChildren(...(L.length ? L : [el("p", { class: "vide" }, T("Rien pour « {x} ». Essayez un mot plus court.", { x: q }))])); res.hidden = false;
  }
  ch.addEventListener("input", () => { clearTimeout(attente); attente = setTimeout(maj, 150); });
  ch.addEventListener("focus", maj);
  box.addEventListener("keydown", (e) => {
    const L = [...res.querySelectorAll("a")], i = L.indexOf(document.activeElement);
    if (e.key === "Escape") { ch.value = ""; res.hidden = true; ch.focus(); }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && L.length && !res.hidden) { e.preventDefault(); const j = i + (e.key === "ArrowDown" ? 1 : -1); if (j < 0) ch.focus(); else L[Math.min(j, L.length - 1)].focus(); }
    if (e.key === "Enter" && e.target === ch && L[0] && !res.hidden) L[0].click();
  });
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) res.hidden = true; });
  box.addEventListener("focusout", (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) res.hidden = true; });
  box.append(ico("loupe"), ch, el("kbd", { title: T("Touche / pour chercher") }, "/"), res);
  addEventListener("keydown", (e) => { if (e.key === "/" && !e.ctrlKey && !e.metaKey && R && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { const c = ch.offsetParent ? ch : page.querySelector("input[type=search]"); if (c) { e.preventDefault(); c.focus(); } } });
}

/* ---------- navigation ---------- */
const VUES = { accueil: vueAccueil, fiches: vueFiches, fiche: vueFiche, modifier: vueModifier, carte: vueCarte, journal: vueJournal, note: vueNote, noter: vueNoter, taches: vueTaches, contexte: vueContexte };
const SECTION = { fiche: "fiches", modifier: "fiches", note: "journal", noter: "journal" };
const NAV = [["accueil", T("Accueil"), "accueil"], ["fiches", T("Baie"), "baie"], ["carte", T("Carte"), "carte"], ["journal", T("Journal"), "journal"], ["taches", T("Tâches"), "taches"], ["contexte", T("Vue de l'IA"), "oeil"]];
function couverture(vue, id) {
  $("#titre").textContent = document.title = R.titre; $(".marque").setAttribute("aria-label", R.titre + ", " + T("Accueil du carnet"));
  const bouge = $("#baie").scrollTop, n = ouvertes().length;
  $("#baie").replaceChildren(...baie()); $("#baie").scrollTop = bouge;
  $("#onglets").replaceChildren(...NAV.map(([v, nom, i]) => el("a", { href: "#/" + v, "aria-current": (SECTION[vue] || vue) === v && "page" }, ico(i), el("span", {}, nom), v === "taches" && n > 0 && el("b", {}, String(n)))));
  const ici = vue === "fiche" && [...$("#baie").querySelectorAll("[data-f]")].find((a) => a.dataset.f === id);
  if (ici) { ici.setAttribute("aria-current", "true"); ici.scrollIntoView({ block: "nearest" }); }
}
let passage = 0;
async function aller() {
  if (!R) return;
  const [, nom = "accueil", brut = ""] = location.hash.split("/"), vue = Object.hasOwn(VUES, nom) ? nom : "accueil", tour = ++passage;
  let id = brut;
  try { id = decodeURIComponent(brut); } catch { /* adresse abîmée : on cherche le texte tel quel */ }
  document.body.dataset.vue = vue; couverture(vue, id);
  try { await VUES[vue](id); } catch (e) { if (R && tour === passage) montrer(tete(T("Un problème est survenu"), e.message)); }
}
async function rafraichir() { recevoir(await api("/api/resume")); await aller(); }
const demarrer = rafraichir;
addEventListener("hashchange", async () => {
  if (!R) return;
  try { await rafraichir(); } catch (e) { avis(e.message); }
  scrollTo(0, 0); page.scrollTop = 0; if (R && !page.contains(document.activeElement)) page.focus({ preventScroll: true });
});
$("#sortir").before(choixLangue());
$("#sortir").title = T("Fermer le carnet"); $(".marque").setAttribute("aria-label", T("Accueil du carnet"));
$("#baie").setAttribute("aria-label", T("Machines et services")); $("#onglets").setAttribute("aria-label", T("Sections"));
$("#sortir").append(ico("sortir"), el("span", {}, T("Fermer le carnet")));
$("#sortir").addEventListener("click", async () => { try { await api("/api/deconnexion", {}); await connexion(); } catch (e) { avis(e.message); } });
rechercher();
demarrer().catch((e) => { if (!R && !page.querySelector("form")) montrer(el("p", { class: "erreur" }, e.message)); });
