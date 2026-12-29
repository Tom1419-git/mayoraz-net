// Questions du quiz, un fichier par langue : /media/quiz/fr.json. La page /jeu/ n'en charge qu'un, au moment de jouer.
import { LANGUES_QUIZ, banqueDe } from '../../../data/quiz/banque.mjs';
import images from '../../../data/quiz/images.mjs';

export const getStaticPaths = () => LANGUES_QUIZ.map((langue) => ({ params: { langue } }));

export const GET = ({ params }) => new Response(JSON.stringify({ questions: banqueDe(params.langue), images }), { headers: { 'Content-Type': 'application/json' } });
