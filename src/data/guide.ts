// Guide des prix d'un site : une seule source pour les quatre langues (page commune : src/components/Guide.astro).
// Les prix des autres viennent de leurs pages officielles : à relire avant de changer la date.
// Les prix de Thomas viennent de src/data/offre.ts.
// Allemand : orthographe suisse (ss, jamais d'eszett) et vouvoiement (Sie). Italien : vouvoiement (Lei).
// Toute modification d'un texte doit être faite dans les quatre langues.
import { offre, suivi, type Langue } from './offre';

export const publie = '2026-12-30';
export const maj = '2026-12-31';

export const adresses: Record<Langue, string> = {
  fr: '/guide-prix-site-internet/',
  en: '/en/website-prices/',
  de: '/de/website-kosten/',
  it: '/it/prezzi-sito-web/',
};

const [vitrine, complet, gere] = offre.fr.formules.map((f) => f.prix);
const trois = vitrine + 2 * suivi;
// Sans suivi : la première année est comprise, puis le client paie son domaine .ch (tarif Infomaniak, voir Sources).
const sansSuivi = Math.round(vitrine + 2 * 10.7);

const creator = 'https://www.infomaniak.com/fr/creer-un-site/site-creator/tarifs';
const domaine = 'https://www.infomaniak.com/fr/domaines/tarifs/ch';
const localsearch = 'https://www.localsearch.ch/fr/nos-solutions-pme/mywebsite/';
const webromand = 'https://www.webromand.ch/creation_site_web_e_commerce/';
const google = (l: Langue) => `https://support.google.com/business/answer/2911778?hl=${l}`;
const seo = (l: Langue) => `https://developers.google.com/search/docs/fundamentals/do-i-need-seo?hl=${l}`;

interface Guide {
  titre: string;
  description: string;
  surtitre: string;
  h1: [string, string];
  signature: string;
  majTexte: string;
  reponseTitre: string;
  /** HTML, écrit ici : seules les balises <strong> y sont permises. */
  reponse: string;
  note: string;
  illustrationAlt: string;
  sommaireTitre: string;
  sommaire: [string, string, string, string, string, string, string, string];
  solution: string;
  colonnes: [string, string, string, string];
  solutions: { nom: string; detail: string; cases: [string, string, string, string] }[];
  solutionsNote: string;
  troisIntro: string;
  totauxColonnes: [string, string, string];
  totaux: [string, string, string][];
  troisNotes: [string, string];
  choix: [string, string][];
  mots: [string, string][];
  pieges: [string, string][];
  /** Titre, début de phrase, texte du lien. */
  promesse: [string, string, string];
  liensGoogle: { seo: string; fiche: string };
  questions: string[];
  /** Avant le lien, texte du lien, après le lien. */
  sansSite: [string, [string, string, string], string];
  sourcesIntro: string;
  sources: { url: string; nom: string; suite: string }[];
  mesPrix: string;
  projets: [string, string];
  erreur: [string, string];
  fin: [string, string, string];
  accueil: string;
}

