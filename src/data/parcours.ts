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
  /** Page du site qui parle du projet, avec l'ancre de l'endroit exact. */
  href: string;
  futur?: boolean;
}

export const lignes: { id: Ligne; nom: string }[] = [
  { id: 'etml', nom: 'École' },
  { id: 'clients', nom: 'Clients' },
  { id: 'perso', nom: 'Homelab et perso' },
];

export const arrets: Arret[] = [
  { ligne: 'etml', date: 'Août 2024', titre: "Début à l'ETML", note: 'Apprentissage, voie Infra', href: '/a-propos/#path-title' },
  { ligne: 'etml', date: 'Juin 2025', titre: 'Script PowerShell', note: 'Collecte sur plusieurs PC', href: '/autres-projets/#script-powershell-de-collecte' },
  { ligne: 'perso', date: 'Juillet 2025', titre: 'Homelab', note: 'Mon serveur à la maison', href: '/homelab/' },
  { ligne: 'etml', date: 'Janvier 2026', titre: 'Challenge cyber', note: 'Défendre, puis attaquer', href: '/autres-projets/#challenge-de-cybersecurite-reseau' },
  { ligne: 'clients', date: 'Février 2026', titre: 'Cabinet Dentaire Tivoli', note: 'Plateforme de gestion', href: '/autres-projets/#cabinet-dentaire-tivoli' },
  { ligne: 'perso', date: 'Juin 2026', titre: 'mayoraz-net.ch', note: 'Ce portfolio', href: '/sites-web/#mayoraz-net' },
  { ligne: 'perso', date: 'Septembre 2026', titre: 'Vektor', note: 'Assistant IA du homelab', href: '/homelab/#vektor-title' },
  { ligne: 'clients', date: 'Octobre 2026', titre: 'Garage Darbellay', note: 'Site web, Martigny', href: '/sites-web/garage-darbellay/' },
  { ligne: 'etml', date: 'Octobre 2026', titre: 'Certificats et proxy', note: 'HTTPS pour IIS et Jenkins', href: '/autres-projets/#serveur-de-certificats-et-reverse-proxy' },
  { ligne: 'perso', date: 'Novembre 2026', titre: 'Connexion unique', note: 'Authentik et passkeys', href: '/homelab/#ha-title' },
  { ligne: 'clients', date: 'Novembre 2026', titre: 'Bionimaux', note: 'Site web, Lausanne', href: '/sites-web/bionimaux/' },
  { ligne: 'perso', date: 'Décembre 2026', titre: 'Trois projets open source', note: 'Zikasso, Tikube et Infracarnet', href: '/autres-projets/#open-source' },
  { ligne: 'etml', date: 'Décembre 2026', titre: 'Mini cloud K3s', note: 'Kubernetes pour une PME', href: '/autres-projets/#mini-cloud-prive-avec-k3s' },
  { ligne: 'etml', date: 'Décembre 2026', titre: 'Annuaire et SSO', note: 'Comptes centralisés', href: '/autres-projets/#annuaire-centralise-et-sso' },
  { ligne: 'etml', date: '2028', titre: 'CFC et maturité', note: 'Prochain terminus', href: '/a-propos/#path-title', futur: true },
];
