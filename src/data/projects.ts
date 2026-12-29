// Projets web présentés sur l'accueil et sur /sites-web/.
// Une seule source : ajouter un projet ici le fait apparaître aux deux endroits.

export type ProjectStatus = 'client' | 'perso' | 'libre';

export interface WebProject {
  slug: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  date: string;
  /** Image de couverture (dans /public). Sans image, la carte affiche la couverture « site ». */
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  /** Carte complète seulement (/sites-web/). */
  need?: string;
  work: string;
  result?: string;
  tags: string[];
  href: string;
  /** Page de ce site qui raconte le projet (src/data/etudes.ts). */
  page?: string;
  linkLabel: string;
  external?: boolean;
}

export const statusLabel: Record<ProjectStatus, string> = {
  client: 'Projet client',
  perso: 'Projet perso',
  libre: 'Open source',
};

export const webProjects: WebProject[] = [
  {
    slug: 'garage-darbellay',
    title: 'Garage Darbellay',
    subtitle: 'Garage multimarques à Martigny',
    status: 'client',
    date: 'Octobre 2026',
    image: '/media/img/projets/site-garage-darbellay-martigny.jpg',
    imageAlt: 'Site du Garage Darbellay à Martigny, sur ordinateur et sur téléphone',
    need: 'Atelier, location de véhicules et occasions étaient dispersés, sans site pour les réunir.',
    work: 'Un site responsive qui réunit les trois activités, avec horaires, services et prise de contact directe.',
    result: 'Une seule adresse pour le garage, alignée avec la fiche Google, et des informations à jour partout.',
    tags: ['Astro', 'Cloudflare', 'Référencement local'],
    href: 'https://garage-darbellay.ch',
    page: '/sites-web/garage-darbellay/',
    linkLabel: 'Voir le site',
    external: true,
  },
  {
    slug: 'bionimaux',
    title: 'Bionimaux',
    subtitle: 'Boutique d’aquariophilie à Lausanne',
    status: 'client',
    date: 'Novembre 2026',
    image: '/media/img/projets/site-bionimaux-lausanne.jpg',
    imageAlt: 'Site de la boutique Bionimaux à Lausanne, sur ordinateur et sur téléphone',
    need: 'Présenter l’entretien et la création d’aquariums sur mesure, tout en gérant le catalogue d’espèces en autonomie.',
    work: 'Un site sur mesure avec catalogue d’espèces, fiches détaillées et espace gérant sécurisé pour tout mettre à jour sans coder.',
    result: 'Une vitrine complète hébergée sur un VPS dédié, que la boutique administre elle-même.',
    tags: ['Next.js', 'PostgreSQL', 'Espace gérant'],
    href: 'https://bionimaux.ch',
    page: '/sites-web/bionimaux/',
    linkLabel: 'Voir le site',
    external: true,
  },
  {
    slug: 'mayoraz-net',
    title: 'mayoraz-net.ch',
    subtitle: 'Ce portfolio, conçu de A à Z',
    status: 'perso',
    date: '2026',
    need: 'Un endroit pour montrer mes projets, mon homelab et mes builds, qui reste rapide et simple à faire évoluer.',
    work: 'Un site statique en quatre langues, thème clair et sombre, recherche globale et statut des serveurs en direct.',
    result: 'Déployé automatiquement à chaque modification, sans serveur à maintenir.',
    tags: ['Astro', 'Cloudflare Workers', 'CI/CD'],
    href: 'https://github.com/Tom1419-git/mayoraz-net',
    linkLabel: 'Voir le code',
    external: true,
  },
];
