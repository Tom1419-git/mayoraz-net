// Offre de sites web : une seule source pour les prix, la page et les données structurées.
// Entrée à 600 CHF décidée par Thomas le 25/12/2026, 1300 CHF le 26/10/2026 ; contenu du suivi à 69 CHF décidé le 24/12/2026.

export interface Formule {
  nom: string;
  prix: number;
  pour: string;
  points: string[];
}

export const formules: Formule[] = [
  {
    nom: 'Site vitrine',
    prix: 600,
    pour: 'Pour être trouvé et contacté.',
    points: ['Quelques pages', 'Formulaire de contact', 'Lisible sur téléphone', 'Première année comprise'],
  },
  {
    nom: 'Site que vous gérez vous-même',
    prix: 1300,
    pour: 'Pour changer vos textes et vos photos sans moi.',
    points: ['Tout le site vitrine', 'Un espace pour modifier vos textes et vos photos', 'Première année comprise'],
  },
];

export const suivi = 69;

export const faq = [
  {
    q: 'Combien coûte un site internet pour un commerce à Lausanne ?',
    a: `Chez moi, un site vitrine de quelques pages avec un formulaire de contact commence à 600 CHF, première année comprise. Un site que vous modifiez vous-même commence à 1300 CHF. Le prix évolue selon votre projet. Ensuite, le suivi coûte ${suivi} CHF par an.`,
  },
  {
    q: 'Que comprend le suivi à 69 CHF par an ?',
    a: 'Le renouvellement du nom de domaine, la surveillance du site, deux petites modifications par an et un bilan de l’année. Les changements plus importants font l’objet d’un devis séparé.',
  },
  {
    q: 'La maquette gratuite m’engage-t-elle ?',
    a: 'Non. Vous voyez à quoi votre page d’accueil pourrait ressembler. Si elle ne vous plaît pas, vous ne devez rien.',
  },
  {
    q: 'Et si je ne veux plus continuer ?',
    a: 'Je vous remets le nom de domaine et les fichiers du site. Vous pouvez les confier à quelqu’un d’autre.',
  },
  {
    q: 'Travaillez-vous en dehors de Lausanne ?',
    a: 'Oui, dans toute la Suisse romande. Le Garage Darbellay, par exemple, est à Martigny. Tout peut se faire à distance.',
  },
];
