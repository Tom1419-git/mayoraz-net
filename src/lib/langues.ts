// Traductions au moment de la construction. La clé est toujours le texte français.
// de.json et it.json couvrent le menu, le pied de page, les cartes et le formulaire de contact ;
// l'anglais vient du dictionnaire complet du site (public/media/locales/en.js).
import fs from 'node:fs';
import de from '../data/langues/de.json';
import it from '../data/langues/it.json';
import type { Langue } from '../data/offre';

const enSource = fs.readFileSync('public/media/locales/en.js', 'utf8');
const en: Record<string, string> = new Function(`${enSource}; return frToEn;`)();
const dicos: Record<string, Record<string, string>> = { en, de, it };

export const traduire = (langue: Langue) => (cle: string): string => dicos[langue]?.[cle] ?? cle;
