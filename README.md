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
| **Projets** | Les sites réalisés pour des commerces de la région (Garage Darbellay, Bionimaux) et ce portfolio |
| **Homelab** | Mon infrastructure perso : Proxmox, Docker, SSO Authelia, Grafana, alertes Telegram |
| **Builds PC** | Ma machine, montée et testée pièce par pièce |
| **Tutoriels** | Notes et snippets tirés du homelab (Docker, n8n, stack *arr) |
| **Bonus** | Quiz IT, jeu T-Rex, terminal caché (`Shift + F10`), API CV (`/api/cv.json`) |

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
- **JavaScript sans framework** pour la recherche globale (`Ctrl/Cmd + K`), le FR/EN, le thème et le formulaire
- **Cloudflare Workers** (assets statiques uniquement : aucun code serveur)
- **Formulaire** protégé par Cloudflare Turnstile, relayé par un webhook n8n auto-hébergé

## Développer

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # build de production dans dist/ (+ minification CSS et préchargement de police)
npm run preview   # sert dist/ en local
```

Node 22.12 ou plus récent.

## Déploiement

| Branche | Environnement | Adresse |
|---|---|---|
| `main` | Production | [mayoraz-net.ch](https://mayoraz-net.ch) |
| `dev` | Développement (non indexé) | [dev.mayoraz-net.ch](https://dev.mayoraz-net.ch) |

À chaque push, GitHub Actions construit le site. Sur `main` et `dev`, il le déploie sur le Worker correspondant (`mayoraz-net` / `mayoraz-net-dev`, voir `wrangler.jsonc`). La version de dev envoie un en-tête `X-Robots-Tag: noindex` pour rester hors de Google.

## Structure

```
src/
├── pages/                 # Une page par dossier (accueil, sites-web, homelab, builds-pc…)
├── components/
│   ├── home/              # Sections de l'accueil
│   ├── ProjectCard.astro  # Carte projet (accueil + /sites-web/)
│   └── SiteCover.astro    # Couverture « mini-site » de la carte du portfolio
├── data/projects.ts       # Liste des projets web : une seule source pour tout le site
└── layouts/Layout.astro   # Navigation, pied de page, thème, SEO
public/
├── media/css/             # main.css (tokens + composants) et une feuille par page
├── media/js/              # Recherche, thème, i18n, formulaire, jeux
├── media/locales/en.js    # Traductions anglaises, chargées à la demande
└── _redirects · _headers  # Redirections 301 et en-têtes de sécurité
scripts/postbuild.mjs      # Minifie le CSS et précharge la police
```

Pour ajouter un site au portfolio : une entrée dans `src/data/projects.ts` et son image dans `public/media/img/case-studies/`. Il apparaît sur l'accueil et sur `/sites-web/`.

## Ce qui ne vit pas ici

Ce dépôt est public : il ne contient que le site. Les sites clients, la documentation d'exploitation du homelab et tout document commercial vivent ailleurs. Une IP réelle, un devis ou une donnée client n'entre jamais dans ce dépôt.

## Contact

[contact@mayoraz-net.ch](mailto:contact@mayoraz-net.ch) · [GitHub](https://github.com/Tom1419-git) · [LinkedIn](https://www.linkedin.com/in/thomas-mayoraz-it)

---

> [!NOTE]
> *Développé avec l'assistance d'outils d'IA (Google Gemini / Antigravity), piloté et maintenu par Thomas Mayoraz.*

<sub>© 2026 Thomas Mayoraz · code sous licence [MIT](LICENSE)</sub>
