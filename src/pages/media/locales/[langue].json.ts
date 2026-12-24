// Sert /media/locales/de.json et it.json, lus par lang.js sur le formulaire de contact.
import de from '../../../data/langues/de.json';
import it from '../../../data/langues/it.json';

const dicos: Record<string, object> = { de, it };

export const getStaticPaths = () => Object.keys(dicos).map((langue) => ({ params: { langue } }));

export const GET = ({ params }: { params: { langue: string } }) =>
  new Response(JSON.stringify(dicos[params.langue]), { headers: { 'Content-Type': 'application/json' } });
