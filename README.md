<div align="center">

# Thomas Mayoraz<span>.</span>

**Je construis des sites et des serveurs.**
Portfolio d'un apprenti informaticien à Lausanne : sites web, homelab et PC montés à la main.

[mayoraz-net.ch](https://mayoraz-net.ch) · [Version de dev](https://dev.mayoraz-net.ch) · [Statut des services](https://status.mayoraz-net.ch)

[![CI](https://github.com/Tom1419-git/mayoraz-net/actions/workflows/ci.yml/badge.svg)](https://github.com/Tom1419-git/mayoraz-net/actions/workflows/ci.yml)
[![Astro](https://img.shields.io/badge/Astro-7-0E0E0E?logo=astro&logoColor=white)](https://astro.build)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-E8461A?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-0E0E0E)](LICENSE)

</div>

---

## Ce qu'on y trouve

| Section | Contenu |
|---|---|
| **Projets** | Les sites réalisés pour des commerces de la région (Garage Darbellay, Bionimaux), chacun avec sa page, et ce portfolio |
| **Open source** | [Zikasso](https://github.com/Tom1419-git/zikasso), [Tikube](https://github.com/Tom1419-git/tikube) et [Infracarnet](https://github.com/Tom1419-git/infracarnet), chacun avec sa page |
| **Parcours** | Mes projets au fil du temps, dessinés comme un plan de réseau |
| **Homelab** | Mon infrastructure perso : Proxmox, Docker, connexion unique Authentik, Grafana, alertes Telegram |
| **Builds PC** | Ma machine, montée et testée pièce par pièce |
| **Tutoriels** | Notes et snippets tirés du homelab (Docker, n8n, stack *arr) |
| **Bonus** | Quiz Tech (`src/quiz`, `src/data/quiz`), jeu T-Rex, terminal caché (`Shift + F10`), API CV (`/api/cv.json`) |

Tout le site existe en **français, anglais, allemand et italien**, chaque langue à ses propres adresses.

## Design

La DA « Suisse » : une grille stricte, de grands titres serrés en Inter, des étiquettes en JetBrains Mono et **un seul accent orange**.

| | Clair | Sombre |
|---|---|---|
| Fond | `#F4F3EF` crème | `#0E1013` graphite |
| Texte | `#0E0E0E` | `#F3F5F8` |
| Accent | `#E8461A` (aplats) · `#B5340B` (texte) | `#FF6A3D` |

Le thème suit le réglage de l'appareil (`prefers-color-scheme`). Le bouton de la barre de navigation permet de forcer l'autre mode ; le choix est gardé dans le navigateur.
Toutes les couleurs passent le contraste **WCAG AA** dans les deux modes.

## Stack

- **[Astro](https://astro.build)** en génération statique, avec transitions de page (`ClientRouter`)
- **CSS sans framework** : variables, Grid, Flexbox. Les couleurs sont des tokens dans `public/media/css/main.css`
- **JavaScript sans framework** pour la recherche globale (`Ctrl/Cmd + K`), le choix de la langue, le thème et le formulaire
- **Cloudflare Workers** (assets statiques uniquement : aucun code serveur)
- **Formulaire** protégé par Cloudflare Turnstile, relayé par un webhook n8n auto-hébergé

## Développer

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # build de production dans dist/ (+ traductions, typographie, minification CSS)
npm run verifier  # contrôle de dist/ dans un vrai navigateur (npx playwright install chromium la première fois)
npm run preview   # sert dist/ en local
```

Node 22.12 ou plus récent.

### Traductions

Chaque page est écrite une fois, en français. Un texte traduisible porte un attribut `data-i18n` dont la valeur est le texte français, qui sert de clé dans `src/data/langues/{en,de,it}.json`. `scripts/langues.mjs` fabrique ensuite les autres langues, aux adresses listées dans `src/data/adresses.mjs`. Changer un texte français, c'est donc aussi changer sa clé dans les trois fichiers. Seule la page d'offre est écrite à part dans chaque langue (`src/data/offre.ts`).

### Contrôle des textes

`npm run verifier` ouvre toutes les pages, dans les quatre langues, de 320 à 1440 px. Il cherche les mots seuls en fin de paragraphe, les signes en début de ligne, les mots coupés, ce qui dépasse de l'écran et les liens cassés. Un seul défaut bloque la mise en ligne.

### Images

`CHROME_PATH=... node scripts/brand/generate.mjs images` refait l'image de partage (`og.html`) et les maquettes des sites (`maquette.html`) à partir des captures de `public/media/img/projets/`. L'image passée à `Layout` par `image` est proposée à Google pour ses résultats : elle doit être visible dans la page et sans texte ajouté.

## Déploiement

| Branche | Environnement | Adresse |
|---|---|---|
| `main` | Production | [mayoraz-net.ch](https://mayoraz-net.ch) |
| `dev` | Développement (non indexé) | [dev.mayoraz-net.ch](https://dev.mayoraz-net.ch) |

À chaque push, GitHub Actions construit le site et contrôle les textes. Sur `main` et `dev`, il le déploie sur le Worker correspondant (`mayoraz-net` / `mayoraz-net-dev`, voir `wrangler.jsonc`). La version de dev envoie un en-tête `X-Robots-Tag: noindex` pour rester hors de Google.

## Structure

```
src/
├── pages/                 # Une page par dossier, en français (accueil, sites-web, homelab, builds-pc…)
├── components/
│   ├── home/              # Sections de l'accueil, dont le plan du parcours
│   ├── Etude.astro        # Page d'un projet client
│   ├── Logiciel.astro     # Page d'un logiciel open source
│   ├── Offre.astro        # Page d'offre, commune aux quatre langues
│   ├── ProjectCard.astro  # Carte projet (accueil, /sites-web/ et page d'offre)
│   └── SiteCover.astro    # Couverture « mini-site » de la carte du portfolio
├── data/
│   ├── projects.ts        # Projets web : une seule source pour tout le site
│   ├── etudes.ts          # Textes des pages de projet client
│   ├── logiciels.ts       # Logiciels open source : cartes et pages
│   ├── parcours.ts        # Arrêts du plan
│   ├── adresses.mjs       # Adresse de chaque page dans chaque langue
│   └── langues/           # Traductions
└── layouts/Layout.astro   # Navigation, pied de page, thème, SEO
public/
├── media/css/             # main.css (tokens + composants) et une feuille par page
├── media/js/              # Recherche, thème, langue, formulaire, jeux
└── _redirects · _headers  # Redirections 301 et en-têtes de sécurité
scripts/
├── postbuild.mjs          # Après Astro : traductions, typographie, CSS, police
├── langues.mjs            # Fabrique les pages en anglais, allemand et italien
├── typographie.mjs        # Espaces insécables et coupures de ligne propres
├── verifier-textes.mjs    # Contrôle bloquant avant mise en ligne
└── brand/                 # Icônes, image de partage et maquettes
```

Pour ajouter un site client : une entrée dans `projects.ts`, ses textes dans `etudes.ts`, une page dans `src/pages/sites-web/`, ses adresses dans `adresses.mjs` et `_redirects`, ses traductions et ses images.

Pour ajouter un logiciel open source : une entrée dans `logiciels.ts`, une page dans `src/pages/autres-projets/`, puis les mêmes étapes. Une capture en `-fr` a sa jumelle en `-en`, servie aux autres langues.

## Ce qui ne vit pas ici

Ce dépôt est public : il ne contient que le site. Les sites clients, la documentation d'exploitation du homelab et tout document commercial vivent ailleurs. Une IP réelle, un devis ou une donnée client n'entre jamais dans ce dépôt.

## Contact

[contact@mayoraz-net.ch](mailto:contact@mayoraz-net.ch) · [GitHub](https://github.com/Tom1419-git) · [LinkedIn](https://www.linkedin.com/in/thomas-mayoraz-it)

---

> [!NOTE]
> *Développé avec l'assistance d'outils d'IA (Google Gemini / Antigravity), piloté et maintenu par Thomas Mayoraz.*

<sub>© 2026 Thomas Mayoraz · code sous licence [MIT](LICENSE)</sub>
