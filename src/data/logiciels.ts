// Logiciels open source publiés sur GitHub : cartes de l'accueil et de /autres-projets/, et une page chacun
// (/autres-projets/<slug>/, src/components/Logiciel.astro). Chaque texte d'ici doit aussi être dans
// src/data/langues/{en,de,it}.json. Que des faits écrits dans le README du projet : ni chiffre ni avis inventé.
// Une image en « -fr » a sa jumelle en « -en », servie aux autres langues (scripts/langues.mjs).
import type { WebProject } from './projects';

export interface Logiciel extends WebProject {
  image: string;
  imageAlt: string;
  page: string;
  demo?: string;
  logo: string;
  titre: string;
  description: string;
  accroche: string;
  intro: string;
  technique: string;
  langages: string[];
  interface: string;
  besoin: string[];
  points: [string, string][];
  captures: { image: string; legende: string; largeur: number; hauteur: number }[];
  installer: string;
  commandes: string;
  aSavoir: string[];
  comparaison: [string, string][];
  questions: [string, string][];
}

const depot = (slug: string) => `https://github.com/Tom1419-git/${slug}`;
const commun = { status: 'libre', date: 'Décembre 2026', linkLabel: 'Voir le code', external: true } as const;

export const logiciels: Logiciel[] = [
  {
    ...commun,
    slug: 'zikasso',
    title: 'Zikasso',
    subtitle: 'Un service de musique, chez soi',
    logo: '/media/img/projets/zikasso-logo.svg',
    image: '/media/img/projets/zikasso-fr.jpg',
    imageAlt: 'Zikasso : l’accueil sur ordinateur et le lecteur sur téléphone',
    work: 'Un dossier de musique devient un vrai service d’écoute, pour soi et ses proches : chacun a son compte, ses playlists et ses statistiques.',
    tags: ['Rust', 'Navidrome', 'Docker'],
    href: depot('zikasso'),
    page: '/autres-projets/zikasso/',
    titre: 'Zikasso : serveur de musique chez soi, avec Navidrome',
    description: 'Serveur de musique open source à héberger chez soi : interface web sur Navidrome, comptes pour les proches, SSO, playlists partagées et paroles. Avec Docker.',
    accroche: 'Écoutez votre musique chez vous.',
    intro: 'Zikasso est un serveur de musique open source à installer chez soi : une application web posée sur Navidrome, pour vous et vos proches. Elle s’ouvre dans un navigateur, sur ordinateur ou sur téléphone.',
    technique: 'Rust · Navidrome',
    langages: ['Rust', 'JavaScript'],
    interface: 'Français et anglais',
    besoin: [
      'Garder sa musique à la maison ne devrait pas obliger à renoncer au confort d’une application d’écoute : playlists, paroles, reprise d’un appareil à l’autre.',
      'Navidrome range la bibliothèque en coulisses. Zikasso s’occupe du reste : l’interface, les comptes et le partage.',
    ],
    points: [
      ['Écouter', 'Favoris, mix personnel, radio à partir d’un titre, file d’attente, fondu enchaîné, égaliseur, paroles qui défilent et minuteur.'],
      ['À plusieurs', 'Des comptes simples, créés dans l’application, ou une connexion unique avec OpenID Connect.'],
      ['Partager', 'Une playlist à plusieurs, en écoute ou en modification, ou un lien avec une date de fin.'],
      ['Sur le téléphone', 'Derrière une adresse HTTPS, Zikasso s’installe sur l’écran d’accueil et garde un mode hors ligne.'],
      ['À son goût', 'Neuf thèmes, des couleurs qui suivent la pochette et des playlists avec leur propre image.'],
    ],
    captures: [
      { image: 'zikasso-themes-fr', legende: 'Deux des neuf thèmes, clair et Nord.', largeur: 1600, hauteur: 1000 },
      { image: 'zikasso-lecture-fr', legende: 'Le lecteur en plein écran, avec les paroles.', largeur: 1600, hauteur: 1000 },
      { image: 'zikasso-annee-fr', legende: 'Le récapitulatif de l’année, visible par chacun pour soi.', largeur: 1600, hauteur: 1000 },
    ],
    installer: 'Il faut Git et Docker avec Compose. Le guide du dépôt explique chaque étape, à la main ou avec l’aide d’une IA.',
    commandes: 'git clone https://github.com/Tom1419-git/zikasso.git\ncd zikasso\ncp .env.example .env\ndocker compose up -d',
    comparaison: [
      ['Navidrome seul', 'Il a déjà son interface web, plusieurs comptes et de nombreuses applications compatibles. C’est plus léger : si cela vous suffit, prenez-le. Zikasso ajoute par-dessus sa propre interface, le SSO intégré et les playlists à plusieurs.'],
      ['Jellyfin', 'Le bon choix si vous voulez aussi vos films et vos séries au même endroit. Zikasso ne s’occupe que de musique.'],
      ['Un abonnement comme Spotify', 'Un abonnement apporte un catalogue. Zikasso n’en a pas : il lit les fichiers de musique que vous possédez déjà.'],
    ],
    questions: [
      ['Est-ce que c’est gratuit ?', 'Oui, le code est sous licence MIT. Il reste à votre charge la machine qui reste allumée et son électricité.'],
      ['J’ai déjà un Navidrome, puis-je le garder ?', 'Il n’est pas touché, mais Zikasso installe le sien : les comptes et les playlists de votre Navidrome ne sont pas repris.'],
      ['Est-ce que ça marche sur un Raspberry Pi ?', 'Ce n’est pas encore essayé, comme les autres machines ARM et Docker sur Windows ou Mac. Les essais se font sur Linux 64 bits.'],
      ['Peut-on écouter hors de la maison ?', 'Oui, en passant par un proxy HTTPS ou un VPN. N’ouvrez pas le port de Zikasso directement sur Internet.'],
    ],
    aSavoir: [
      'Zikasso ne fournit aucune musique et n’est pas lié à Navidrome. Les artistes, titres et pochettes des captures sont inventés.',
    ],
  },
  {
    ...commun,
    slug: 'tikube',
    title: 'Tikube',
    subtitle: 'Des mondes Minecraft, depuis une page web',
    logo: '/media/img/projets/tikube-logo.svg',
    image: '/media/img/projets/tikube.jpg',
    imageAlt: 'Tikube : le tableau de bord d’un monde Minecraft, à côté d’un petit cube rouge',
    work: 'Créer, lancer et sauvegarder ses mondes Minecraft Java sans retenir de commandes. Un monde vide s’endort, un joueur connu le réveille. Projet non officiel.',
    tags: ['Python', 'Minecraft Java', 'Docker'],
    href: depot('tikube'),
    page: '/autres-projets/tikube/',
    demo: '/demos/tikube/',
    titre: 'Tikube : panel Minecraft Java en français, chez soi',
    description: 'Héberger un serveur Minecraft Java chez soi, depuis une page web en français : modpacks, mise en veille, sauvegardes. Open source, non officiel, avec Docker.',
    accroche: 'Vos mondes, sur votre machine.',
    intro: 'Tikube est un panneau web en français pour héberger un serveur Minecraft Java chez soi : on y crée, lance et sauvegarde ses mondes, et les amis peuvent avoir leur propre compte.',
    technique: 'Python · rclone',
    langages: ['Python', 'JavaScript'],
    interface: 'Français',
    besoin: [
      'Jouer entre amis demande un serveur. Le tenir soi-même oblige souvent à retenir des commandes, et le louer revient à payer un hébergeur de jeux.',
      'Tikube met tout dans une page web : les mondes, les mods, les joueurs et les sauvegardes.',
    ],
    points: [
      ['Un monde en quelques clics', 'Vanilla, Fabric, Forge, NeoForge ou Quilt, ou un modpack Modrinth ou CurseForge. La bonne version de Java s’installe toute seule.'],
      ['Il dort quand personne ne joue', 'Le monde s’arrête quand il est vide, et un joueur connu le réveille en se connectant.'],
      ['Des sauvegardes vérifiées', 'Chaque jour ou chaque semaine, avec une restauration depuis la page.'],
      ['Les mods', 'Recherche, mises à jour et pack prêt à envoyer aux amis.'],
      ['Partager les commandes, pas les clés', 'Propriétaire, administrateur ou membre : chacun voit ce qui le concerne.'],
    ],
    captures: [
      { image: 'tikube-mondes', legende: 'Les mondes : celui qui tourne a les yeux ouverts, les autres dorment.', largeur: 1600, hauteur: 1000 },
      { image: 'tikube-telephones', legende: 'Sur téléphone, avec trois thèmes différents.', largeur: 1600, hauteur: 850 },
      { image: 'tikube-themes', legende: 'Neuf des quinze thèmes.', largeur: 1600, hauteur: 780 },
    ],
    installer: 'Il faut une machine Linux 64 bits avec au moins 6 Go de mémoire et 15 Go de disque libres, Git et Docker avec Compose. Le guide du dépôt explique la suite.',
    commandes: 'git clone https://github.com/Tom1419-git/tikube.git\ncd tikube\ndocker compose up -d --build\ndocker compose logs panel',
    comparaison: [
      ['Minepanel', 'Plus complet : plusieurs serveurs à la fois, Java et Bedrock, plusieurs langues. Il pilote Docker pour créer ses serveurs. Tikube fait moins, un seul monde à la fois, mais tient dans un conteneur qui n’a pas accès à Docker.'],
      ['Crafty Controller, Pterodactyl', 'Des panneaux établis. Crafty gère Java et Bedrock, Pterodactyl héberge de nombreux jeux. À préférer si vous avez plusieurs serveurs à faire tourner en même temps.'],
      ['Un hébergeur de jeux', 'Rien à installer ni à maintenir, contre un abonnement. Tikube demande une machine à vous et un peu de soin.'],
    ],
    questions: [
      ['Est-ce que c’est gratuit ?', 'Oui, le code est sous licence MIT. La machine et son électricité restent à votre charge, et chaque joueur doit avoir Minecraft.'],
      ['Quelle machine faut-il ?', 'Linux 64 bits, au moins 6 Go de mémoire et 15 Go de disque libres. Un gros modpack demande plutôt 12 à 16 Go de mémoire.'],
      ['Les amis peuvent-ils jouer depuis chez eux ?', 'Oui, en ouvrant le port 25565 vers la machine, puis en les ajoutant dans la page Joueurs.'],
      ['Minecraft Bedrock est-il pris en charge ?', 'Non, seulement l’édition Java, avec un seul monde en marche à la fois.'],
    ],
    aSavoir: [
      'Un seul monde tourne à la fois, et seule l’édition Java est prise en charge. Les mondes et les joueurs des captures sont inventés.',
      'Tikube est un projet indépendant : il n’est ni officiel, ni approuvé par Mojang ou Microsoft, ni lié à eux.',
    ],
  },
  {
    ...commun,
    slug: 'infracarnet',
    title: 'Infracarnet',
    subtitle: 'La mémoire d’une infra, pour soi et pour son IA',
    logo: '/media/img/projets/infracarnet-logo.svg',
    image: '/media/img/projets/infracarnet-fr.jpg',
    imageAlt: 'Infracarnet : les tâches et les derniers travaux d’une infra d’exemple, sur ordinateur et sur téléphone',
    work: 'Un carnet que l’IA lit en arrivant et complète en partant : fiches, journal, tâches et carte, dans de simples fichiers texte.',
    tags: ['Python', 'Fichiers texte', 'Docker'],
    href: depot('infracarnet'),
    page: '/autres-projets/infracarnet/',
    demo: '/demos/infracarnet/',
    titre: 'Infracarnet : documenter son homelab, pour soi et son IA',
    description: 'Outil open source pour documenter son homelab ou ses serveurs : fiches, journal et tâches en fichiers texte, lus par Claude Code ou un assistant MCP.',
    accroche: 'La mémoire de votre infra.',
    intro: 'Infracarnet sert à documenter son homelab ou ses serveurs : un carnet que votre IA, Claude Code par exemple, lit en arrivant et remplit en partant. Vous lisez la même chose dans une page web.',
    technique: 'Python, sans dépendance',
    langages: ['Python', 'JavaScript'],
    interface: 'Français et anglais',
    besoin: [
      'Une IA qui aide sur un serveur repart de zéro à chaque session : elle redemande tout, ou invente une adresse.',
      'Infracarnet lui donne une mémoire, que l’on peut relire et corriger. Tout reste chez soi, dans des fichiers texte, sans base de données.',
    ],
    points: [
      ['Des fiches', 'Une par machine ou service : à quoi il sert, comment y accéder et ce qu’il faut savoir.'],
      ['Un journal', 'Ce qui a été fait, ce qui a été vérifié et comment revenir en arrière.'],
      ['Des tâches', 'Pour soi ou pour une IA, avec leur priorité.'],
      ['Une carte', 'Des câbles entre les machines et les services qui dépendent les uns des autres.'],
      ['Des arrêts voulus', 'Ce qui est éteint exprès est marqué, pour que personne ne le rallume.'],
    ],
    captures: [
      { image: 'infracarnet-accueil-fr', legende: 'L’accueil : les tâches, les arrêts voulus et les derniers travaux.', largeur: 1600, hauteur: 1010 },
      { image: 'infracarnet-carte-fr', legende: 'La carte : qui dépend de quoi.', largeur: 880, hauteur: 495 },
      { image: 'infracarnet-ia-fr', legende: 'La vue de l’IA : exactement ce qu’elle reçoit.', largeur: 880, hauteur: 495 },
    ],
    installer: 'Il faut Git et Docker avec Compose. Le guide du dépôt explique chaque étape, à la main ou avec l’aide d’une IA.',
    commandes: 'git clone https://github.com/Tom1419-git/infracarnet.git\ncd infracarnet\ncp .env.example .env\ndocker compose up -d --build\ndocker compose logs',
    comparaison: [
      ['Un fichier CLAUDE.md', 'Pour une ou deux machines, il suffit. Infracarnet devient utile quand il faut des fiches, un journal avec retour en arrière, des tâches et une page à consulter soi-même.'],
      ['Un wiki comme BookStack ou Wiki.js', 'Plus adapté aux longs textes écrits à plusieurs. Infracarnet n’a qu’un utilisateur, et vise des notes courtes qu’une IA peut lire et écrire.'],
      ['Homelable', 'Dessine votre réseau, le scanne et surveille son état, avec aussi un serveur MCP. Infracarnet ne scanne et ne surveille rien : il garde ce qui a été fait, pourquoi, et ce qui reste à faire.'],
    ],
    questions: [
      ['Faut-il une IA pour s’en servir ?', 'Non. La page web et les commandes fonctionnent seules. L’IA est un lecteur et un rédacteur de plus.'],
      ['Quels assistants sont pris en charge ?', 'Claude Code charge le résumé tout seul par un hook. Un assistant qui parle MCP passe par la commande mcp, avec un mode lecture seule. Pour les autres, on copie le texte depuis la page.'],
      ['Où vont mes données ?', 'Elles restent sur votre machine, en fichiers texte. Ce que votre IA lit part chez son fournisseur : n’y écrivez que ce que vous accepteriez de lui dire.'],
      ['Docker est-il obligatoire ?', 'Non. Sur Linux ou macOS, Git et Python 3.9 ou plus récent suffisent. Sur Windows, passez par Docker ou WSL.'],
    ],
    aSavoir: [
      'Infracarnet montre ce qui est écrit dans le carnet : il ne surveille pas les machines. L’infra des captures est entièrement inventée.',
    ],
  },
];
