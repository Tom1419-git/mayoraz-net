"use strict";
// Le serveur de Tikube, simulé en mémoire. Aucun Minecraft ne tourne : les opérations avancent toutes seules, en accéléré.
// Suit app.py, mcengine.py, taskqueue.py, lifecycle.py, mods.py et modpacks.py : à relire quand ils changent.
(() => {
  const Go = 1073741824, Mo = 1048576, JOUR = 86400;
  const mnt = () => Math.floor(Date.now() / 1000), T0 = mnt();
  const non = (t, code = 409) => { throw new Demo.Refus(t, code); };
  const au = (s) => new Date(s * 1000), p2 = (n) => String(n).padStart(2, "0");
  const jourDe = (s) => `${au(s).getFullYear()}-${p2(au(s).getMonth() + 1)}-${p2(au(s).getDate())}`;
  const heure = (s) => `${p2(au(s).getHours())}:${p2(au(s).getMinutes())}:${p2(au(s).getSeconds())}`;
  const jeton = () => Math.random().toString(16).slice(2, 14).padEnd(12, "0");
  // Un hasard toujours identique : la démo raconte la même histoire à chaque ouverture.
  const graine = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const slug = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);
  const java = (mc) => { const [a, b, c = 0] = mc.split(".").map(Number); return a > 1 ? "25" : b > 20 || (b === 20 && c > 4) ? "21" : b >= 17 ? "17" : "8"; };
  const LOADERS = { vanilla: "Vanilla", fabric: "Fabric", forge: "Forge", neoforge: "NeoForge", quilt: "Quilt" };
  const VERSIONS = ["1.21.8", "1.21.4", "1.21.1", "1.20.6", "1.20.4", "1.20.1", "1.19.4"];
  const RESERVE = 5 * Go, DISQUE = 120 * Go, AUTRES = 41.3 * Go, SURPLUS = 1.6 * Go, MEM = 16 * Go;

  /* ---------- données inventées ---------- */
  const MOI = "Camille";
  const MODS = ["moulins-et-rouages", "lanternes-de-brume", "carte-de-poche", "fluide", "sacs-du-voyageur", "potager-genereux", "ponts-suspendus", "chuchotis", "vieilles-pierres", "rails-rapides", "etageres-vivantes", "saisons-douces"];
  const CATALOGUE = [ // aucun de ces mods n'existe : nom, description, téléchargements, versions
    ["Mühlen und Zahnräder", "Windmühlen, Wassermühlen und Maschinen aus Holz.", 4210000, VERSIONS], ["Nebellaternen", "Zwanzig Laternen zum Hinstellen, Aufhängen oder Tragen.", 1830000, VERSIONS],
    ["Taschenkarte", "Eine kleine Karte in einer Ecke des Bildschirms.", 9650000, VERSIONS], ["Flüssig", "Der Server atmet auf: weniger Berechnungen für reglose Kreaturen.", 12400000, VERSIONS],
    ["Reiserucksäcke", "Rucksäcke, die man auf den Boden stellen kann.", 3120000, VERSIONS.slice(1)], ["Üppiger Gemüsegarten", "Dreissig Gemüsesorten, Gewächshäuser und Vogelscheuchen.", 2240000, VERSIONS.slice(2)],
    ["Hängebrücken", "Eine Seilbrücke zwischen zwei Klippen spannen.", 870000, VERSIONS], ["Geflüster", "Leise mit Spielern in der Nähe reden.", 5400000, VERSIONS],
    ["Alte Steine", "Ruinen, Wachtürme und vergessene Dörfer.", 1990000, VERSIONS.slice(2)], ["Schnelle Schienen", "Doppelt so schnelle Loren, und Weichen.", 640000, VERSIONS.slice(1)],
    ["Lebendige Regale", "Eingeräumte Bücher und Töpfe sieht man wirklich.", 2760000, VERSIONS], ["Sanfte Jahreszeiten", "Vier Jahreszeiten, die Farben und Ernten verändern.", 3380000, VERSIONS.slice(2)],
  ].map(([nom, description, vues, mcs], i) => ({ id: MODS[i], nom, description, vues, mcs }));
  const mod = (id, version, plus = {}) => { const c = CATALOGUE.find((x) => x.id === id); return { file: `${slug(c.nom)}-${version}.jar`, name: c.nom, title: c.nom, version, size: Math.round((0.3 + (c.nom.length % 7) * 0.45) * Mo), modid: slug(c.nom).replace(/-/g, "_"), enabled: true, update: false, latest: "", known: true, url: "", ...plus }; };
  const ARCHIPEL = slug("Archipel"), COLLINE = slug("Eckiger Hügel"), BAC = slug("Sandkasten");
  const mondes = [
    { id: "valbrume", name: "Valbrume", chargeur: "fabric", mc: "1.21.1", exists: true, size: 3.42 * Go, depuis: T0 - 2 * 3600 - 740, joueurs: ["Noisette", "Brindille"],
      mods: [mod("moulins-et-rouages", "2.4.0", { update: true, latest: "2.5.1" }), mod("lanternes-de-brume", "1.9.3"), mod("fluide", "0.12.7"), mod("ponts-suspendus", "3.0.2"), mod("chuchotis", "2.5.20", { update: true, latest: "2.5.26" }), mod("vieilles-pierres", "1.4.0"), mod("saisons-douces", "0.8.1", { enabled: false }),
        { file: `${slug("Dorfwappen")}.jar`, name: "Dorfwappen", title: "", version: "1.0", size: 48213, modid: "blason", enabled: true, update: false, latest: "", known: false, url: "" }] },
    { id: ARCHIPEL, name: "Archipel", chargeur: "neoforge", mc: "1.21.1", exists: true, size: 6.18 * Go, mods: [mod("sacs-du-voyageur", "4.1.0"), mod("potager-genereux", "1.2.5", { update: true, latest: "1.3.0" }), mod("carte-de-poche", "24.6"), mod("rails-rapides", "0.9.4"), mod("fluide", "0.12.7"), mod("etageres-vivantes", "2.0.0")] },
    { id: "valbrume-1-20-4", name: "Valbrume 1.20.4", chargeur: "fabric", mc: "1.20.4", exists: true, size: 2.96 * Go, mods: [mod("moulins-et-rouages", "2.1.0"), mod("lanternes-de-brume", "1.7.0"), mod("fluide", "0.11.2")] },
    { id: COLLINE, name: "Eckiger Hügel", chargeur: "vanilla", mc: "1.21.8", exists: false, size: 0, taille: 1.1 * Go, mods: [] },
  ];
  const roster = () => [{ name: "Noisette", white: true, op: true }, { name: "Brindille", white: true }, { name: "Cailloutis", white: true }, { name: "Pipistrelle", white: true }, { name: "TonneauVide", white: false, banned: true, reason: "hat alle Truhen geleert" }].map((x) => ({ op: false, banned: false, ...x }));
  for (const m of mondes) { m.liste = roster(); m.blanche = true; m.joueurs ??= []; m.depuis ??= 0; m.journal = ""; m.verifie = T0 - 3 * 3600; }
  const nomArchive = (id, t, plus = "") => `${id}_${jourDe(t).replace(/-/g, "")}-${heure(t).replace(/:/g, "")}${plus}.tar.zst`;
  const archives = {};
  const archiver = (id, t, size, plus = "", expires = null) => { const b = { name: nomArchive(id, t, plus), time: au(t).toISOString(), size: Math.round(size), expires }; (archives[id] ??= []).unshift(b); return b; };
  for (const [id, taille, jours] of [["valbrume", 1.9, [23, 16, 9, 2]], [ARCHIPEL, 3.6, [30, 18, 5]], ["valbrume-1-20-4", 1.7, [21]], [COLLINE, 0.62, [44, 33]], [BAC, 0.4, [12]]])
    jours.forEach((j, k) => archiver(id, T0 - j * JOUR - 9211, (taille + k * 0.06) * Go, "", id === "valbrume-1-20-4" ? T0 + 9 * JOUR : null));
  const retention = { days: 30, imported: [], local: { "valbrume-1-20-4": { due: T0 + 9 * JOUR, successor: "valbrume" } }, removed: [{ id: BAC, name: "Sandkasten", loader: "Vanilla 1.20.6", due: T0 + 18 * JOUR }] };
  const bilans = { valbrume: { from: "Fabric 1.20.4", loader: "fabric", mc: "1.21.1", installed_at: T0 - 21 * JOUR, mods_ok: 6, disabled: { "Saisons douces": "damals noch keine Version für 1.21.1" }, client_only: ["Taschenkarte"], forced: { "Ponts suspendus": "1.21" }, client_notes: [], down: false, players: [], blocks: [] } };
  let reglages = { autostop: true, autostop_minutes: 30, autostop_backup: true, warn_minutes: 5, notify: false, wake: true, crash_restart: true, disk_alert_gb: 10, backup_every: "week", backup_day: 6, backup_hour: 5, backup_keep: 4 };
  let veille = null, licence = { by: MOI, at: T0 - 62 * JOUR }, mesure = T0 - 5 * 3600, mesureFin = 0;
  const comptes = [{ name: MOI, role: "owner" }, { name: "Sacha", role: "admin" }, { name: "Robin", role: "member" }];
  let habitues = [{ name: "Noisette", op: true }, { name: "Brindille", op: false }, { name: "Cailloutis", op: false }];
  const zips = {}, packs = {}, saves = {}, verifs = {};
  const ACTES = {"connexion": "Anmeldung", "start": "Welt gestartet", "stop": "Welt gestoppt", "kill": "Stopp erzwungen", "switch": "Weltwechsel", "backup": "Sicherung", "restore": "Sicherung geladen", "verify": "Archiv geprüft", "copy": "Welt kopiert", "archive": "Welt archiviert", "remove": "Welt entfernt", "put_back": "Welt zurückgeholt", "upgrade": "Versionswechsel angefordert", "keep_old": "alte Version behalten", "worldzip": "Zip vorbereitet", "clientpack": "Spielerpaket vorbereitet", "veille": "in Standby versetzt", "fin_veille": "Standby beendet", "reveil": "von einem Spieler geweckt", "console": "Befehl", "annule": "Vorgang abgebrochen", "reglages": "Einstellungen geändert", "monde_cree": "Welt erstellt", "modpack_recupere": "Modpack abgerufen", "mod_active": "Mod aktiviert", "mod_desactive": "Mod deaktiviert", "mod_maj": "Mod aktualisiert", "mods_maj_tous": "Mods aktualisiert", "mod_supprime": "Mod gelöscht", "mod_installe": "Mod installiert", "mod_ajoute": "Mod hochgeladen", "joueur_whitelist_add": "Spieler zugelassen", "joueur_whitelist_remove": "Zulassung entzogen", "joueur_whitelist_on": "Whitelist aktiviert", "joueur_whitelist_off": "Whitelist deaktiviert", "joueur_op": "Operator hinzugefügt", "joueur_deop": "Operator entzogen", "joueur_kick": "Spieler rausgeworfen", "joueur_ban": "Spieler gesperrt", "joueur_pardon": "Spieler entsperrt", "compte_add": "Konto hinzugefügt", "compte_remove": "Konto gelöscht", "compte_role": "Rolle geändert", "compte_password": "Passwort geändert", "mot_de_passe": "Passwort geändert", "deconnexion": "Abmeldung", "habitue_add": "Stammspieler hinzugefügt", "habitue_remove": "Stammspieler entfernt", "licence": "Lizenz akzeptiert", "file_retry": "Vorgang erneut gestartet", "file_remove": "Vorgang entfernt", "file_up": "Warteschlange umgeordnet", "file_down": "Warteschlange umgeordnet", "file_resume": "Vorgang fortgesetzt", "cle_ajoutee": "CurseForge-Schlüssel hinzugefügt", "cle_retiree": "CurseForge-Schlüssel entfernt", "pack_supprime": "Vorbereitung gelöscht"};
  const audit = [];
  const noter = (a, w = "", d = "", u = MOI, t = mnt()) => audit.unshift({ t, u, a, w: w || "", d: d || "" });
  [["Anmeldung", "", "", MOI, 0.02], ["start", "valbrume", "", "Sacha", 0.09], ["backup", "valbrume", "", MOI, 2.1], ["mod_maj", ARCHIPEL, `${slug("Schnelle Schienen")}-0.9.3.jar -> 0.9.4`, "Sacha", 3.4], ["console", "valbrume", "say Neustart in fünf Minuten", MOI, 4.2], ["joueur_ban", "valbrume", "TonneauVide", MOI, 5.6]]
    .reverse().forEach(([a, w, d, u, j]) => noter(a, w, d, u, Math.round(T0 - j * JOUR)));

  /* ---------- outils ---------- */
  const monde = (id) => mondes.find((m) => m.id === id) || non("unbekannte Welt");
  const enLigne = () => mondes.find((m) => m.depuis);
  const utilise = () => AUTRES + mondes.reduce((t, m) => t + (m.exists ? m.size : 0), 0), libre = () => Math.round(DISQUE - utilise());
  const place = (n) => { const f = libre(); return { free: f, estimate: Math.round(n), reserve: RESERVE, need: Math.round(n + RESERVE), after: Math.round(f - n), ok: f >= n + RESERVE }; };
  const cible = (m) => ({ loader: m.chargeur, mc: m.mc, ok: m.chargeur !== "vanilla" });
  const titreDe = (m) => `${LOADERS[m.chargeur]} ${m.mc}`;
  const present = (m) => { if (!m.exists) non("Diese Welt ist nicht auf dem Server geladen."); return m; };
  const dire = (m, texte, fil = "Server thread") => { m.journal += `[${heure(mnt())}] [${fil}/INFO]: ${texte}\n`; if (m.journal.length > 60000) { m.decale = (m.decale || 0) + 20000; m.journal = m.journal.slice(20000); } };
  const entrer = (m, n) => { if (m.joueurs.includes(n)) return; m.joueurs.push(n); m.vide = 0; dire(m, `${n} joined the game`); sessions.push({ p: n, w: m.id, d: mnt(), f: null }); };
  const sortir = (m, n, mot = "Disconnected") => { if (!m.joueurs.includes(n)) return; m.joueurs = m.joueurs.filter((x) => x !== n); dire(m, `${n} lost connection: ${mot}`); dire(m, `${n} left the game`); if (!m.joueurs.length) m.vide = mnt(); const s = sessions.find((x) => x.p === n && !x.f); if (s) s.f = mnt(); };

  /* ---------- présence : trois mois de parties ---------- */
  const sessions = [];
  { const h = graine(7);
    for (let j = 89; j >= 1; j--) { const d = au(T0 - j * JOUR), fin = [0, 5, 6].includes(d.getDay());
      for (const [n, gout] of [["Noisette", 0.7], ["Brindille", 0.55], ["Cailloutis", 0.4], ["Pipistrelle", 0.22]]) {
        if (h() > gout * (fin ? 1.3 : 0.65)) continue;
        const s = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate(), fin && h() < 0.4 ? 14 : 19, Math.floor(h() * 100)).getTime() / 1000);
        sessions.push({ p: n, w: j > 21 ? "valbrume-1-20-4" : h() < 0.7 ? "valbrume" : ARCHIPEL, d: s, f: s + Math.round((0.4 + h() * 2.4) * 3600) });
      } }
    sessions.push({ p: "Noisette", w: "valbrume", d: T0 - 6300, f: null }, { p: "Brindille", w: "valbrume", d: T0 - 2580, f: null }); }
  function presence(jours, w) {
    const t = mnt(), debut = t - jours * JOUR, choix = [...new Set(sessions.map((s) => s.w))].filter((id) => mondes.some((m) => m.id === id)), nom = (id) => mondes.find((m) => m.id === id)?.name || id;
    if (!choix.includes(w)) w = "";
    const L = sessions.filter((s) => (!w || s.w === w) && (s.f || t) >= debut).sort((a, b) => b.d - a.d), parJour = new Map(), parJoueur = {}, chaleur = Array.from({ length: 7 }, () => Array(24).fill(0));
    for (let i = jours - 1; i >= 0; i--) { const k = jourDe(t - i * JOUR); parJour.set(k, { day: k, minutes: 0, joins: 0 }); }
    for (const s of L) {
      const f = s.f || t, d = Math.max(s.d, debut), r = (parJoueur[s.p] ??= { player: s.p, seconds: 0, sessions: 0, last: 0, online: false });
      r.seconds += f - d; r.sessions++; r.last = Math.max(r.last, s.d); if (!s.f) r.online = true;
      if (parJour.has(jourDe(s.d))) parJour.get(jourDe(s.d)).joins++;
      for (let x = d; x < f; x += 300) { const m = Math.min(300, f - x) / 60, a = au(x), k = parJour.get(jourDe(x)); if (k) k.minutes += m; chaleur[(a.getDay() + 6) % 7][a.getHours()] += m; }
    }
    return { online: L.filter((s) => !s.f).map((s) => ({ player: s.p, world: nom(s.w), seconds: t - s.d })), players: Object.values(parJoueur).sort((a, b) => b.seconds - a.seconds), sessions: L.map((s) => ({ player: s.p, world: nom(s.w), start: s.d, end: s.f, seconds: (s.f || t) - s.d, online: !s.f, estimated: false })),
      days: [...parJour.values()], heat: chaleur, last_activity: L[0]?.d || null, generated: t, tracked: sessions.length * 2, window_days: jours, world: w, world_choices: choix.map((id) => ({ id, name: nom(id) })) };
  }

  /* ---------- mesures ---------- */
  const onde = (t) => (Math.sin(t / 97) + Math.sin(t / 41 + 1.3) + Math.sin(t / 311 + 0.4)) / 3;
  function mesurer(t) {
    const m = enLigne(), actif = m && t >= m.depuis, n = actif ? Math.max(1, m.joueurs.length) : 0;
    return { t, cpu: Math.round((actif ? 17 + n * 5 + onde(t) * 9 + (Math.floor(t / 60) % 23 === 0 ? 18 : 0) : 3 + onde(t) * 1.5) * 10) / 10, mem: Math.round((actif ? 7.4 + onde(t / 6) * 0.35 : 2.6 + onde(t / 6) * 0.05) * Go), disk: Math.round(utilise() - Math.max(0, mnt() - t) * 9000) };
  }

  /* ---------- opérations ---------- */
  let cle = false, encours = null, job = null, n = 40;
  const file = [], histoire = [["Sicherung von Valbrume", "backup", "valbrume", 2, 96], ["Start von Valbrume", "start", "valbrume", 0.09, 41], [`Prüfung von ${archives[ARCHIPEL][0].name}`, "verify", ARCHIPEL, 4, 133], ["Sicherung von Archipel", "backup", ARCHIPEL, 5, 168]]
    .sort((a, b) => a[3] - b[3]).map(([title, action, world, j, d]) => { const s = Math.round(T0 - j * JOUR - 9211 * (j > 1)); return { id: "t" + ++n, action, world, title, user: j < 1 ? "Sacha" : MOI, created: s, at: 0, chain: "", status: "done", reason: "", note: "", started: s, ended: s + d, params: {} }; });
  const publique = ({ params, ...t }) => t;
  const instantane = () => ({ running: encours && publique(encours), tasks: file.map(publique), history: histoire.slice(0, 12).map(publique), external: false });
  const tache = (action, world, title, params = {}, at = 0, chain = "", user = MOI) => ({ id: "t" + ++n, action, world, title, params, user, created: mnt(), at, chain, status: "queued", reason: "", note: "", started: 0, ended: 0 });
  function ajouter(L, action, detail = "") {
    const t = L[0], deja = L.length === 1 && [encours, ...file].find((x) => x && x.action === t.action && x.world === t.world && x.title === t.title && x.at === t.at);
    if (deja) return { task: publique(deja), duplicate: true, position: 0, after: "" };
    const avant = file.filter((x) => x.status === "queued" && !(x.at > mnt())).at(-1) || encours, position = t.at ? 0 : file.filter((x) => !(x.at > mnt())).length + (encours ? 1 : 0);
    file.push(...L); noter(action, t.world, detail, t.user); avancer();
    return { task: publique(t), duplicate: false, position, after: position && avant ? avant.title : "" };
  }
  // Une étape : [phase, détail, secondes, octets].
  function etapes(t) {
    const p = t.params, m = mondes.find((x) => x.id === t.world), autre = enLigne(), arret = (x) => [...(x.joueurs.length && p.warn ? [["Vorwarnung an die Spieler", `${x.name} wird gestoppt, in der Demo beschleunigt`, 3]] : []), ["Server wird gestoppt", x.name, 2]];
    const sauver = (x) => ["Sicherung", nomArchive(x.id, mnt()), 6, x.size * 0.56];
    const demarrer = () => [["Start", "Welt wird geladen", 5], ["Online", "", 1]];
    const lancer = (x) => (autre && autre !== x ? arret(autre) : []).concat(demarrer());
    switch (t.action) {
      case "start": return m.depuis ? [["Online", "läuft bereits", 1]] : lancer(m);
      case "stop": return m.depuis ? arret(m) : [["Server wird gestoppt", "bereits gestoppt", 1]];
      case "backup": return [p.full ? ["Vollständige Sicherung", nomArchive(m.id, mnt(), "-complet"), 9, m.size * 0.8] : sauver(m), ["Prüfung", "Prüfsumme", 2]];
      case "restore": return [...(m.depuis ? arret(m) : []), ...(m.exists && p.make_backup ? [["Sicherheitskopie", m.name, 4, m.size * 0.56]] : []), ...(m.exists ? [["Alte Welt wird gelöscht", "", 1]] : []), ["Herunterladen und Entpacken", p.archive, 7, (m.taille || m.size || Go)], ...(p.start_after ? lancer(m) : [])];
      case "verify": return [["Prüfung", p.archive, 6, archives[m.id].find((b) => b.name === p.archive)?.size || Go]];
      case "copy": return [["Kopieren", p.new_id, 7, m.size]];
      case "archive": return [...(m.depuis ? arret(m) : []), sauver(m), ["Prüfung", "Prüfsumme", 2], ["Platz wird freigegeben", m.name, 1]];
      case "remove": return [...(m.depuis ? arret(m) : []), ...(p.delete_files && m.exists ? [["Sicherheitskopie", m.name, 4, m.size * 0.56], ["Ordner wird gelöscht", m.id, 1]] : []), ["Aus der Liste nehmen", "", 1]];
      case "upgrade": return [["Prüfungen", "", 2], ["Kopieren der Welt", "", 6, m.size], [`Installation von ${LOADERS[p.loader]}`, p.mc, 3], ...(p.loader === "vanilla" ? [] : [["Auswahl der Versionen der Mods", "", 2]]), ["Testlauf des Servers", "echter Start mit einer Wegwerf-Welt", 4], ...(p.down ? [["Umwandeln der Welt", "", 5, m.size]] : []), ...(p.start_after ? lancer({}) : [])];
      case "worldzip": return [["Zip wird vorbereitet", m.name, 6, m.size * 0.5], ["Prüfung", "", 1]];
      case "clientpack": return [["Prüfsummen der Mods", `${m.mods.length} Dateien`, 2], ["Abgleich mit Modrinth", "", 2], ["Paket wird geschrieben", "", 1]];
      case "fetch": return [["Modpack wird gesucht", p.source.slice(0, 60), 2], ["Herunterladen", "Demo-Paket", 4, 38 * Mo], ["Modpack wird analysiert", "", 2]];
      case "create": return [["Kontrolle des Speicherplatzes", "", 1], ...(p.a.kind === "blank" ? [] : [["Entpacken der Paketdateien", "", 2], ["Herunterladen der Mods", `${p.a.mods_count} Dateien`, 5, 60 * Mo]]), [`Installation von ${LOADERS[p.loader]}`, p.mc, 4], ...(p.mods.length ? [["Hinzufügen der Mods deiner Wahl", p.mods.map((x) => x.title).join(", "), 2]] : []), ...(p.save ? [["Kopieren des Spielstands", p.save.name, 3, p.save.size]] : []), ["Einstellungen des Servers", "", 1], ...(p.start_after ? lancer({}) : [])];
    }
  }
  function lance(m) {
    const a = enLigne(); if (a && a !== m) arrete(a);
    veille = null; if (m.depuis) return;
    m.depuis = mnt(); m.vide = mnt(); m.journal = ""; m.decale = 0; m.arrivees = mnt() + 9;
    dire(m, `Starting minecraft server version ${m.mc}`); dire(m, "Default game type: SURVIVAL"); if (m.mods.length) dire(m, `Loading ${m.mods.filter((x) => x.enabled).length} mods`, "main");
    dire(m, 'Preparing level "world"'); dire(m, "Preparing spawn area: 84%", "Worker-Main-2"); dire(m, 'Done (4.812s)! For help, type "help"');
  }
  function arrete(m) { [...m.joueurs].forEach((x) => sortir(m, x, "Server closed")); dire(m, "Stopping server"); m.depuis = 0; m.joueurs = []; }
  const nouveau = (x) => { const m = { size: 0, exists: true, joueurs: [], depuis: 0, journal: "", mods: [], liste: [], blanche: true, verifie: mnt(), ...x }; mondes.push(m); return m; };
  function terminer(t) {
    const p = t.params, m = mondes.find((x) => x.id === t.world), tt = mnt();
    if (t.action === "start") lance(m);
    if (t.action === "stop") { if (m.depuis) arrete(m); if (p.sleep) { veille = { world: m.id, t: tt }; } }
    if (t.action === "backup") archiver(m.id, tt, m.size * (p.full ? 0.8 : 0.56), p.full ? "-complet" : "");
    if (t.action === "restore") { if (m.depuis) arrete(m); if (m.exists && p.make_backup) archiver(m.id, tt, m.size * 0.56, "-securite", tt + 30 * JOUR); m.size = m.taille || m.size; m.exists = true; if (p.start_after) lance(m); }
    if (t.action === "verify") t.note = "Archiv lesbar, Prüfsumme identisch";
    if (t.action === "copy") nouveau({ id: p.new_id, name: p.new_name, chargeur: m.chargeur, mc: m.mc, size: m.size, mods: structuredClone(m.mods), liste: structuredClone(m.liste) });
    if (t.action === "archive") { if (m.depuis) arrete(m); archiver(m.id, tt, m.size * 0.56); m.taille = m.size; m.size = 0; m.exists = false; }
    if (t.action === "remove") { if (m.depuis) arrete(m); if (p.delete_files && m.exists) archiver(m.id, tt, m.size * 0.56, "-securite", tt + 30 * JOUR); mondes.splice(mondes.indexOf(m), 1); delete retention.local[m.id]; retention.removed.push({ id: m.id, name: m.name, loader: titreDe(m), due: tt + 30 * JOUR }); m.garde = !p.delete_files && m.exists; retires[m.id] = m; if (veille?.world === m.id) veille = null; }
    if (t.action === "upgrade") {
      const garde = m.mods.filter((x) => !p.skip.includes(x.file)), va = (x) => p.loader !== "vanilla" && x.enabled && (CATALOGUE.find((c) => c.id.replace(/-/g, "_") === x.modid)?.mcs || []).includes(p.mc);
      const x = nouveau({ id: libreId(slug(p.name) || m.id), name: p.name, chargeur: p.loader, mc: p.mc, size: m.size, mods: garde.map((y) => ({ ...y, enabled: va(y), update: false })), liste: structuredClone(m.liste) });
      retention.local[m.id] = { due: tt + 30 * JOUR, successor: x.id };
      bilans[x.id] = { from: titreDe(m), loader: p.loader, mc: p.mc, installed_at: tt, mods_ok: x.mods.filter((y) => y.enabled).length, disabled: Object.fromEntries(x.mods.filter((y) => !y.enabled).map((y) => [y.name, `fehlt in ${p.mc}`])), client_only: [], forced: {}, client_notes: [], down: p.down, players: p.down ? [["Noisette", 31, 31], ["Brindille", 27, 28]] : [], blocks: [] };
      if (p.start_after) { if (m.depuis) arrete(m); lance(x); }
    }
    if (t.action === "worldzip") zips[m.id] = { built: tt, expires: tt + 48 * 3600, size: Math.round(m.size * 0.5), mc: m.mc };
    if (t.action === "clientpack") (packs[m.id] ??= {})[p.format] = { format: p.format, size: 412000 + m.mods.length * 9100, built: tt, mods: m.mods.filter((x) => x.enabled).length, referenced: m.mods.filter((x) => x.enabled && x.known).length, embedded: m.mods.filter((x) => x.enabled && !x.known).map((x) => x.file), loader: LOADERS[m.chargeur], loader_version: "", mc: m.mc };
    if (t.action === "fetch") preparer({ name: "Stilles Tal", version: "3.2", source: "für die Demo erfundenes Paket", kind: "mrpack", mc: "1.21.1", loader: "fabric", mods_count: 34 });
    if (t.action === "create") {
      const src = mondes.find((x) => x.id === p.copy_access), choisis = p.mods.map((x) => CATALOGUE.find((c) => c.id === x.id)).filter(Boolean);
      const x = nouveau({ id: t.world, name: p.name, chargeur: p.loader, mc: p.mc, size: 0.35 * Go + (p.a.kind === "blank" ? 0 : 0.6 * Go) + (p.save?.size || 0), mods: [...(p.a.kind === "blank" ? [] : ["fluide", "carte-de-poche", "vieilles-pierres", "potager-genereux"].map((i) => mod(i, "1.0.0"))), ...choisis.map((c) => mod(c.id, "1.0.0"))].filter((y, i, L) => L.findIndex((z) => z.file === y.file) === i), liste: src ? structuredClone(src.liste) : habitues.map((h) => ({ name: h.name, op: h.op, white: true, banned: false })) });
      if (p.save) retention.imported.push(x.id), bilans[x.id] = { from: "", loader: p.loader, mc: p.mc, installed_at: tt, mods_ok: x.mods.length, disabled: {}, down: false };
      const i = prets.findIndex((a) => a.token === p.a.token); if (i >= 0) prets.splice(i, 1);
      if (p.start_after) lance(x);
    }
  }
  const retires = {}, prets = [];
  function libreId(id) { let x = id, k = 2; while (mondes.some((m) => m.id === x)) x = `${id}-${k++}`; return x; }
  function avancer() {
    if (encours) return;
    const t = mnt(), i = file.findIndex((x) => x.status === "queued" && !(x.at > t));
    if (i < 0) return;
    [encours] = file.splice(i, 1); encours.status = "running"; encours.started = t;
    const absent = encours.world && encours.action !== "create" && !mondes.some((m) => m.id === encours.world);
    const L = absent ? [] : etapes(encours);
    job = { id: "j" + encours.id, action: encours.action, world: encours.world, title: encours.title, status: "running", phase: "Vorbereitung", detail: "", done: 0, total: 0, rate: 0, eta: null, started: Date.now() / 1000, ended: null, error: null, log: [] };
    Object.defineProperty(job, "plan", { value: { L, i: 0, t: Date.now() }, enumerable: false });
    if (absent) finir("error", "Diese Welt ist nicht mehr in der Liste.");
  }
  function finir(etat, erreur = null) {
    const t = encours; encours = null; t.status = etat; t.ended = mnt(); if (erreur) t.reason = erreur;
    job.status = etat; job.ended = Date.now() / 1000; job.error = erreur; job.rate = 0; job.eta = null; histoire.unshift(t);
    if (etat !== "done" && t.chain) for (const x of file) if (x.chain === t.chain && x.status === "queued") { x.status = "held"; x.reason = `Angehalten: «${t.title}» wurde nicht abgeschlossen.`; }
  }
  function battre() {
    const t = Date.now();
    if (encours) {
      const p = job.plan, e = p.L[p.i];
      if (!e) { try { terminer(encours); finir("done"); } catch (x) { console.error(x); finir("error", "Die Demo konnte diesen Vorgang nicht abschliessen."); } avancer(); }
      else {
        const [phase, detail, duree, octets] = e, part = Math.min(1, (t - p.t) / 1000 / duree);
        if (p.vu !== p.i) { p.vu = p.i; job.log.push(`[${heure(mnt())}] ${phase}${detail ? ": " + detail : ""}`); }
        Object.assign(job, { phase, detail, total: Math.round(octets || 0), done: Math.round((octets || 0) * part), rate: Math.round((octets || 0) / duree), eta: octets ? Math.ceil(duree * (1 - part)) : null });
        if (part >= 1) { p.i++; p.t = t; }
      }
    } else avancer();
    const m = enLigne(), s = mnt();
    if (m) {
      if (m.arrivees && s > m.arrivees) { m.arrivees = 0; const x = m.liste.find((j) => j.white && !j.banned && !m.joueurs.includes(j.name)); if (x) entrer(m, x.name); }
      if (m.joueurs.length && s > (m.bavard ||= s + 6)) { m.bavard = s + 7 + Math.floor(Math.random() * 12); const j = m.joueurs[Math.floor(Math.random() * m.joueurs.length)]; dire(m, ((x) => (x[0] === "!" ? x.slice(1).replace("{j}", j) : `<${j}> ${x}`))(BAVARDAGES[Math.floor(Math.random() * BAVARDAGES.length)])); }
    } else if (veille && s - veille.t > 25 && !encours && !file.length) {
      const v = mondes.find((x) => x.id === veille.world); veille = null;
      if (v) { ajouter([tache("start", v.id, `Start von ${v.name}`, {}, 0, "", "Noisette")], "reveil", "Noisette hat sich verbunden"); Demo.info("Ein erfundener Spieler verbindet sich: Die Welt im Standby wacht auf."); }
    }
    for (const [id, v] of Object.entries(verifs)) if (v.running && (v.done += 1) >= v.total * 4) { v.running = false; monde(id).verifie = s; const x = monde(id).mods.find((y) => y.known && !y.update); if (x) { x.update = true; x.latest = x.version.replace(/\d+$/, (d) => +d + 1); } }
  }
  const BAVARDAGES = ["Hat jemand Brot?", "Ich habe eine riesige Höhle unter der Mühle gefunden", "!{j} has made the advancement [Stone Age]", "Bin in zwei Minuten zurück", "!{j} has made the advancement [Sweet Dreams]", "!Saved the game", "Die Brücke ist fertig, kommt schauen!", "!{j} fell from a high place", "Achtung, ein Creeper hinter der Scheune", "Schlafen wir?"];
  { const m = mondes[0]; for (const x of ["Preparing level \"world\"", "Done (5.204s)! For help, type \"help\"", "Noisette joined the game", `<Noisette> ${"Hallo! Ich mache am Dach der Mühle weiter"}`, "Brindille joined the game", `<Brindille> ${"Ich bringe Bretter"}`, "Saved the game"]) dire(m, x); }
  setInterval(battre, 250);

  /* ---------- réponses ---------- */
  function etat() {
    const t = mnt(), actif = encours && job, s = mesurer(t), m0 = enLigne();
    const L = mondes.map((m) => ({ id: m.id, name: m.name, loader: titreDe(m), dir: "/donnees/mondes/" + m.id, java: java(m.mc), exists: m.exists, incomplete: false, size: Math.round(m.size), running: !!m.depuis, pid: m.depuis ? 4242 : null, uptime: m.depuis ? t - m.depuis : 0, players: m.depuis ? m.joueurs : null, cpu: m.depuis ? s.cpu * 1.8 : 0, rss: m.depuis ? Math.round(4.6 * Go) : 0 }));
    return { worlds: L, running: L.find((x) => x.running) || null, job, job_active: !!actif, disk: { free: libre(), total: DISQUE, used: Math.round(utilise()) }, address: "monde.example:25565", backups: "dem Speicher der Demo", load: Math.round((m0 ? 1.1 + onde(t) * 0.3 : 0.2) * 100) / 100,
      perf: { ...s, disk: Math.round(utilise()), mem_total: MEM, disk_total: DISQUE }, now: t, queue: instantane(), settings: reglages, idle: m0 && !m0.joueurs.length ? { [m0.id]: m0.vide || t } : {}, guard: { asleep: veille, listening: !!veille }, retention, transfer: !!(encours && (encours.action === "upgrade" || encours.params.save)),
      user: MOI, role: "owner", sso: false, admin: true, owner: true, eula: licence, curseforge: cle, notify_ready: false, reserve: RESERVE, version: DEMO_VERSION };
  }
  function action(d) {
    if (d.action === "put_back") { const i = retention.removed.findIndex((x) => x.id === d.world), r = retention.removed[i] || non("unbekannte Welt"); retention.removed.splice(i, 1); const [ch, mc] = r.loader.split(" "), m = retires[r.id]; if (m) { m.taille = m.size || m.taille; m.exists = !!m.garde; m.size = m.exists ? m.size : 0; mondes.push(m); } else nouveau({ id: r.id, name: r.name, chargeur: ch.toLowerCase(), mc, exists: false, taille: 0.7 * Go, liste: roster() }); noter("put_back", r.id); return { ok: true }; }
    const m = monde(d.world), at = Number(d.at) || 0, warn = Number(d.warn ?? reglages.warn_minutes), un = (titre, params = {}, detail = "") => ajouter([tache(d.action, m.id, titre, params, at)], d.action, detail);
    if (at && at < mnt() - 60) non("Diese Zeit ist schon vorbei.");
    switch (d.action) {
      case "kill": if (m.depuis) arrete(m); noter("kill", m.id); return { ok: true };
      case "keep_old": delete retention.local[m.id]; noter("keep_old", m.id); return { ok: true };
      case "sleep": present(m); if (enLigne()) non("Eine Welt läuft: Stoppe sie zuerst."); veille = { world: m.id, t: mnt() }; noter("veille", m.id); return { ok: true };
      case "unsleep": veille = null; noter("fin_veille", m.id); return { ok: true };
      case "start": present(m); return un(`Start von ${m.name}`, { warn });
      case "stop": return un(`Stopp von ${m.name}`, { warn, sleep: !!d.sleep });
      case "backup": present(m); return un(`${d.full ? "Vollständige Sicherung" : "Sicherung"} von ${m.name}`, { full: !!d.full });
      case "restore": { const a = d.archive || archives[m.id]?.[0]?.name || non("Kein Archiv für diese Welt gefunden."); return un(`Wiederherstellung von ${m.name}`, { archive: a, make_backup: d.make_backup !== false, start_after: d.start_after !== false, warn }, a); }
      case "verify": return un(`Prüfung von ${d.archive}`, { archive: d.archive }, d.archive);
      case "copy": { present(m); const id = String(d.new_id || "").trim().toLowerCase(); verifierId(id); if (!place(m.size).ok) non("Nicht genug Platz für diese Kopie."); return un(`Kopie von ${m.name}`, { new_id: id, new_name: String(d.new_name || "").trim().slice(0, 60) || id }, id); }
      case "archive": present(m); return un(`${m.name} archivieren und Platz freigeben`, { warn });
      case "remove": if (String(d.confirm || "").trim().toUpperCase() !== "LÖSCHEN") non("ungültige Bestätigung: LÖSCHEN eintippen"); return un(`Entfernen von ${m.name}`, { delete_files: !!d.delete_files });
      case "worldzip": present(m); return un(`Zip von ${m.name} zum Herunterladen`);
      case "clientpack": present(m); return un(`Spielerpaket für ${m.name} (${d.format})`, { format: d.format });
      case "upgrade": present(m); if (d.loader === m.chargeur && d.mc === m.mc) non("Diese Welt hat diese Version schon."); return un(`Wechsel von ${m.name} auf ${LOADERS[d.loader]} ${d.mc}`, { loader: d.loader, mc: d.mc, name: String(d.name || "").trim().slice(0, 60) || `${m.name} ${d.mc}`, skip: d.skip || [], start_after: !!d.start_after, down: VERSIONS.indexOf(d.mc) > VERSIONS.indexOf(m.mc), warn }, `${d.loader} ${d.mc}`);
      case "switch": {
        const chaine = "c" + ++n, noms = (d.archive_worlds || []).filter((x) => x !== m.id), L = [], pas = (a, w, titre, params = {}) => L.push(tache(a, w.id, titre, { warn, ...params }, at, chaine)), o = enLigne();
        for (const x of noms.map(monde).filter((x) => x.exists)) pas("archive", x, `${x.name} archivieren und Platz freigeben`);
        if (o && o !== m && !noms.includes(o.id)) { pas("stop", o, `Stopp von ${o.name}`); pas("backup", o, `Sicherung von ${o.name}`); }
        if (d.reload || !m.exists) pas("restore", m, `Wiederherstellung von ${m.name}`, { archive: archives[m.id]?.[0]?.name || non("Kein Archiv für diese Welt gefunden."), make_backup: true, start_after: false });
        pas("start", m, `Start von ${m.name}`); return ajouter(L, "switch", `${L.length} Schritt(e)`);
      }
    }
  }
  function verifierId(id) { if (!/^[a-z0-9][a-z0-9-]{1,31}$/.test(id)) non("Ungültige Kennung: Kleinbuchstaben, Ziffern und Bindestriche."); if (mondes.some((m) => m.id === id) || file.some((t) => t.world === id && t.action === "create")) non("Diese Kennung ist schon vergeben."); return id; }
  function console_(m, cmd) {
    if (!m.depuis) non("diese Welt läuft nicht");
    noter("console", m.id, cmd);
    const [c, a = "", b = "", ...r] = cmd.replace(/^\//, "").split(/\s+/), suite = cmd.replace(/^\/?\S+\s*/, ""), j = (x) => m.liste.find((y) => y.name.toLowerCase() === x.toLowerCase());
    switch (c.toLowerCase()) {
      case "list": return `There are ${m.joueurs.length} of a max of 20 players online: ${m.joueurs.join(", ")}`;
      case "say": dire(m, `[Server] ${suite}`); return "";
      case "save-all": dire(m, "Saved the game"); return "Saved the game";
      case "time": return a === "set" ? `Set the time to ${b || "day"}` : "The time is 6000";
      case "weather": return `Set the weather to ${a || "clear"}`;
      case "difficulty": return `The difficulty has been set to ${a || "normal"}`;
      case "seed": return "Seed: [20260316]";
      case "whitelist": if (a === "list") return "Whitelisted players: " + m.liste.filter((x) => x.white).map((x) => x.name).join(", "); if ((a === "add" || a === "remove") && b) return joueur(m, "whitelist_" + a, b).output; break;
      case "kick": if (a) return joueur(m, "kick", a).output; break;
      case "op": case "deop": if (a) return j(a) ? joueur(m, c, a).output : "That player does not exist"; break;
      case "help": return "In der Demo: list, say, time set day, weather clear, save-all, difficulty, seed, whitelist add, kick, op, stop";
      case "stop": ajouter([tache("stop", m.id, `Stopp von ${m.name}`, { warn: 0 })], "stop"); return "Stopping the server";
    }
    return "Dieser Befehl wird in der Demo nicht simuliert. «help» zeigt die verfügbaren.";
  }
  function lister(m) { return { world: m.id, exists: m.exists, running: !!m.depuis, whitelist_on: m.blanche, online_mode: true, players: m.liste.map((x) => ({ ...x, online: m.joueurs.includes(x.name) })).sort((a, b) => a.banned - b.banned || a.name.localeCompare(b.name)) }; }
  function joueur(m, op, nom) {
    nom = String(nom || "").trim(); let x = m.liste.find((y) => y.name.toLowerCase() === nom.toLowerCase()), dit = "Erledigt";
    if (!op.startsWith("whitelist_o") && !/^\w{3,16}$/.test(nom)) non("Ungültiger Name: 3 bis 16 Buchstaben, Ziffern oder _.");
    if (!x && ["whitelist_add", "op", "ban"].includes(op)) m.liste.push(x = { name: nom, white: false, op: false, banned: false });
    if (op === "whitelist_on" || op === "whitelist_off") { m.blanche = op === "whitelist_on"; dit = m.blanche ? "Whitelist aktiviert" : "Whitelist deaktiviert"; }
    else if (!x) non("Unbekannter Spieler.");
    else if (op === "whitelist_add") { x.white = true; dit = `${x.name} ist zugelassen`; }
    else if (op === "whitelist_remove") { x.white = false; dit = `${x.name} ist nicht mehr zugelassen`; }
    else if (op === "op" || op === "deop") { x.op = op === "op"; dit = x.op ? `${x.name} ist Operator` : `${x.name} ist nicht mehr Operator`; }
    else if (op === "kick") { sortir(m, x.name, "Kicked by an operator"); dit = `${x.name} wurde rausgeworfen`; }
    else if (op === "ban") { sortir(m, x.name, "You are banned from this server"); Object.assign(x, { banned: true, white: false, op: false, reason: "" }); dit = `${x.name} ist gesperrt`; }
    else if (op === "pardon") { x.banned = false; dit = `${x.name} ist nicht mehr gesperrt`; }
    if (!x?.white && !x?.op && !x?.banned && x) m.liste = m.liste.filter((y) => y !== x || m.joueurs.includes(y.name));
    noter("joueur_" + op, m.id, nom); return { ...lister(m), output: dit };
  }
  function listeMods(m) { const v = verifs[m.id]; return { world: m.id, name: m.name, dir: `/donnees/mondes/${m.id}/mods`, exists: m.exists && m.chargeur !== "vanilla", target: cible(m), mods: m.exists ? [...m.mods].sort((a, b) => a.name.localeCompare(b.name)) : [], updates: m.mods.filter((x) => x.update).length, running: !!m.depuis, check: v?.running ? { running: true, done: Math.floor(v.done / 4), total: v.total } : { running: false, done: 0, total: 0, error: null, checked_at: m.verifie } }; }
  function chercher(q, chargeur, mc, source = "modrinth") {
    const plat = (s) => slug(s), mots = plat(q).split("-").filter(Boolean), L = CATALOGUE.filter((c) => c.mcs.includes(mc) || !VERSIONS.includes(mc)), bon = L.filter((c) => mots.every((x) => plat(c.nom + " " + c.description).includes(x)));
    if (!bon.length) Demo.info("Die Demo hat einen kleinen Katalog erfundener Mods: Hier ist er vollständig.");
    return { loader: chargeur, mc, hits: (chargeur === "vanilla" ? [] : bon.length ? bon : L).map((c) => ({ project_id: c.id, title: c.nom, description: c.description, downloads: c.vues, latest_version: "1.0.0", icon: "", url: "", source })) };
  }
  const unMod = (m, f) => m.mods.find((x) => x.file === f) || non("Dieser Mod ist nicht mehr da.");
  const mettreAJour = (x) => { const avant = x.file; x.file = x.file.replace(x.version, x.latest); x.version = x.latest; x.update = false; return { ok: true, file: avant, to: x.file, version: x.version }; };
  function preparer(a) {
    const p = { token: jeton(), created: mnt(), archive_size: a.kind === "blank" ? 0 : 38 * Mo, version: "", loader_version: "", mods_count: 0, skipped: [], blocked: [], warnings: [], needs_key: false, java: java(a.mc), java_ok: true, estimate: SURPLUS + (a.kind === "blank" ? 0 : 0.8 * Go), suggested_id: libreId(slug(a.name) || slug("Welt")), ...a };
    prets.push(p); return p;
  }
  function creer(d) {
    const a = prets.find((x) => x.token === d.token) || non("Diese Vorbereitung gibt es nicht mehr."), id = verifierId(String(d.id || "")), mc = d.mc || a.mc, loader = d.loader || a.loader;
    if (!/^\d+\.\d+(\.\d+)?$/.test(mc)) non("Ungültige Minecraft-Version (z. B. 1.21.1)");
    return ajouter([tache("create", id, `Erstellung der Welt ${d.name || id}`, { a, loader, mc, name: d.name || id, mods: d.mods || [], copy_access: d.copy_access, start_after: !!d.start_after, save: d.save ? saves[d.save] : null, warn: reglages.warn_minutes })], "monde_cree", a.name);
  }
  function disque() {
    const parts = (m) => { const mo = m.mods.reduce((t, x) => t + x.size, 0), r = m.size - mo; return [["Oberwelt", r * 0.63], ["Nether", r * 0.14], ["Ende", r * 0.05], ["Fernsicht", r * 0.12], ["Mods", mo], ["Protokolle", r * 0.06]].map(([k, v]) => [k, Math.round(v)]).filter((x) => x[1]); };
    return { free: libre(), total: DISQUE, scanned: mesure, scanning: mnt() < mesureFin, alert_gb: reglages.disk_alert_gb, history: [], worlds: mondes.filter((m) => m.exists).map((m) => ({ id: m.id, name: m.name, total: Math.round(m.size), parts: parts(m), growth: m.id === "valbrume" ? { bytes: Math.round(0.21 * Go), from: jourDe(T0 - 7 * JOUR) } : null })).sort((a, b) => b.total - a.total) };
  }
  const ERREUR = new RegExp(` ${"Fehler"} `);
  function journalPage(q, niveau, max) {
    const t = mnt(), h = graine(11), L = [];
    for (let i = 220; i >= 0; i--) { const s = t - i * 47, x = h(); L.push(`${jourDe(s)} ${heure(s)} ` + (x < 0.012 ? `warn ${"die Spielerliste brauchte über 3 s für die Antwort"}` : x < 0.02 ? `${"Fehler"} ${"Mod-Erkennung: keine Antwort, neuer Versuch geplant"}` : `"GET ${x < 0.7 ? "/api/state" : x < 0.9 ? "/api/metrics?minutes=60" : "/api/console?world=valbrume"} HTTP/1.1" 200 -`)); }
    const bon = (l) => (!q || l.toLowerCase().includes(q.toLowerCase())) && (niveau === "all" || !niveau || (/^err/.test(niveau) ? ERREUR.test(l) : ERREUR.test(l) || /warn/.test(l)));
    const R = L.filter(bon).slice(-max); return { lines: R, shown: R.length, total: L.length };
  }
  function fileOp(d) {
    const i = file.findIndex((t) => t.id === d.id), t = file[i];
    if (d.op === "retry") { const v = histoire.find((x) => x.id === d.id) || non("Vorgang nicht gefunden."); file.push(tache(v.action, v.world, v.title, v.params)); }
    else if (!t) non("Dieser Vorgang wartet nicht mehr.");
    else if (d.op === "remove") { const c = t.chain; for (let k = file.length - 1; k >= i; k--) if (k === i || (c && file[k].chain === c)) file.splice(k, 1); histoire.unshift({ ...t, status: "removed", ended: mnt() }); }
    else if (d.op === "up" || d.op === "down") { const k = i + (d.op === "up" ? -1 : 1); if (file[k]) [file[i], file[k]] = [file[k], file[i]]; }
    else if (d.op === "resume") for (const x of file) { if (x === t || (t.chain && x.chain === t.chain)) { x.status = "queued"; x.reason = ""; } }
    noter("file_" + d.op, t?.world); return instantane();
  }
  const saveRendue = (s) => ({ token: s.token, offset: s.offset, chunk: Math.max(Mo, Math.ceil(s.size / 6)), ready: s.offset >= s.size, name: s.name, mc: "1.21.1", release: true, size: s.size, others: [], solo: true, solo_name: "", solo_uuid: "", owners: habitues.map((h, i) => ({ uuid: "u" + i, name: h.name })) });

  // Pas de page de connexion dans la démo : un écran d'attente, sans mot de passe.
  function deconnecter() {
    const f = document.createElement("dialog"); f.id = "demo-sortie"; f.style.cssText = "margin:auto;padding:28px;border:0;border-radius:16px;text-align:center;max-width:320px;font:inherit";
    f.innerHTML = `<h3 style="margin:0 0 8px">Du bist abgemeldet</h3><p style="margin:0 0 18px">In der Demo wird kein Passwort verlangt.</p><button type="button" class="primary">Zurück zum Panel</button>`;
    f.querySelector("button").onclick = () => { noter("Anmeldung"); f.close(); f.remove(); };
    f.addEventListener("cancel", (e) => e.preventDefault()); document.body.append(f); f.showModal();
  }

  Demo.telechargement = (u) => { const w = mondes.find((x) => x.id === u.searchParams.get("world")), f = u.searchParams.get("format"); return w ? `${w.id}${f === "mrpack" ? ".mrpack" : ".zip"}` : ""; };

  Demo.repondre = (methode, u, d, o) => {
    const q = Object.fromEntries(u.searchParams), r = methode + " " + u.pathname, m = () => monde(q.world ?? d?.world);
    switch (r) {
      case "GET /api/state": return etat();
      case "GET /api/metrics": { const k = +q.minutes || 60, t = mnt(), pas = (k * 60) / 120; return { window: k * 60, now: t, mem_total: MEM, disk_total: DISQUE, samples: Array.from({ length: 121 }, (_, i) => mesurer(Math.round(t - (120 - i) * pas))) }; }
      case "GET /api/backups": return { world: q.world, backups: archives[m().id] || [] };
      case "GET /api/console": { const w = m(); if (!w.depuis) non("diese Welt läuft nicht"); const fin = (w.decale || 0) + w.journal.length, de = +q.offset || 0, reset = de > fin || (de > 0 && de < (w.decale || 0)); return { data: w.journal.slice(reset ? 0 : Math.max(0, de - (w.decale || 0))), offset: fin, size: fin, reset, running: true }; }
      case "POST /api/console": return { output: console_(m(), String(d.cmd || "").trim().slice(0, 500)) };
      case "POST /api/action": return action(d);
      case "POST /api/queue": return fileOp(d);
      case "POST /api/job/cancel": if (encours) { noter("annule", encours.world, encours.title); finir("cancelled"); } return { ok: true };
      case "POST /api/settings": for (const k of Object.keys(reglages)) if (k in d) reglages[k] = d[k]; noter("reglages"); return reglages;
      case "GET /api/players": return lister(m());
      case "POST /api/players": return joueur(m(), String(d.op), d.name);
      case "GET /api/accounts": return { accounts: comptes, oidc: false };
      case "POST /api/accounts": {
        const i = comptes.findIndex((c) => c.name === d.name), seul = comptes[i]?.role === "owner" && comptes.filter((c) => c.role === "owner").length === 1;
        if (d.op === "add") { if (i >= 0) non("Dieser Name ist schon vergeben."); if (!String(d.name || "").trim()) non("Ein Name ist nötig."); if (String(d.password || "").length < 10) non("Passwort zu kurz: mindestens 10 Zeichen."); comptes.push({ name: String(d.name).slice(0, 40), role: d.role || "member" }); }
        else if (i < 0) non("Unbekanntes Konto.");
        else if ((d.op === "remove" || (d.op === "role" && d.role !== "owner")) && seul) non("Mindestens ein Inhaber muss bleiben.");
        else if (d.op === "remove") comptes.splice(i, 1); else if (d.op === "role") comptes[i].role = d.role;
        noter("compte_" + d.op, "", d.name); return { accounts: comptes };
      }
      case "POST /api/account/password": noter("mot_de_passe"); return { ok: true };
      case "POST /api/logout": noter("deconnexion"); deconnecter(); return { ok: true };
      case "GET /api/regulars": return { players: habitues };
      case "POST /api/regulars": { const nom = String(d.name || "").trim(); if (!/^\w{3,16}$/.test(nom)) non("Ungültiger Name: 3 bis 16 Buchstaben, Ziffern oder _."); habitues = habitues.filter((h) => h.name !== nom); if (d.op === "add") habitues.push({ name: nom, op: !!d.operator }); noter(d.op === "add" ? "habitue_add" : "habitue_remove", "", nom); return { players: habitues }; }
      case "POST /api/eula": if (d.accept !== true) non("hake das Kästchen an, um die Lizenz zu akzeptieren"); licence = { by: MOI, at: mnt() }; noter("licence"); return { eula: licence };
      case "GET /api/disk": return disque();
      case "POST /api/disk": mesure = mnt(); mesureFin = mnt() + 3; return { ok: true };
      case "GET /api/admin/presence": return presence(Math.max(1, Math.min(90, +q.days || 7)), q.world);
      case "GET /api/admin/logs": return journalPage(q.q, q.level, +q.lines || 300);
      case "GET /api/admin/audit": return { entries: audit.slice(0, 200).map((x) => ({ ...x, a: ACTES[x.a] || x.a })) };
      case "GET /api/mods": return listeMods(m());
      case "GET /api/mods/search": { const w = q.world ? m() : null; return chercher(q.q || "", w ? w.chargeur : q.loader, w ? w.mc : q.mc, q.source); }
      case "POST /api/mods/check": { const w = m(); if (w.mods.length) verifs[w.id] = { running: true, done: 0, total: w.mods.length }; return { running: true, done: 0, total: w.mods.length }; }
      case "POST /api/mods/toggle": { const x = unMod(m(), d.file); x.enabled = !!d.enabled; noter(x.enabled ? "mod_active" : "mod_desactive", d.world, d.file); return { ok: true, file: x.file, enabled: x.enabled }; }
      case "POST /api/mods/delete": { const w = m(), x = unMod(w, d.file); w.mods = w.mods.filter((y) => y !== x); noter("mod_supprime", w.id, d.file); return { ok: true, name: x.name }; }
      case "POST /api/mods/update": { const x = unMod(m(), d.file); noter("mod_maj", d.world, d.file); return mettreAJour(x); }
      case "POST /api/mods/update_all": { const L = m().mods.filter((x) => x.update).map(mettreAJour); noter("mods_maj_tous", d.world, `${L.length} aktualisiert, 0 Fehler`); return { updated: L, failed: [] }; }
      case "POST /api/mods/install": { const w = m(), c = CATALOGUE.find((x) => x.id === d.project_id) || non("Mod nicht gefunden."); if (w.mods.some((x) => x.modid === c.id.replace(/-/g, "_"))) return { added: [], log: [`${c.nom} ist schon vorhanden`] }; const x = mod(c.id, "1.0.0"); w.mods.push(x); noter("mod_installe", w.id, x.file); return { ok: true, added: [x.file], file: x.file, log: [] }; }
      case "POST /api/mods/upload": { const w = m(), f = String(q.name || ""); if (!/\.jar$/i.test(f)) non("Es braucht eine .jar-Datei."); w.mods = w.mods.filter((x) => x.file !== f); w.mods.push({ file: f, name: f.replace(/\.jar$/i, ""), title: "", version: "", size: o.body?.size || 0, modid: "", enabled: true, update: false, latest: "", known: false, url: "" }); Demo.info("Nur der Dateiname wird verwendet: Nichts wird gesendet."); noter("mod_ajoute", w.id, f); return { ok: true, file: f }; }
      case "GET /api/upgrade": { const w = present(m()); return { loader: w.chargeur, mc: w.mc, versions: VERSIONS, days: 30, space: place(w.size + SURPLUS), space_down: place(w.size * 2 + SURPLUS) }; }
      case "GET /api/upgrade/mods": return { mods: m().mods.map((x) => ({ file: x.file, name: x.name, enabled: x.enabled, known: x.known, near: [], mcs: CATALOGUE.find((c) => c.id.replace(/-/g, "_") === x.modid)?.mcs || [] })) };
      case "GET /api/upgrade/report": return { report: bilans[m().id] || null };
      case "GET /api/worldzip": return { world: q.world, zip: zips[m().id] || null, keep_hours: 48 };
      case "GET /api/clientpack": return { world: q.world, exports: Object.values(packs[m().id] || {}), curseforge: cle };
      case "GET /api/modpacks": return { staged: prets.map((a) => ({ ...a, space: place(a.estimate) })), saves: Object.values(saves).filter((s) => s.offset >= s.size).map(saveRendue), curseforge: { configured: cle, from_env: false }, free: libre(), reserve: RESERVE, root: "/donnees/mondes", java: ["17", "21", "25"], ram_default: 6, ram_max: 12, admin: true };
      case "POST /api/modpacks/blank": if (!(d.loader in LOADERS)) non("Unbekannter Loader."); if (!/^\d+\.\d+(\.\d+)?$/.test(d.mc || "")) non("Ungültige Minecraft-Version (z. B. 1.21.1)"); return preparer({ kind: "blank", source: "leere Welt", name: d.name || `Survival ${d.mc}`, mc: d.mc, loader: d.loader });
      case "POST /api/modpacks/drop": { const i = prets.findIndex((a) => a.token === d.token); if (i >= 0) { noter("pack_supprime", "", prets[i].name); prets.splice(i, 1); } return { ok: true }; }
      case "POST /api/modpacks/fetch": if (!String(d.source || "").trim()) non("Link oder Code einfügen"); Demo.info("Die Demo ruft diesen Link nicht ab: Sie bereitet ein erfundenes Modpack vor."); return ajouter([tache("fetch", null, "Abruf des Modpacks", { source: String(d.source) })], "modpack_recupere");
      case "POST /api/modpacks/create": return creer(d);
      case "POST /api/modpacks/cfkey": cle = !!d.key; noter(cle ? "cle_ajoutee" : "cle_retiree"); return { ok: true };
      case "POST /api/saves/begin": { const s = Object.values(saves).find((x) => x.name === d.name && x.size === d.size) || { token: jeton(), name: String(d.name || "save").replace(/\.zip$/i, ""), size: Math.max(1, d.size || 1), offset: 0 }; saves[s.token] = s; return saveRendue(s); }
      case "POST /api/saves/chunk": { const s = saves[q.token] || non("Unbekannter Upload."); s.offset = Math.min(s.size, s.offset + saveRendue(s).chunk); if (s.offset >= s.size) Demo.info("Nur Name und Grösse der Datei werden verwendet: Nichts wird gesendet."); return saveRendue(s); }
    }
  };

  // L'envoi d'un modpack passe par XMLHttpRequest : même chose, sans réseau et sans lire le fichier.
  window.XMLHttpRequest = class {
    constructor() { this.upload = {}; this.status = 0; this.responseText = ""; }
    open(methode, adresse) { this.nom = new URL(adresse, location.origin).searchParams.get("name") || "pack"; }
    setRequestHeader() {}
    async send(f) {
      for (let i = 1; i <= 5; i++) { await Demo.attendre(180); this.upload.onprogress?.({ lengthComputable: true, loaded: (f.size * i) / 5, total: f.size }); }
      if (/\.(zip|mrpack)$/i.test(this.nom)) { const a = preparer({ kind: /mrpack$/i.test(this.nom) ? "mrpack" : "serverpack", source: "erfundener Inhalt, nur der Dateiname wird verwendet", name: this.nom.replace(/\.\w+$/, "").slice(0, 60), mc: "1.21.1", loader: "fabric", mods_count: 34, archive_size: f.size }); this.status = 200; this.responseText = JSON.stringify(a); Demo.info("Die Datei wird weder gelesen noch gesendet: Die Demo erfindet ihren Inhalt."); }
      else { this.status = 409; this.responseText = JSON.stringify({ error: "Es braucht eine .zip- oder .mrpack-Datei." }); }
      this.onload?.();
    }
  };
})();