export const guide: Record<Langue, Guide> = {
  fr: {
    titre: 'Prix d’un site internet pour artisan en Suisse romande',
    description: 'Faire soi-même, confier à un indépendant ou à une agence : prix de départ, coût par année, nom de domaine, pièges et questions à poser avant de signer.',
    surtitre: 'Guide pour artisans et petits commerces',
    h1: ['Combien coûte un site internet', 'pour un artisan en Suisse romande ?'],
    signature: 'Par Thomas Mayoraz. Mis à jour le',
    majTexte: '31 décembre 2026',
    reponseTitre: 'La réponse courte',
    reponse: `Si vous le faites vous-même avec un outil en ligne, comptez <strong>environ 40 à 80 CHF par an</strong>, nom de domaine compris et hors TVA, plus vos heures. Si vous le confiez à quelqu’un, les prix de départ que j’ai lus vont de <strong>${vitrine} à 890 CHF la première année</strong> pour un site simple, ou 790 CHF de mise en place plus 348 CHF de frais annuels. Ces offres ne contiennent pas la même chose : comparez ce qui est compris, pas seulement le premier chiffre.`,
    note: 'À savoir : je vends ce service. Mes prix figurent ici à côté de ceux des autres, avec les sources.',
    illustrationAlt: 'Croquis d’une mise en page de site sur un établi, avec mètre pliant et crayon.',
    sommaireTitre: 'Sommaire',
    sommaire: ['Les trois solutions en un tableau', 'Ce que cela coûte sur trois ans', 'Laquelle choisir', 'Nom de domaine, hébergement : qui possède quoi', 'Les pièges courants', 'Questions à poser avant de signer', 'Quand un site n’est pas nécessaire', 'Sources des prix'],
    solution: 'Solution',
    colonnes: ['Pour commencer', 'Ensuite, par année', 'Ce que vous faites vous-même', 'Ce qui est compris'],
    solutions: [
      {
        nom: 'Vous le faites vous-même',
        detail: 'Exemple : Infomaniak Site Creator, hors TVA',
        cases: ['Lite : 37,80 CHF la première année. Pro : 52,80 CHF.', 'Lite : 46,80 CHF. Pro : 66 CHF. Nom de domaine en plus.', 'Tout : textes, photos, mise en page, réglages, mises à jour.', 'Lite : 6 pages. Pro : pages illimitées. Nom de domaine offert la première année.'],
      },
      {
        nom: 'Un indépendant',
        detail: 'Exemple : mes prix, puisque je vends ce service',
        cases: [`${vitrine} CHF (site vitrine), ${complet} CHF (site complet), ${gere} CHF (site que vous modifiez).`, `Suivi facultatif : ${suivi} CHF. Sans suivi, vous payez et gérez votre nom de domaine.`, 'Vous envoyez vos textes, vos horaires et vos photos.', 'Première année comprise et maquette gratuite avant de décider.'],
      },
      {
        nom: 'Une agence ou une entreprise web',
        detail: 'Exemples : deux prestataires qui affichent leurs prix',
        cases: ['webromand : 890 CHF. localsearch : de 790 CHF (3 pages) à 5090 CHF (20 pages) de mise en place.', 'localsearch : de 348 à 1188 CHF de frais annuels. webromand : la page n’indique pas le prix dès la deuxième année.', 'Vous fournissez vos informations et vous validez.', 'webromand : domaine, hébergement et maintenance la première année. localsearch : nom de domaine et certificat de sécurité.'],
      },
    ],
    solutionsNote: 'Ces exemples ne sont ni un classement ni le marché entier. D’autres outils en ligne, comme Wix ou Jimdo, affichent des prix qui changent selon le pays : vérifiez chez eux le montant en francs. Beaucoup d’entreprises travaillent aussi sur devis.',
    troisIntro: 'Un prix de départ ne suffit pas. Voici le total sur trois ans, calculé avec les prix publiés.',
    totauxColonnes: ['Exemple', 'Total sur trois ans', 'Calcul'],
    totaux: [
      ['Infomaniak Site Creator Lite, fait par vous', '152,80 CHF hors TVA, plus vos heures', '37,80, puis deux fois 46,80 et deux fois 10,70 pour le nom de domaine.'],
      ['Mon site vitrine avec suivi', `${trois} CHF`, `${vitrine}, puis deux fois ${suivi}.`],
      ['Mon site vitrine sans suivi', `environ ${sansSuivi} CHF`, `${vitrine}, puis deux fois le nom de domaine à 10,70.`],
      ['localsearch MyWEBSITE, pack S', 'de 1486 à 1834 CHF', '790, plus deux ou trois fois 348 : la page ne dit pas si les frais annuels sont dus la première année.'],
    ],
    troisNotes: [offre.fr.sansSuivi, 'Aucun de ces totaux ne compte les gros changements demandés plus tard. webromand n’est pas dans ce tableau, faute de prix publié pour les années suivantes.'],
    choix: [
      ['Le faire vous-même', 'C’est le bon choix si vous avez quelques soirées, si vous aimez essayer et si une présentation simple suffit. C’est de loin le moins cher en argent. La difficulté n’est pas l’outil, mais d’écrire les textes, de choisir les photos et de tenir le site à jour.'],
      ['Un indépendant', 'C’est le bon choix si vous voulez un seul interlocuteur et un prix contenu. La limite : une seule personne, donc des délais et des absences possibles. Demandez ce qui se passe si elle arrête, et vérifiez que vous pouvez repartir avec votre nom de domaine et votre site.'],
      ['Une agence ou une entreprise web', 'C’est le bon choix si vous voulez une équipe, des services en plus (publicité, rédaction, plusieurs langues) ou un projet plus gros. Dans les exemples ci-dessus, les frais annuels montent avec la taille du site : lisez le contrat en entier.'],
    ],
    mots: [
      ['Le nom de domaine', 'C’est votre adresse, par exemple votre-entreprise.ch. C’est la pièce la plus importante : faites-le enregistrer à votre nom (localsearch, par exemple, écrit sur sa page qu’il vous désigne comme propriétaire). Chez Infomaniak, un .ch est affiché à 10,70 CHF par an et peut être transféré ailleurs 60 jours après son enregistrement.'],
      ['L’hébergement', 'C’est l’endroit où le site est conservé et servi aux visiteurs. Il peut être compris dans un abonnement ou facturé à part. Un site qui a besoin d’une base de données, d’un espace de gestion ou d’une boutique demande plus qu’un site de quelques pages : faites chiffrer la différence.'],
      ['Les textes, les photos et les fichiers du site', 'Gardez toujours une copie de vos textes et de vos photos. Un site construit avec un outil en ligne ne se déménage pas toujours ailleurs : demandez-le avant. Chez moi, je vous remets le nom de domaine et les fichiers du site si vous arrêtez.'],
      ['La fiche Google', 'Elle doit être liée à un compte qui vous appartient. Un prestataire peut y être invité, puis retiré.'],
    ],
    pieges: [
      ['Le prix de la première année.', 'Chez Infomaniak par exemple, Site Creator Lite coûte 37,80 CHF la première année puis 46,80 CHF, et le domaine .ch est proposé à 5 CHF la première année puis à 10,70 CHF.'],
      ['Le prix par mois qui engage sur plusieurs années.', 'Le même Site Creator Lite s’affiche aussi à 1,95 CHF par mois, mais ce prix vaut pour les 48 premiers mois payés d’avance.'],
      ['La TVA.', 'Certains prix sont affichés sans elle. Demandez le montant que vous paierez réellement.'],
      ['Le nom de domaine au nom de quelqu’un d’autre.', 'S’il n’est pas enregistré à votre nom, changer de prestataire devient difficile.'],
      ['Les modifications.', 'Changer un horaire ou une photo est-il compris, facturé, ou faisable par vous ? Combien de fois par an ?'],
      ['La durée minimale.', 'Demandez comment on arrête, avec quel préavis, et ce que devient le site ensuite.'],
    ],
    promesse: ['La promesse d’être premier sur Google.', 'Google l’écrit lui-même :', 'personne ne peut garantir la première position'],
    liensGoogle: { seo: seo('fr'), fiche: google('fr') },
    questions: [
      'Quel est le montant total la première année, puis chaque année suivante, TVA comprise ?',
      'Le nom de domaine est-il enregistré à mon nom ? Qui le paie et qui le renouvelle ?',
      'Si j’arrête, qu’est-ce que je récupère : nom de domaine, textes, photos, fichiers du site ?',
      'Y a-t-il une durée minimale et un préavis de résiliation ?',
      'Qui fait les modifications, en combien de temps et à quel prix ?',
      'Où le site est-il hébergé, et l’hébergement est-il compris ?',
      'Le site est-il lisible sur téléphone ? Puis-je voir des réalisations en ligne ?',
      'Ai-je une maquette ou un aperçu avant de payer ?',
    ],
    sansSite: [
      'Si votre carnet de commandes est plein grâce au bouche à oreille et que vous ne cherchez pas de nouveaux clients, un site peut attendre.',
      ['Si vous recevez vos clients ou que vous allez chez eux, commencez par une fiche Google :', 'vous pouvez l’ajouter sans frais', 'Elle montre votre adresse ou votre zone, vos horaires, votre téléphone et les avis.'],
      'Un site devient utile quand les gens ont besoin de détails avant de vous appeler : vos prestations, des exemples de travaux, vos tarifs ou la marche à suivre.',
    ],
    sourcesIntro: 'Pages officielles lues le 30 décembre 2026. Les prix changent : vérifiez avant de décider.',
    sources: [
      { url: creator, nom: 'Infomaniak, tarifs de Site Creator', suite: ' : facturation annuelle, prix hors TVA.' },
      { url: domaine, nom: 'Infomaniak, tarifs du domaine .ch', suite: ' : la page indique à la fois « TTC » et « les prix n’incluent pas la TVA ».' },
      { url: localsearch, nom: 'localsearch, MyWEBSITE', suite: ' : la page ne précise pas si la TVA est comprise.' },
      { url: webromand, nom: 'webromand, création de site', suite: ' : la page ne précise pas si la TVA est comprise.' },
    ],
    mesPrix: 'Mes propres prix et leur contenu',
    projets: ['Pour voir ce que donne un projet, avec ses choix et ses mesures :', 'et'],
    erreur: ['Une erreur dans ce guide ?', 'Écrivez-moi'],
    fin: ['Voir avant de décider', 'Je prépare une maquette gratuite de votre page d’accueil, sans engagement.', 'Mon offre et mes prix'],
    accueil: 'Accueil',
  },

  en: {
    titre: 'Website prices for tradespeople in western Switzerland',
    description: 'Do it yourself, hire a freelancer or an agency: starting prices, yearly cost, domain name, pitfalls and questions to ask before you sign.',
    surtitre: 'A guide for tradespeople and small shops',
    h1: ['How much does a website cost', 'for a tradesperson in French-speaking Switzerland?'],
    signature: 'By Thomas Mayoraz. Updated on',
    majTexte: '31 December 2026',
    reponseTitre: 'The short answer',
    reponse: `If you do it yourself with an online tool, expect <strong>about CHF 40 to 80 a year</strong>, domain name included and excluding VAT, plus your hours. If you have someone do it, the starting prices I read range from <strong>CHF ${vitrine} to 890 for the first year</strong> for a simple website, or CHF 790 in setup costs plus CHF 348 in yearly fees. These offers do not contain the same things: compare what is included, not just the first figure.`,
    note: 'Please note: I sell this service. My prices appear here next to other people’s, with the sources.',
    illustrationAlt: 'Sketch of a website layout on a workbench, with a folding rule and a pencil.',
    sommaireTitre: 'Contents',
    sommaire: ['The three options in one table', 'What it costs over three years', 'Which one to choose', 'Domain name and hosting: who owns what', 'Common pitfalls', 'Questions to ask before you sign', 'When you do not need a website', 'Price sources'],
    solution: 'Option',
    colonnes: ['To get started', 'Then, per year', 'What you do yourself', 'What is included'],
    solutions: [
      {
        nom: 'You do it yourself',
        detail: 'Example: Infomaniak Site Creator, excluding VAT',
        cases: ['Lite: CHF 37.80 for the first year. Pro: CHF 52.80.', 'Lite: CHF 46.80. Pro: CHF 66. Domain name extra.', 'Everything: text, photos, layout, settings, updates.', 'Lite: 6 pages. Pro: unlimited pages. Domain name free for the first year.'],
      },
      {
        nom: 'A freelancer',
        detail: 'Example: my prices, since I sell this service',
        cases: [`CHF ${vitrine} (simple website), CHF ${complet} (complete website), CHF ${gere} (website you can edit).`, `Optional yearly plan: CHF ${suivi}. Without the plan, you pay for and manage your domain name.`, 'You send your text, opening hours and photos.', 'First year included, and a free mockup before you decide.'],
      },
      {
        nom: 'An agency or a web company',
        detail: 'Examples: two providers that publish their prices',
        cases: ['webromand: CHF 890. localsearch: from CHF 790 (3 pages) to CHF 5090 (20 pages) in setup costs.', 'localsearch: from CHF 348 to 1188 in yearly fees. webromand: the page does not give the price from the second year.', 'You provide your information and approve the result.', 'webromand: domain, hosting and maintenance for the first year. localsearch: domain name and security certificate.'],
      },
    ],
    solutionsNote: 'These examples are neither a ranking nor the whole market. Other online tools, such as Wix or Jimdo, show prices that vary by country: check the amount in Swiss francs with them. Many companies also work from quotes.',
    troisIntro: 'A starting price is not enough. Here is the total over three years, worked out from the published prices.',
    totauxColonnes: ['Example', 'Total over three years', 'Calculation'],
    totaux: [
      ['Infomaniak Site Creator Lite, done by you', 'CHF 152.80 excluding VAT, plus your hours', '37.80, then twice 46.80 and twice 10.70 for the domain name.'],
      ['My simple website with the yearly plan', `CHF ${trois}`, `${vitrine}, then twice ${suivi}.`],
      ['My simple website without the yearly plan', `about CHF ${sansSuivi}`, `${vitrine}, then twice 10.70 for the domain name.`],
      ['localsearch MyWEBSITE, S pack', 'CHF 1486 to 1834', '790, plus two or three times 348: the page does not say whether the yearly fee is due in the first year.'],
    ],
    troisNotes: [offre.en.sansSuivi, 'None of these totals includes larger changes requested later. webromand is not in this table because it publishes no price for the following years.'],
    choix: [
      ['Doing it yourself', 'This is the right choice if you have a few evenings to spare, you like trying things out and a simple presentation is enough. It is by far the cheapest in money. The hard part is not the tool: it is writing the text, choosing the photos and keeping the website up to date.'],
      ['A freelancer', 'This is the right choice if you want a single contact and a moderate price. The limit: it is one person, so there may be delays and absences. Ask what happens if they stop, and check that you can leave with your domain name and your website.'],
      ['An agency or a web company', 'This is the right choice if you want a team, extra services (advertising, copywriting, several languages) or a bigger project. In the examples above, the yearly fees rise with the size of the website: read the whole contract.'],
    ],
    mots: [
      ['The domain name', 'This is your address, for example your-business.ch. It is the most important piece: have it registered in your name (localsearch, for example, states on its page that it names you as the owner). At Infomaniak, a .ch domain is listed at CHF 10.70 a year and can be transferred elsewhere 60 days after registration.'],
      ['Hosting', 'This is where the website is stored and served to visitors. It may be included in a subscription or billed separately. A website that needs a database, an admin area or an online shop needs more than a website of a few pages: ask for the difference to be quoted.'],
      ['The text, photos and website files', 'Always keep a copy of your text and photos. A website built with an online tool cannot always be moved elsewhere: ask first. With me, I hand over the domain name and the website files if you stop.'],
      ['The Google Business Profile', 'It must be linked to an account that belongs to you. A provider can be invited to it, then removed.'],
    ],
    pieges: [
      ['The first-year price.', 'At Infomaniak, for example, Site Creator Lite costs CHF 37.80 for the first year and then CHF 46.80, and the .ch domain is offered at CHF 5 for the first year and then CHF 10.70.'],
      ['The monthly price that ties you in for several years.', 'The same Site Creator Lite is also shown at CHF 1.95 a month, but that price applies to the first 48 months paid in advance.'],
      ['VAT.', 'Some prices are shown without it. Ask for the amount you will actually pay.'],
      ['A domain name in someone else’s name.', 'If it is not registered in your name, changing provider becomes difficult.'],
      ['Changes.', 'Is changing opening hours or a photo included, charged, or something you can do yourself? How many times a year?'],
      ['The minimum term.', 'Ask how to cancel, with how much notice, and what happens to the website afterwards.'],
    ],
    promesse: ['The promise of being first on Google.', 'Google says it itself:', 'no one can guarantee the number one ranking'],
    liensGoogle: { seo: seo('en'), fiche: google('en') },
    questions: [
      'What is the total amount for the first year, then for each following year, including VAT?',
      'Is the domain name registered in my name? Who pays for it and who renews it?',
      'If I stop, what do I get back: domain name, text, photos, website files?',
      'Is there a minimum term and a notice period?',
      'Who makes the changes, how quickly and at what price?',
      'Where is the website hosted, and is hosting included?',
      'Is the website easy to read on a phone? Can I see previous work online?',
      'Do I get a mockup or a preview before I pay?',
    ],
    sansSite: [
      'If your order book is full thanks to word of mouth and you are not looking for new customers, a website can wait.',
      ['If customers come to you or you go to them, start with a Google Business Profile:', 'you can add it at no cost', 'It shows your address or service area, your opening hours, your phone number and reviews.'],
      'A website becomes useful when people need details before they call you: your services, examples of your work, your rates or how to proceed.',
    ],
    sourcesIntro: 'Official pages read on 30 December 2026, in French. Prices change: check before you decide.',
    sources: [
      { url: creator, nom: 'Infomaniak, Site Creator prices', suite: ': billed yearly, prices excluding VAT.' },
      { url: domaine, nom: 'Infomaniak, .ch domain prices', suite: ': the page says both “TTC” (VAT included) and “prices do not include VAT”.' },
      { url: localsearch, nom: 'localsearch, MyWEBSITE', suite: ': the page does not say whether VAT is included.' },
      { url: webromand, nom: 'webromand, website creation', suite: ': the page does not say whether VAT is included.' },
    ],
    mesPrix: 'My own prices and what they include',
    projets: ['To see what a project looks like, with its choices and measurements:', 'and'],
    erreur: ['A mistake in this guide?', 'Write to me'],
    fin: ['See before you decide', 'I prepare a free mockup of your home page, with no commitment.', 'My offer and prices'],
    accueil: 'Home',
  },

  de: {
    titre: 'Website-Kosten für Handwerksbetriebe in der Westschweiz',
    description: 'Selber machen, an eine selbstständige Person oder an eine Agentur vergeben: Einstiegspreise, Kosten pro Jahr, Domainname, Fallen und Fragen vor der Unterschrift.',
    surtitre: 'Ratgeber für Handwerksbetriebe und kleine Geschäfte',
    h1: ['Was kostet eine Website', 'für einen Handwerksbetrieb in der Westschweiz?'],
    signature: 'Von Thomas Mayoraz. Aktualisiert am',
    majTexte: '31. Dezember 2026',
    reponseTitre: 'Die kurze Antwort',
    reponse: `Wenn Sie die Website mit einem Online-Werkzeug selber machen, rechnen Sie mit <strong>rund CHF 40 bis 80 pro Jahr</strong>, Domainname inbegriffen und ohne MWST, dazu kommen Ihre Arbeitsstunden. Wenn Sie jemanden beauftragen, reichen die Einstiegspreise, die ich gelesen habe, für eine einfache Website von <strong>CHF ${vitrine} bis 890 im ersten Jahr</strong>, oder CHF 790 für die Einrichtung plus CHF 348 Jahresgebühr. Diese Angebote enthalten nicht dasselbe: Vergleichen Sie, was inbegriffen ist, und nicht nur die erste Zahl.`,
    note: 'Gut zu wissen: Ich verkaufe diese Dienstleistung. Meine Preise stehen hier neben denen der anderen, mit Quellen.',
    illustrationAlt: 'Skizze eines Website-Layouts auf einer Werkbank, mit Doppelmeter und Bleistift.',
    sommaireTitre: 'Inhalt',
    sommaire: ['Die drei Lösungen in einer Tabelle', 'Was das in drei Jahren kostet', 'Welche Lösung wählen', 'Domainname und Hosting: Wem gehört was', 'Häufige Fallen', 'Fragen vor der Unterschrift', 'Wann es keine Website braucht', 'Quellen der Preise'],
    solution: 'Lösung',
    colonnes: ['Zum Start', 'Danach, pro Jahr', 'Was Sie selber machen', 'Was inbegriffen ist'],
    solutions: [
      {
        nom: 'Sie machen es selber',
        detail: 'Beispiel: Infomaniak Site Creator, ohne MWST',
        cases: ['Lite: CHF 37.80 im ersten Jahr. Pro: CHF 52.80.', 'Lite: CHF 46.80. Pro: CHF 66. Domainname zusätzlich.', 'Alles: Texte, Fotos, Gestaltung, Einstellungen, Aktualisierungen.', 'Lite: 6 Seiten. Pro: unbegrenzt viele Seiten. Domainname im ersten Jahr kostenlos.'],
      },
      {
        nom: 'Eine selbstständige Person',
        detail: 'Beispiel: meine Preise, da ich diese Dienstleistung verkaufe',
        cases: [`CHF ${vitrine} (einfache Website), CHF ${complet} (umfassende Website), CHF ${gere} (Website, die Sie selbst ändern).`, `Betreuung auf Wunsch: CHF ${suivi}. Ohne Betreuung bezahlen und verwalten Sie Ihren Domainnamen selbst.`, 'Sie schicken Ihre Texte, Öffnungszeiten und Fotos.', 'Erstes Jahr inbegriffen und kostenloser Entwurf, bevor Sie sich entscheiden.'],
      },
      {
        nom: 'Eine Agentur oder Webfirma',
        detail: 'Beispiele: zwei Anbieter, die ihre Preise veröffentlichen',
        cases: ['webromand: CHF 890. localsearch: von CHF 790 (3 Seiten) bis CHF 5090 (20 Seiten) für die Einrichtung.', 'localsearch: CHF 348 bis 1188 Jahresgebühr. webromand: Die Seite nennt den Preis ab dem zweiten Jahr nicht.', 'Sie liefern Ihre Angaben und geben das Ergebnis frei.', 'webromand: Domain, Hosting und Wartung im ersten Jahr. localsearch: Domainname und Sicherheitszertifikat.'],
      },
    ],
    solutionsNote: 'Diese Beispiele sind weder eine Rangliste noch der ganze Markt. Andere Online-Werkzeuge wie Wix oder Jimdo zeigen Preise, die je nach Land variieren: Prüfen Sie dort den Betrag in Franken. Viele Firmen arbeiten auch mit Offerten.',
    troisIntro: 'Ein Einstiegspreis genügt nicht. Hier ist das Total über drei Jahre, berechnet mit den veröffentlichten Preisen.',
    totauxColonnes: ['Beispiel', 'Total über drei Jahre', 'Rechnung'],
    totaux: [
      ['Infomaniak Site Creator Lite, von Ihnen selbst erstellt', 'CHF 152.80 ohne MWST, plus Ihre Arbeitsstunden', '37.80, dann zweimal 46.80 und zweimal 10.70 für den Domainnamen.'],
      ['Meine einfache Website mit Betreuung', `CHF ${trois}`, `${vitrine}, dann zweimal ${suivi}.`],
      ['Meine einfache Website ohne Betreuung', `rund CHF ${sansSuivi}`, `${vitrine}, dann zweimal 10.70 für den Domainnamen.`],
      ['localsearch MyWEBSITE, Paket S', 'CHF 1486 bis 1834', '790, plus zwei- oder dreimal 348: Die Seite sagt nicht, ob die Jahresgebühr schon im ersten Jahr fällig ist.'],
    ],
    troisNotes: [offre.de.sansSuivi, 'Keines dieser Totale enthält grössere Änderungen, die später verlangt werden. webromand fehlt in dieser Tabelle, weil für die folgenden Jahre kein Preis veröffentlicht ist.'],
    choix: [
      ['Selber machen', 'Das ist die richtige Wahl, wenn Sie ein paar Abende Zeit haben, gern ausprobieren und eine einfache Vorstellung genügt. In Geld ist es mit Abstand am günstigsten. Schwierig ist nicht das Werkzeug, sondern die Texte zu schreiben, die Fotos auszuwählen und die Website aktuell zu halten.'],
      ['Eine selbstständige Person', 'Das ist die richtige Wahl, wenn Sie eine einzige Ansprechperson und einen überschaubaren Preis möchten. Die Grenze: Es ist nur eine Person, Verzögerungen und Abwesenheiten sind also möglich. Fragen Sie, was geschieht, wenn sie aufhört, und prüfen Sie, ob Sie Domainname und Website mitnehmen können.'],
      ['Eine Agentur oder Webfirma', 'Das ist die richtige Wahl, wenn Sie ein Team, zusätzliche Leistungen (Werbung, Texte, mehrere Sprachen) oder ein grösseres Projekt wünschen. In den Beispielen oben steigt die Jahresgebühr mit der Grösse der Website: Lesen Sie den ganzen Vertrag.'],
    ],
    mots: [
      ['Der Domainname', 'Das ist Ihre Adresse, zum Beispiel ihr-betrieb.ch. Er ist das wichtigste Stück: Lassen Sie ihn auf Ihren Namen registrieren (localsearch schreibt zum Beispiel auf seiner Seite, dass Sie als Inhaberin oder Inhaber eingetragen werden). Bei Infomaniak ist eine .ch-Domain mit CHF 10.70 pro Jahr angegeben und kann 60 Tage nach der Registrierung zu einem anderen Anbieter übertragen werden.'],
      ['Das Hosting', 'Das ist der Ort, an dem die Website gespeichert und an die Besucher ausgeliefert wird. Es kann in einem Abonnement inbegriffen sein oder separat verrechnet werden. Eine Website mit Datenbank, Verwaltungsbereich oder Onlineshop braucht mehr als eine Website mit einigen Seiten: Lassen Sie sich den Unterschied beziffern.'],
      ['Die Texte, Fotos und Dateien der Website', 'Behalten Sie immer eine Kopie Ihrer Texte und Fotos. Eine mit einem Online-Werkzeug gebaute Website lässt sich nicht immer anderswohin umziehen: Fragen Sie vorher. Bei mir erhalten Sie den Domainnamen und die Dateien der Website, wenn Sie aufhören.'],
      ['Das Google-Unternehmensprofil', 'Es muss mit einem Konto verbunden sein, das Ihnen gehört. Ein Anbieter kann dazu eingeladen und später wieder entfernt werden.'],
    ],
    pieges: [
      ['Der Preis des ersten Jahres.', 'Bei Infomaniak zum Beispiel kostet Site Creator Lite im ersten Jahr CHF 37.80 und danach CHF 46.80, und die .ch-Domain wird im ersten Jahr für CHF 5 und danach für CHF 10.70 angeboten.'],
      ['Der Monatspreis, der Sie für mehrere Jahre bindet.', 'Dasselbe Site Creator Lite wird auch mit CHF 1.95 pro Monat angezeigt, doch dieser Preis gilt für die ersten 48 Monate bei Vorauszahlung.'],
      ['Die MWST.', 'Manche Preise werden ohne sie angezeigt. Fragen Sie nach dem Betrag, den Sie tatsächlich bezahlen.'],
      ['Der Domainname auf den Namen einer anderen Person.', 'Ist er nicht auf Ihren Namen registriert, wird ein Anbieterwechsel schwierig.'],
      ['Die Änderungen.', 'Ist das Ändern von Öffnungszeiten oder eines Fotos inbegriffen, kostenpflichtig oder selbst machbar? Wie oft pro Jahr?'],
      ['Die Mindestlaufzeit.', 'Fragen Sie, wie man kündigt, mit welcher Frist und was danach mit der Website geschieht.'],
    ],
    promesse: ['Das Versprechen, bei Google an erster Stelle zu stehen.', 'Google schreibt es selbst:', 'Niemand kann den ersten Platz garantieren'],
    liensGoogle: { seo: seo('de'), fiche: google('de') },
    questions: [
      'Wie hoch ist der Gesamtbetrag im ersten Jahr und in jedem folgenden Jahr, inklusive MWST?',
      'Ist der Domainname auf meinen Namen registriert? Wer bezahlt und wer erneuert ihn?',
      'Was bekomme ich, wenn ich aufhöre: Domainname, Texte, Fotos, Dateien der Website?',
      'Gibt es eine Mindestlaufzeit und eine Kündigungsfrist?',
      'Wer nimmt die Änderungen vor, wie schnell und zu welchem Preis?',
      'Wo wird die Website gehostet, und ist das Hosting inbegriffen?',
      'Ist die Website auf dem Smartphone gut lesbar? Kann ich fertige Arbeiten online ansehen?',
      'Bekomme ich einen Entwurf oder eine Vorschau, bevor ich bezahle?',
    ],
    sansSite: [
      'Wenn Ihr Auftragsbuch dank Mundpropaganda voll ist und Sie keine neue Kundschaft suchen, kann eine Website warten.',
      ['Wenn Sie Kundschaft empfangen oder zu ihr gehen, beginnen Sie mit einem Google-Unternehmensprofil:', 'Sie können es kostenlos anlegen', 'Es zeigt Ihre Adresse oder Ihr Einzugsgebiet, Ihre Öffnungszeiten, Ihre Telefonnummer und die Bewertungen.'],
      'Eine Website wird nützlich, wenn die Leute Einzelheiten brauchen, bevor sie anrufen: Ihre Leistungen, Beispiele Ihrer Arbeiten, Ihre Tarife oder den Ablauf.',
    ],
    sourcesIntro: 'Offizielle Seiten auf Französisch, gelesen am 30. Dezember 2026. Preise ändern sich: Prüfen Sie sie, bevor Sie entscheiden.',
    sources: [
      { url: creator, nom: 'Infomaniak, Preise von Site Creator', suite: ': jährliche Abrechnung, Preise ohne MWST.' },
      { url: domaine, nom: 'Infomaniak, Preise der .ch-Domain', suite: ': Die Seite nennt sowohl «TTC» (inklusive MWST) als auch «die Preise verstehen sich ohne MWST».' },
      { url: localsearch, nom: 'localsearch, MyWEBSITE', suite: ': Die Seite sagt nicht, ob die MWST inbegriffen ist.' },
      { url: webromand, nom: 'webromand, Website-Erstellung', suite: ': Die Seite sagt nicht, ob die MWST inbegriffen ist.' },
    ],
    mesPrix: 'Meine eigenen Preise und was sie enthalten',
    projets: ['So sieht ein Projekt aus, mit Entscheiden und Messwerten:', 'und'],
    erreur: ['Ein Fehler in diesem Ratgeber?', 'Schreiben Sie mir'],
    fin: ['Zuerst sehen, dann entscheiden', 'Ich bereite einen kostenlosen Entwurf Ihrer Startseite vor, unverbindlich.', 'Mein Angebot und meine Preise'],
    accueil: 'Startseite',
  },

  it: {
    titre: 'Prezzo di un sito web per artigiani in Svizzera romanda',
    description: 'Farlo da sé, affidarlo a un indipendente o a un’agenzia: prezzi di partenza, costo annuale, nome di dominio, insidie e domande da fare prima di firmare.',
    surtitre: 'Guida per artigiani e piccoli negozi',
    h1: ['Quanto costa un sito web', 'per un artigiano nella Svizzera romanda?'],
    signature: 'Di Thomas Mayoraz. Aggiornato il',
    majTexte: '31 dicembre 2026',
    reponseTitre: 'La risposta breve',
    reponse: `Se lo fa Lei con uno strumento online, conti <strong>da 40 a 80 CHF circa all’anno</strong>, nome di dominio incluso e IVA esclusa, più le Sue ore. Se lo affida a qualcuno, i prezzi di partenza che ho letto vanno da <strong>${vitrine} a 890 CHF il primo anno</strong> per un sito semplice, oppure 790 CHF di attivazione più 348 CHF di costi annuali. Queste offerte non contengono le stesse cose: confronti che cosa è incluso, non solo la prima cifra.`,
    note: 'Da sapere: vendo questo servizio. I miei prezzi figurano qui accanto a quelli degli altri, con le fonti.',
    illustrationAlt: 'Schizzo dell’impaginazione di un sito su un banco da lavoro, con metro pieghevole e matita.',
    sommaireTitre: 'Indice',
    sommaire: ['Le tre soluzioni in una tabella', 'Quanto costa in tre anni', 'Quale scegliere', 'Nome di dominio e hosting: chi possiede che cosa', 'Le insidie più comuni', 'Domande da fare prima di firmare', 'Quando un sito non è necessario', 'Fonti dei prezzi'],
    solution: 'Soluzione',
    colonnes: ['Per iniziare', 'Poi, all’anno', 'Che cosa fa Lei', 'Che cosa è incluso'],
    solutions: [
      {
        nom: 'Lo fa Lei',
        detail: 'Esempio: Infomaniak Site Creator, IVA esclusa',
        cases: ['Lite: 37.80 CHF il primo anno. Pro: 52.80 CHF.', 'Lite: 46.80 CHF. Pro: 66 CHF. Nome di dominio a parte.', 'Tutto: testi, foto, impaginazione, impostazioni, aggiornamenti.', 'Lite: 6 pagine. Pro: pagine illimitate. Nome di dominio gratuito il primo anno.'],
      },
      {
        nom: 'Un indipendente',
        detail: 'Esempio: i miei prezzi, visto che vendo questo servizio',
        cases: [`${vitrine} CHF (sito semplice), ${complet} CHF (sito completo), ${gere} CHF (sito che può modificare Lei).`, `Assistenza facoltativa: ${suivi} CHF. Senza assistenza, paga e gestisce Lei il Suo nome di dominio.`, 'Lei invia i testi, gli orari e le foto.', 'Primo anno incluso e bozza gratuita prima di decidere.'],
      },
      {
        nom: 'Un’agenzia o un’azienda web',
        detail: 'Esempi: due fornitori che pubblicano i loro prezzi',
        cases: ['webromand: 890 CHF. localsearch: da 790 CHF (3 pagine) a 5090 CHF (20 pagine) di attivazione.', 'localsearch: da 348 a 1188 CHF di costi annuali. webromand: la pagina non indica il prezzo dal secondo anno.', 'Lei fornisce le informazioni e approva il risultato.', 'webromand: dominio, hosting e manutenzione il primo anno. localsearch: nome di dominio e certificato di sicurezza.'],
      },
    ],
    solutionsNote: 'Questi esempi non sono né una classifica né l’intero mercato. Altri strumenti online, come Wix o Jimdo, mostrano prezzi che cambiano secondo il Paese: verifichi presso di loro l’importo in franchi. Molte aziende lavorano anche su preventivo.',
    troisIntro: 'Un prezzo di partenza non basta. Ecco il totale su tre anni, calcolato con i prezzi pubblicati.',
    totauxColonnes: ['Esempio', 'Totale su tre anni', 'Calcolo'],
    totaux: [
      ['Infomaniak Site Creator Lite, fatto da Lei', '152.80 CHF IVA esclusa, più le Sue ore', '37.80, poi due volte 46.80 e due volte 10.70 per il nome di dominio.'],
      ['Il mio sito semplice con assistenza', `${trois} CHF`, `${vitrine}, poi due volte ${suivi}.`],
      ['Il mio sito semplice senza assistenza', `circa ${sansSuivi} CHF`, `${vitrine}, poi due volte 10.70 per il nome di dominio.`],
      ['localsearch MyWEBSITE, pacchetto S', 'da 1486 a 1834 CHF', '790, più due o tre volte 348: la pagina non dice se i costi annuali sono dovuti già il primo anno.'],
    ],
    troisNotes: [offre.it.sansSuivi, 'Nessuno di questi totali comprende le modifiche importanti richieste in seguito. webromand non compare in questa tabella perché non pubblica un prezzo per gli anni successivi.'],
    choix: [
      ['Farlo da sé', 'È la scelta giusta se ha qualche serata a disposizione, se Le piace provare e se Le basta una presentazione semplice. In denaro è di gran lunga la soluzione meno cara. La difficoltà non è lo strumento, ma scrivere i testi, scegliere le foto e tenere aggiornato il sito.'],
      ['Un indipendente', 'È la scelta giusta se desidera un unico interlocutore e un prezzo contenuto. Il limite: è una sola persona, quindi sono possibili ritardi e assenze. Chieda che cosa succede se smette, e verifichi di poter ripartire con il Suo nome di dominio e il Suo sito.'],
      ['Un’agenzia o un’azienda web', 'È la scelta giusta se desidera un gruppo di persone, servizi in più (pubblicità, redazione, più lingue) o un progetto più grande. Negli esempi qui sopra, i costi annuali salgono con le dimensioni del sito: legga il contratto per intero.'],
    ],
    mots: [
      ['Il nome di dominio', 'È il Suo indirizzo, per esempio la-sua-azienda.ch. È il pezzo più importante: lo faccia registrare a Suo nome (localsearch, per esempio, scrive sulla sua pagina che La indica come proprietario). Da Infomaniak, un .ch è indicato a 10.70 CHF all’anno e può essere trasferito altrove 60 giorni dopo la registrazione.'],
      ['L’hosting', 'È il luogo in cui il sito è conservato e messo a disposizione dei visitatori. Può essere compreso in un abbonamento o fatturato a parte. Un sito che ha bisogno di una banca dati, di un’area di gestione o di un negozio online richiede più di un sito di poche pagine: faccia quantificare la differenza.'],
      ['I testi, le foto e i file del sito', 'Conservi sempre una copia dei Suoi testi e delle Sue foto. Un sito costruito con uno strumento online non si può sempre spostare altrove: lo chieda prima. Con me, se smette, Le consegno il nome di dominio e i file del sito.'],
      ['Il profilo Google', 'Deve essere collegato a un account che appartiene a Lei. Un fornitore può esservi invitato e poi rimosso.'],
    ],
    pieges: [
      ['Il prezzo del primo anno.', 'Da Infomaniak, per esempio, Site Creator Lite costa 37.80 CHF il primo anno e poi 46.80 CHF, e il dominio .ch è proposto a 5 CHF il primo anno e poi a 10.70 CHF.'],
      ['Il prezzo al mese che La vincola per diversi anni.', 'Lo stesso Site Creator Lite è indicato anche a 1.95 CHF al mese, ma questo prezzo vale per i primi 48 mesi pagati in anticipo.'],
      ['L’IVA.', 'Alcuni prezzi sono indicati senza. Chieda l’importo che pagherà davvero.'],
      ['Il nome di dominio intestato a un’altra persona.', 'Se non è registrato a Suo nome, cambiare fornitore diventa difficile.'],
      ['Le modifiche.', 'Cambiare un orario o una foto è incluso, a pagamento, o può farlo Lei? Quante volte all’anno?'],
      ['La durata minima.', 'Chieda come si disdice, con quale preavviso e che cosa succede poi al sito.'],
    ],
    promesse: ['La promessa di essere primi su Google.', 'Lo scrive Google stesso:', 'nessuno può garantire il primo posto'],
    liensGoogle: { seo: seo('it'), fiche: google('it') },
    questions: [
      'Qual è l’importo totale il primo anno e poi ogni anno successivo, IVA compresa?',
      'Il nome di dominio è registrato a mio nome? Chi lo paga e chi lo rinnova?',
      'Se smetto, che cosa recupero: nome di dominio, testi, foto, file del sito?',
      'C’è una durata minima e un preavviso di disdetta?',
      'Chi fa le modifiche, in quanto tempo e a che prezzo?',
      'Dove è ospitato il sito, e l’hosting è compreso?',
      'Il sito è leggibile sul telefono? Posso vedere online dei lavori già realizzati?',
      'Ricevo una bozza o un’anteprima prima di pagare?',
    ],
    sansSite: [
      'Se la Sua agenda è piena grazie al passaparola e non cerca nuovi clienti, un sito può aspettare.',
      ['Se riceve i clienti o va da loro, cominci con un profilo Google:', 'può aggiungerlo senza spese', 'Mostra il Suo indirizzo o la Sua zona, gli orari, il telefono e le recensioni.'],
      'Un sito diventa utile quando le persone hanno bisogno di dettagli prima di chiamarLa: le Sue prestazioni, esempi di lavori, le tariffe o la procedura da seguire.',
    ],
    sourcesIntro: 'Pagine ufficiali in francese, lette il 30 dicembre 2026. I prezzi cambiano: verifichi prima di decidere.',
    sources: [
      { url: creator, nom: 'Infomaniak, prezzi di Site Creator', suite: ': fatturazione annuale, prezzi IVA esclusa.' },
      { url: domaine, nom: 'Infomaniak, prezzi del dominio .ch', suite: ': la pagina indica sia «TTC» (IVA compresa) sia «i prezzi non includono l’IVA».' },
      { url: localsearch, nom: 'localsearch, MyWEBSITE', suite: ': la pagina non precisa se l’IVA è compresa.' },
      { url: webromand, nom: 'webromand, creazione di siti', suite: ': la pagina non precisa se l’IVA è compresa.' },
    ],
    mesPrix: 'I miei prezzi e che cosa comprendono',
    projets: ['Per vedere il risultato di un progetto, con le scelte e le misure:', 'e'],
    erreur: ['Un errore in questa guida?', 'Mi scriva'],
    fin: ['Vedere prima di decidere', 'Preparo una bozza gratuita della Sua pagina iniziale, senza impegno.', 'La mia offerta e i miei prezzi'],
    accueil: 'Pagina iniziale',
  },
};
