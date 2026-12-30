// Pages de projet client : /sites-web/<slug>/ (src/components/Etude.astro).
// Titre, sous-titre, technique et lien du site viennent de projects.ts. Chaque texte d'ici doit aussi être
// dans src/data/langues/{en,de,it}.json. Que des faits vérifiables sur le site du client : pas de chiffre ni d'avis inventé.

export interface Etude {
  slug: string;
  titre: string;
  description: string;
  accroche: string;
  intro: string;
  lieu: string;
  miseEnLigne: string;
  besoin: string[];
  choix: [string, string][];
  points: [string, string][];
  captures: { image: string; legende: string }[];
  /** Notes Lighthouse sur téléphone, page d'accueil, médiane de trois passages. Toujours datées. */
  mesures: { date: string; valeurs: [string, string][]; note?: string };
  resultat: string[];
}

export const etudes: Etude[] = [
  {
    slug: 'garage-darbellay',
    titre: 'Garage Darbellay à Martigny : création du site web | Thomas Mayoraz',
    description: 'Comment j’ai créé le site du Garage Darbellay à Martigny : atelier, location et véhicules d’occasion réunis sur un seul site rapide. Besoin, travail et captures.',
    accroche: 'Trois activités, un seul site.',
    intro: 'Un garage multimarques qui répare, loue et vend des véhicules. Le site montre les trois et mène vite au bon contact.',
    lieu: 'Martigny, Valais',
    miseEnLigne: '21 octobre 2026',
    besoin: [
      'Avant ce projet, le garage n’avait pas de site web.',
      'Le garage a trois métiers : l’atelier, la location et la vente de véhicules. Aucun site ne les réunissait, alors que chaque client cherche une information différente.',
      'Il fallait donc un site clair, où l’on trouve en quelques secondes la bonne prestation, les horaires et la façon de joindre le garage.',
    ],
    choix: [
      ['Des pages préparées à l’avance', 'Le contenu change peu. Sans base de données ni extensions, il y a moins de choses qui peuvent tomber en panne.'],
      ['Les annonces restent sur AutoScout24', 'Le garage y publie déjà ses véhicules : le site y renvoie, sans deuxième saisie.'],
    ],
    points: [
      ['Une page par métier', 'Atelier, location et occasions ont chacun leur page, avec leurs prestations et leur bouton de contact.'],
      ['Un contact direct', 'Téléphone, WhatsApp ou e-mail : le client choisit, sans formulaire à remplir.'],
      ['Des occasions toujours justes', 'La page présente les véhicules et renvoie vers les annonces AutoScout24 du garage.'],
      ['Compris par Google', 'Horaires, adresse et services sont aussi écrits dans un format que les moteurs de recherche savent lire.'],
      ['Rapide et sans entretien', 'Des pages simples, servies par Cloudflare : pas de serveur ni d’extension à mettre à jour.'],
    ],
    captures: [
      { image: 'garage-darbellay-atelier', legende: 'L’atelier : les prestations, de la vidange à l’expertise.' },
      { image: 'garage-darbellay-location', legende: 'La location : voitures, minivan neuf places et utilitaire.' },
      { image: 'garage-darbellay-occasions', legende: 'Les occasions : le parc, avec un lien vers chaque annonce.' },
    ],
    mesures: {
      date: 'Page d’accueil mesurée le 30 décembre 2026 avec Lighthouse, profil téléphone, trois passages. La valeur du milieu est indiquée.',
      valeurs: [
        ['Rapidité', '100 sur 100'],
        ['Accessibilité', '100 sur 100'],
        ['Bonnes pratiques', '100 sur 100'],
        ['Référencement technique', '100 sur 100'],
        ['Affichage du plus grand élément', '1,8 s'],
        ['Poids de la page', '495 Ko'],
      ],
      note: 'Le 22 octobre 2026, au lendemain de la mise en ligne, la note de rapidité était de 76 sur 100 : les grandes photos arrivaient sur les téléphones en taille d’ordinateur. J’ai préparé des images adaptées à l’écran.',
    },
    resultat: [
      'Le garage a maintenant une seule adresse à donner pour ses trois activités, avec les mêmes informations que sur sa fiche Google.',
    ],
  },
  {
    slug: 'bionimaux',
    titre: 'Bionimaux à Lausanne : création du site web | Thomas Mayoraz',
    description: 'Comment j’ai créé le site de Bionimaux, boutique d’aquariophilie à Lausanne : catalogue d’espèces, réservation en magasin et espace gérant. Besoin, travail et captures.',
    accroche: 'Un catalogue que la boutique gère seule.',
    intro: 'Une boutique dédiée aux animaux, qui crée et entretient aussi des aquariums. Le site montre les deux, et la boutique le met à jour sans moi.',
    lieu: 'Lausanne, Vaud',
    miseEnLigne: '29 novembre 2026',
    besoin: [
      'La boutique voulait présenter ses poissons et ses reptiles, mais aussi faire connaître son autre métier : créer et entretenir des aquariums chez les particuliers et dans les établissements.',
      'Les arrivages changent souvent. L’équipe devait donc pouvoir modifier le catalogue elle-même, sans toucher au code.',
    ],
    choix: [
      ['Un espace de gestion sur mesure', 'Le catalogue suit les arrivages : la boutique doit pouvoir le modifier le jour même.'],
      ['Un serveur avec une base de données', 'Un catalogue modifiable et des réservations le demandent, contrairement à un site de quelques pages.'],
      ['Le paiement en magasin', 'Le client réserve en ligne et paie sur place : aucun paiement en ligne à installer.'],
    ],
    points: [
      ['Un catalogue d’espèces', 'Une photo, une fiche et le statut de conservation de chaque espèce, avec une recherche et un tri par région du monde.'],
      ['La réservation en magasin', 'Le client prépare son panier en ligne, puis vient chercher et payer sur place.'],
      ['Un espace gérant', 'La boutique ajoute ses arrivages, ses photos et ses textes depuis une page protégée.'],
      ['Les services mis en avant', 'Création d’aquariums, entretien et demande de devis ont leurs propres pages, avec des réalisations en photo.'],
      ['Une version d’essai', 'Chaque nouveauté est essayée sur une copie du site avant d’arriver chez les clients.'],
    ],
    captures: [
      { image: 'bionimaux-catalogue', legende: 'Le catalogue photo, avec sa recherche et ses filtres.' },
      { image: 'bionimaux-creation-aquarium', legende: 'La création d’aquariums, expliquée étape par étape.' },
      { image: 'bionimaux-realisations', legende: 'Les réalisations de la boutique chez ses clients.' },
    ],
    mesures: {
      date: 'Page d’accueil mesurée le 30 décembre 2026 avec Lighthouse, profil téléphone, trois passages. La valeur du milieu est indiquée.',
      valeurs: [
        ['Rapidité', '91 sur 100'],
        ['Accessibilité', '96 sur 100'],
        ['Bonnes pratiques', '96 sur 100'],
        ['Référencement technique', '100 sur 100'],
        ['Affichage du plus grand élément', '3,3 s'],
        ['Poids de la page', '1,1 Mo'],
      ],
    },
    resultat: [
      'La boutique a un site complet qui présente ses animaux et ses services, et qu’elle tient à jour elle-même.',
    ],
  },
];
