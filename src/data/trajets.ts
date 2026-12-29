// Trajets animés de la page homelab (src/components/Trajets.astro).
// Ajouter un trajet : trois lieux, puis les étapes dans l'ordre. `lieu` est le numéro du lieu (0, 1 ou 2).
// Démonstration : rien n'est lancé, aucune donnée réelle.
import type { NomIcone } from './trajets-icones';

export interface Etape { lieu: 0 | 1 | 2; icone: NomIcone; nom: string; role: string; texte: string }
export interface Trajet { id: 'film' | 'service' | 'nuit'; bouton: string; lieux: [string, string, string]; etapes: Etape[] }

export const trajets: Trajet[] = [
  {
    id: 'film',
    bouton: 'Demander un film',
    lieux: ['Salon', 'VPS en Suisse', 'Maison'],
    etapes: [
      { lieu: 0, icone: 'telephone', nom: 'Vous', role: 'Envie', texte: "Ce soir, ce sera « La Nuit du funiculaire ». Le film n'est pas encore à la maison." },
      { lieu: 1, icone: 'demande', nom: 'Jellyseerr', role: 'Demande', texte: "On choisit un film ou une série depuis le canapé. La demande part vers la maison." },
      { lieu: 2, icone: 'loupe', nom: 'Radarr', role: 'Recherche', texte: "Il cherche la bonne version selon des profils de qualité. Pour les séries, c'est Sonarr." },
      { lieu: 2, icone: 'liste', nom: 'Prowlarr', role: 'Sources', texte: "Un seul endroit pour gérer toutes les sources. Il donne ses réponses à Radarr." },
      { lieu: 2, icone: 'arrivee', nom: 'Récupération', role: 'Rangement', texte: "Le film arrive sur le serveur maison, et Radarr le range au bon endroit." },
      { lieu: 2, icone: 'soustitres', nom: 'Bazarr', role: 'Préparation', texte: "Les sous-titres sont récupérés et nettoyés. ffmpeg retire les pistes audio inutiles, tout seul." },
      { lieu: 2, icone: 'lecture', nom: 'Jellyfin', role: 'Bibliothèque', texte: "Le film rejoint la bibliothèque de la famille, derrière la connexion unique." },
      { lieu: 0, icone: 'tele', nom: 'Télé', role: 'Lecture', texte: "Sur la télé, le téléphone ou le navigateur. Il ne reste qu'à baisser la lumière." },
    ],
  },
  {
    id: 'service',
    bouton: 'Ouvrir un service',
    lieux: ['Internet', 'VPS en Suisse', 'Maison'],
    etapes: [
      { lieu: 0, icone: 'globe', nom: 'Visiteur', role: 'Demande', texte: "Il ouvre une adresse en mayoraz-net.ch. Aucun port n'est ouvert à la maison." },
      { lieu: 0, icone: 'nuage', nom: 'Cloudflare', role: 'DNS · proxy', texte: "Première porte : le certificat, et un frein quand les demandes sont trop nombreuses." },
      { lieu: 1, icone: 'aiguillage', nom: 'Caddy', role: 'Aiguillage', texte: "Il envoie chaque adresse vers le bon service. À côté, CrowdSec bloque les attaques." },
      { lieu: 1, icone: 'cle', nom: 'Authentik', role: 'Connexion', texte: "Un seul compte pour toutes les applications. Déjà connecté, on passe sans rien taper." },
      { lieu: 1, icone: 'tunnel', nom: 'NetBird', role: 'WireGuard', texte: "Un tunnel chiffré, dans un réseau privé maillé, relie le VPS à la maison." },
      { lieu: 2, icone: 'serveur', nom: 'Proxmox VE', role: '~15 LXC', texte: "Le service demandé répond depuis son conteneur, sur le serveur maison." },
      { lieu: 0, icone: 'page', nom: 'Page ouverte', role: 'Réponse', texte: "La réponse refait le chemin en sens inverse, et la page s'affiche." },
    ],
  },
  {
    id: 'nuit',
    bouton: 'Passer la nuit',
    lieux: ['Maison', 'VPS en Suisse', 'Cloud externe'],
    etapes: [
      { lieu: 0, icone: 'base', nom: 'Données', role: 'Le soir', texte: "Les bases de données et les photos sont mises à l'abri en premier." },
      { lieu: 0, icone: 'cubes', nom: 'Conteneurs', role: 'Sauvegarde', texte: "Chaque conteneur est sauvegardé. Une copie ratée est retentée, puis signalée." },
      { lieu: 0, icone: 'lune', nom: 'Extinction', role: 'La nuit', texte: "Le serveur maison s'éteint pour économiser l'électricité. Un film en cours repousse l'arrêt." },
      { lieu: 1, icone: 'relais', nom: 'Secours', role: 'Relais', texte: "Pendant ce temps, la connexion unique et la musique continuent sur le VPS." },
      { lieu: 0, icone: 'soleil', nom: 'Raspberry Pi', role: 'Le matin', texte: "Lui ne dort jamais : il réveille le serveur maison, et réessaie si besoin." },
      { lieu: 2, icone: 'cadenas', nom: 'Copie chiffrée', role: 'Envoi', texte: "Les sauvegardes partent chiffrées, loin de la maison. Même en cas de gros pépin, rien n'est perdu." },
    ],
  },
];
