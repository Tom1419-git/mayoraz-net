"use strict";
// L'enveloppe d'une démo : le bandeau, et l'application dans un cadre.
const TEXTES = {
  fr: { demo: "Démo : tout est inventé, rien n'est enregistré.", court: "Démo, données inventées", zero: "Remettre à zéro", retour: "Le projet", langue: "Langue", fait: "La démo est revenue au début." },
  en: { demo: "Demo: everything is made up, nothing is saved.", court: "Demo, made-up data", zero: "Start over", retour: "The project", langue: "Language", fait: "The demo is back to the start." },
  de: { demo: "Demo: alles ist erfunden, nichts wird gespeichert.", court: "Demo, erfundene Daten", zero: "Zurücksetzen", retour: "Das Projekt", langue: "Sprache", fait: "Die Demo ist wieder am Anfang." },
  it: { demo: "Demo: tutto è inventato, niente viene salvato.", court: "Demo, dati inventati", zero: "Ricomincia", retour: "Il progetto", langue: "Lingua", fait: "La demo è tornata all'inizio." },
};
const { projet, nom } = document.body.dataset, $ = (i) => document.getElementById(i), etroit = matchMedia("(max-width: 600px)");
// Adresses traduites du site : src/data/adresses.mjs
const PAGES = { fr: "/autres-projets/", en: "/en/other-projects/", de: "/de/weitere-projekte/", it: "/it/altri-progetti/" };
const connue = (x) => TEXTES[x] && x;
// La langue de la page d'où l'on vient, sinon celle du navigateur.
let langue = [new URLSearchParams(location.search).get("lang"), ...(navigator.languages || [])].map((x) => connue(String(x || "").slice(0, 2).toLowerCase())).find(Boolean) || "en";
let L, minuteur;
function repos() { clearTimeout(minuteur); $("message").className = ""; $("message").textContent = etroit.matches ? L.court : L.demo; }
function dire(t) { $("message").className = "info"; $("message").textContent = t; clearTimeout(minuteur); minuteur = setTimeout(repos, 6000); }
function ouvrir() {
  const cle = "demo:" + projet + ":";
  try { for (const k of Object.keys(sessionStorage)) if (k.startsWith(cle)) sessionStorage.removeItem(k); } catch { /* stockage refusé : la démo garde tout en mémoire */ }
  // Remplacer l'adresse, sans ajouter une étape au bouton « retour » du navigateur.
  $("cadre").contentWindow.location.replace(new URL("app/" + langue + "/", location.href));
}
function traduire(l) {
  langue = l; L = TEXTES[l];
  document.documentElement.lang = l; document.title = nom + ", " + (l === "de" ? "Demo" : l === "fr" ? "démo" : "demo");
  $("langue").value = l; $("langue").setAttribute("aria-label", L.langue);
  $("t-retour").textContent = L.retour; $("zero").textContent = L.zero;
  $("retour").setAttribute("aria-label", L.retour); $("retour").href = PAGES[l] + projet + "/";
  repos(); ouvrir();
}
function choisir(l) { if (!connue(l) || l === langue) return; history.replaceState(null, "", "?lang=" + l); traduire(l); }
etroit.addEventListener("change", repos);
addEventListener("message", (e) => {
  if (e.origin !== location.origin || e.source !== $("cadre").contentWindow) return;
  if (typeof e.data?.demo === "string") dire(e.data.demo.slice(0, 200));
  if (typeof e.data?.langue === "string") choisir(e.data.langue);
});
$("langue").addEventListener("change", (e) => choisir(e.target.value));
$("zero").addEventListener("click", () => { ouvrir(); dire(L.fait); });
traduire(langue);
