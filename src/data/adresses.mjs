// Adresse de chaque page dans chaque langue. Une seule source : menu de langue, hreflang,
// plan du site et fabrication des pages traduites (scripts/langues.mjs).
export const LANGUES = ['fr', 'en', 'de', 'it'];
export const SITE = 'https://mayoraz-net.ch';

const p = (fr, en, de, it, plus = {}) => ({ fr, en: `/en${en}`, de: `/de${de}`, it: `/it${it}`, ...plus });

export const PAGES = [
  p('/', '/', '/', '/'),
  p('/a-propos/', '/about/', '/ueber-mich/', '/chi-sono/'),
  p('/sites-web/', '/websites/', '/websites/', '/siti-web/'),
  p('/sites-web/garage-darbellay/', '/websites/garage-darbellay/', '/websites/garage-darbellay/', '/siti-web/garage-darbellay/'),
  p('/sites-web/bionimaux/', '/websites/bionimaux/', '/websites/bionimaux/', '/siti-web/bionimaux/'),
  // Écrite à part dans chaque langue (src/data/offre.ts), donc pas fabriquée par scripts/langues.mjs.
  p('/creation-site-internet/', '/web-design-lausanne/', '/website-erstellen-lassen/', '/creazione-siti-web/', { aPart: true }),
  // Écrite à part elle aussi (src/data/analyse.ts).
  p('/analyse-site-internet/', '/free-website-check/', '/website-check/', '/analisi-sito-web/', { aPart: true }),
  // Écrite à part (src/data/guide.ts).
  p('/guide-prix-site-internet/', '/website-prices/', '/website-kosten/', '/prezzi-sito-web/', { aPart: true }),
  p('/builds-pc/', '/pc-builds/', '/pc-eigenbau/', '/pc-assemblati/'),
  p('/autres-projets/', '/other-projects/', '/weitere-projekte/', '/altri-progetti/'),
  p('/autres-projets/zikasso/', '/other-projects/zikasso/', '/weitere-projekte/zikasso/', '/altri-progetti/zikasso/'),
  p('/autres-projets/tikube/', '/other-projects/tikube/', '/weitere-projekte/tikube/', '/altri-progetti/tikube/'),
  p('/autres-projets/infracarnet/', '/other-projects/infracarnet/', '/weitere-projekte/infracarnet/', '/altri-progetti/infracarnet/'),
  p('/autres-projets/alpine-tv-home/', '/other-projects/alpine-tv-home/', '/weitere-projekte/alpine-tv-home/', '/altri-progetti/alpine-tv-home/'),
  p('/homelab/', '/homelab/', '/homelab/', '/homelab/'),
  p('/tutoriels/', '/tutorials/', '/anleitungen/', '/guide/'),
  p('/jeu/', '/quiz/', '/quiz/', '/quiz/'),
  p('/contact/', '/contact/', '/kontakt/', '/contatti/'),
  p('/confidentialite/', '/privacy/', '/datenschutz/', '/privacy/'),
  p('/cgu/', '/terms/', '/nutzungsbedingungen/', '/condizioni-uso/'),
  // Hors des moteurs de recherche.
  p('/contact/merci/', '/contact/thank-you/', '/kontakt/danke/', '/contatti/grazie/', { cachee: true }),
  p('/jeu-trex/', '/admin-run/', '/admin-run/', '/admin-run/', { cachee: true }),
];

/** Les quatre adresses de la page dont on donne une adresse, dans n'importe quelle langue. */
export const versionsDe = (chemin) => PAGES.find((page) => LANGUES.some((l) => page[l] === chemin));
