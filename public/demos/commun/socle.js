"use strict";
// Chargé avant l'application : aucun appel ne quitte la page. Chaque démo fournit Demo.repondre(methode, url, corps).
const Demo = (() => {
  const projet = document.currentScript.dataset.projet, cle = "demo:" + projet + ":";
  const lang = document.documentElement.lang;
  // Ouverte sans son bandeau : on repasse par l'enveloppe.
  if (window === parent) location.replace("../../?lang=" + lang);
  const textes = {
    fr: { absente: "Cette action n'est pas simulée dans la démo.", fichier: "Téléchargement simulé : {x}. Aucun vrai fichier dans la démo.", lien: "Les liens vers l'extérieur sont coupés dans la démo.", ouvrir: "Démo : le mot de passe est déjà rempli, il suffit d'ouvrir." },
    en: { absente: "This action is not simulated in the demo.", fichier: "Simulated download: {x}. No real file in the demo.", lien: "Outside links are switched off in the demo.", ouvrir: "Demo: the password is already filled in, just open." },
    de: { absente: "Diese Aktion wird in der Demo nicht simuliert.", fichier: "Simulierter Download: {x}. Keine echte Datei in der Demo.", lien: "Links nach aussen sind in der Demo ausgeschaltet.", ouvrir: "Demo: Das Passwort ist schon eingetragen, einfach öffnen." },
    it: { absente: "Questa azione non è simulata nella demo.", fichier: "Download simulato: {x}. Nessun vero file nella demo.", lien: "I link esterni sono disattivati nella demo.", ouvrir: "Demo: la password è già inserita, basta aprire." },
  }[lang];
  // Un stockage à part, vidé au rechargement de la page : la démo ne touche pas aux réglages du site.
  function stockage() {
    let s = null; try { s = sessionStorage; s.getItem(cle); } catch { s = null; }
    const m = new Map();
    return {
      getItem: (k) => (s ? s.getItem(cle + k) : m.has(k) ? m.get(k) : null),
      setItem: (k, v) => { if (s) s.setItem(cle + k, String(v)); else m.set(k, String(v)); },
      removeItem: (k) => { if (s) s.removeItem(cle + k); else m.delete(k); },
    };
  }
  const local = stockage();
  Object.defineProperty(window, "localStorage", { value: local, configurable: true });
  const info = (t) => parent.postMessage({ demo: t }, location.origin);
  const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  class Refus extends Error { constructor(t, code = 400) { super(t); this.code = code; } }
  const langue = (l) => parent.postMessage({ langue: l }, location.origin);
  const D = { lang, textes, langue, telechargement: () => "", local, info, attendre, Refus, repondre: null, erreur: (t) => ({ error: t }), delai: 60 };
  window.fetch = async (adresse, o = {}) => {
    const u = new URL(typeof adresse === "string" ? adresse : adresse.url || adresse, location.origin);
    if (u.origin !== location.origin || !u.pathname.startsWith("/api/")) throw new TypeError("Démo : appel bloqué");
    await attendre(D.delai);
    let code = 200, d;
    try {
      let corps = o.body;
      if (typeof corps === "string") corps = JSON.parse(corps || "{}");
      d = await D.repondre((o.method || "GET").toUpperCase(), u, corps, o);
      if (d === undefined) throw new Refus(textes.absente, 501);
    } catch (e) {
      if (!(e instanceof Refus)) console.error(e);
      code = e.code || 500; d = D.erreur(e.message);
    }
    // Une copie : l'application ne peut pas modifier la mémoire du faux serveur.
    return new Response(JSON.stringify(d), { status: code, headers: { "Content-Type": "application/json" } });
  };
  // Les adresses extérieures sont inventées, ou sans intérêt ici : on le dit au lieu d'ouvrir une page.
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || !/^https?:$/.test(a.protocol)) return;
    if (a.origin === location.origin) {
      if (new URL(a.href).pathname.startsWith("/api/")) { e.preventDefault(); info(textes.fichier.replace("{x}", D.telechargement(new URL(a.href)) || a.textContent.trim())); }
      return;
    }
    e.preventDefault();
    info(textes.lien);
  }, true);
  return D;
})();
