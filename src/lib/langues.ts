// Traductions au moment de la construction. La clé est toujours le texte français.
// Sert aux pages d'offre, écrites à part dans chaque langue. Les autres pages : scripts/langues.mjs.
import en from '../data/langues/en.json';
import de from '../data/langues/de.json';
import it from '../data/langues/it.json';
import type { Langue } from '../data/offre';

const dicos: Record<string, Record<string, string>> = { en, de, it };

export const traduire = (langue: Langue) => (cle: string): string => dicos[langue]?.[cle] ?? cle;
