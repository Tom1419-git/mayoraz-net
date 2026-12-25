// Plan de réseau de l'accueil : un arrêt par projet, dans l'ordre du temps.
// Début du homelab (juillet 2025) donné par Thomas, connexion unique d'après le Carnet.
// Autres dates reprises des pages du site (autres-projets, projets-csharp, projects.ts) et des dépôts.
// Un texte ajouté ici doit aussi l'être dans src/data/langues/{en,de,it}.json.

export type Ligne = 'etml' | 'clients' | 'perso';

export interface Arret {
  ligne: Ligne;
  date: string;
  titre: string;
  note: string;
  href: string;
  futur?: boolean;
}

export const lignes: { id: Ligne; nom: string }[] = [
  { id: 'etml', nom: 'École' },
  { id: 'clients', nom: 'Clients' },
  { id: 'perso', nom: 'Homelab et perso' },
];

export const arrets: Arret[] = [
  { ligne: 'etml', date: 'Août 2024', titre: "Début à l'ETML", note: 'Apprentissage, voie Infra', href: '/a-propos/' },
  { ligne: 'etml', date: 'Juin 2025', titre: 'Script PowerShell', note: 'Collecte sur plusieurs PC', href: '/autres-projets/' },
  { ligne: 'perso', date: 'Juillet 2025', titre: 'Homelab', note: 'Mon serveur à la maison', href: '/homelab/' },
  { ligne: 'etml', date: 'Octobre 2025', titre: "Réseau d'une commune", note: 'Conception et simulation', href: '/autres-projets/' },
  { ligne: 'etml', date: 'Janvier 2026', titre: 'Challenge cyber', note: 'Défendre, puis attaquer', href: '/autres-projets/' },
  { ligne: 'clients', date: 'Février 2026', titre: 'Cabinet Dentaire Tivoli', note: 'Plateforme de gestion', href: '/autres-projets/' },
  { ligne: 'perso', date: 'Juin 2026', titre: 'mayoraz-net.ch', note: 'Ce portfolio', href: '/sites-web/' },
  { ligne: 'perso', date: 'Septembre 2026', titre: 'Vektor', note: 'Assistant IA du homelab', href: 'https://github.com/Tom1419-git/vektor' },
  { ligne: 'clients', date: 'Octobre 2026', titre: 'Garage Darbellay', note: 'Site web, Martigny', href: 'https://garage-darbellay.ch' },
  { ligne: 'clients', date: 'Novembre 2026', titre: 'Bionimaux', note: 'Site web, Lausanne', href: 'https://bionimaux.ch' },
  { ligne: 'perso', date: 'Novembre 2026', titre: 'Connexion unique', note: 'Authentik et passkeys', href: '/homelab/' },
  { ligne: 'perso', date: 'Décembre 2026', titre: 'Sonora', note: 'Lecteur de musique en Rust', href: '/autres-projets/' },
  { ligne: 'etml', date: '2028', titre: 'CFC et maturité', note: 'Prochain terminus', href: '/a-propos/', futur: true },
];
