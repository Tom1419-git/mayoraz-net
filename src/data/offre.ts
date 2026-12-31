// Offre de sites web : une seule source pour les prix, les pages (fr, en, de, it) et les données structurées.
// Entrée à 600 CHF décidée par Thomas le 25/12/2026, 1000 CHF le 25/12/2026, 1300 CHF le 26/10/2026 ; contenu du suivi à 69 CHF décidé le 24/12/2026, facultatif depuis le 25/12/2026.
// Allemand : orthographe suisse (ss, jamais d'eszett) et vouvoiement (Sie). Italien : vouvoiement (Lei).
// Toute modification d'un texte doit être faite dans les quatre langues.

export type Langue = 'fr' | 'en' | 'de' | 'it';

export const suivi = 69;
const vitrine = 600;
const complet = 1000;
const gere = 1300;

export const adresses: Record<Langue, string> = {
  fr: '/creation-site-internet/',
  en: '/en/web-design-lausanne/',
  de: '/de/website-erstellen-lassen/',
  it: '/it/creazione-siti-web/',
};

interface Texte {
  titre: string;
  description: string;
  service: string;
  zones: string[];
  accueil: string;
  surtitre: string;
  h1: [string, string];
  intro: string;
  demander: string;
  voirPrix: string;
  /** Phrase avant le lien vers l'analyse gratuite. */
  dejaSite: string;
  prix: string;
  /** Montant d'entrée, par exemple « dès 600 CHF ». */
  des: (n: number) => string;
  formules: { nom: string; prix: number; pour: string; points: string[]; conseille?: boolean }[];
  /** Étiquette de la formule mise en avant. Pas de « la plus choisie » tant que ce n'est pas vrai. */
  conseil: string;
  evolutif: [string, string];
  /** Cloudflare est américain : ne pas écrire que tout est suisse, seulement le nom de domaine. */
  hebergement: [string, string];
  ensuite: [string, string];
  sansSuivi: string;
  enLigne: string;
  /** Phrase avant les liens vers les pages des projets clients. */
  detailProjets: string;
  /** Lien vers le guide des prix (src/data/guide.ts). */
  guide: string;
  deroulement: string;
  etapes: [string, string][];
  qui: string;
  quiTexte: string;
  parcours: string;
  questions: string;
  faq: { q: string; a: string }[];
  fin: [string, string];
}

/** Ce qui reste sans le suivi (site vitrine seulement). Repris dans la FAQ et dans le guide des prix. */
const sansSuivi: Record<Langue, string> = {
  fr: `Le suivi à ${suivi} CHF par an est facultatif. Sans lui, l'hébergement de votre site vitrine reste gratuit. Vous payez vous-même votre nom de domaine, et la surveillance et les modifications ne sont plus comprises.`,
  en: `The CHF ${suivi} yearly plan is optional. Without it, hosting for your simple website remains free. You pay for your domain name yourself, and monitoring and changes are no longer included.`,
  de: `Die Betreuung für CHF ${suivi} pro Jahr ist freiwillig. Ohne sie bleibt das Hosting Ihrer einfachen Website kostenlos. Ihren Domainnamen bezahlen Sie selbst, und Überwachung und Änderungen sind nicht mehr inbegriffen.`,
  it: `L’assistenza a CHF ${suivi} all’anno è facoltativa. Senza di essa, l’hosting del Suo sito semplice resta gratuito. Paga Lei il Suo nome di dominio, e il controllo del sito e le modifiche non sono più compresi.`,
};

export const offre: Record<Langue, Texte> = {
  fr: {
    titre: 'Création de site internet à Lausanne, dès 600 CHF',
    description: 'Création de sites internet pour commerces, artisans et associations à Lausanne et en Suisse romande. Dès 600 CHF, première année comprise, maquette gratuite.',
    service: 'Création de site internet',
    zones: ['Lausanne', 'Vaud', 'Valais', 'Suisse romande'],
    accueil: 'Accueil',
    surtitre: 'Lausanne et Suisse romande',
    h1: ['Création de site internet', 'à Lausanne.'],
    intro: 'Je crée des sites web pour des commerces, des artisans et des associations de Lausanne et de Suisse romande. Un site vitrine commence à 600 CHF, première année comprise. Vous voyez une maquette gratuite avant de décider.',
    demander: 'Demander une maquette gratuite',
    voirPrix: 'Voir les prix',
    dejaSite: 'Vous avez déjà un site ?',
    prix: 'Prix',
    des: (n) => `dès ${n.toLocaleString('fr-CH').replace(/[’'\u202f]/g, ' ')} CHF`,
    formules: [
      {
        nom: 'Site vitrine',
        prix: vitrine,
        pour: 'Pour être présent en ligne et contacté.',
        points: ['Quelques pages', 'Formulaire de contact', 'Lisible sur téléphone', 'Première année comprise'],
      },
      {
        nom: 'Site complet',
        prix: complet,
        conseille: true,
        pour: 'Pour présenter chaque service et ressortir près de chez vous.',
        points: ['Tout le site vitrine', 'Une page par service', 'Fiche Google mise à jour : adresse, horaires et lien vers le site', 'Première année comprise'],
      },
      {
        nom: 'Site que vous gérez vous-même',
        prix: gere,
        pour: 'Pour changer vos textes et vos photos sans moi.',
        points: ['Tout le site complet', 'Un espace pour modifier vos textes et vos photos', 'Fiche Google entièrement refaite : textes, photos, services et horaires', 'Première année comprise'],
      },
    ],
    conseil: 'Recommandée',
    evolutif: ['Prix évolutif selon votre projet.', 'Vous connaissez le montant avant de commencer.'],
    hebergement: ['Hébergement et nom de domaine.', 'En général, votre site est hébergé chez Cloudflare et votre nom de domaine est pris chez Infomaniak, en Suisse. Vous avez déjà un site ou un CMS ? Je m’adapte.'],
    ensuite: [`Suivi facultatif : ${suivi} CHF par an`, ", dès la deuxième année. Je m'occupe de votre nom de domaine, je surveille le site, je fais deux petites modifications par an et je vous envoie un bilan. Une boutique en ligne ou un besoin particulier : je vous fais un devis avant de commencer."],
    sansSuivi: sansSuivi.fr,
    enLigne: 'Sites déjà en ligne',
    detailProjets: 'Le besoin, les choix et les mesures de chaque site :',
    guide: 'Vous comparez encore ? Le guide des prix d’un site en Suisse romande',
    deroulement: 'Comment ça se passe',
    etapes: [
      ["Vous m'écrivez", 'Votre activité, votre commune et votre site actuel si vous en avez un.'],
      ['Je prépare une maquette', 'Elle est gratuite et ne vous engage à rien.'],
      ['Je construis le site', "Vous m'envoyez vos textes, vos horaires et vos photos."],
      ['Il est en ligne', 'La première année, je surveille le site et je m’occupe de votre nom de domaine. Ensuite, vous choisissez.'],
    ],
    qui: 'Qui fait le site',
    quiTexte: "Moi, du premier message à la mise en ligne. Je suis apprenti informaticien à l'ETML, à Lausanne, et je fais aussi tourner mes propres serveurs.",
    parcours: 'Mon parcours',
    questions: 'Questions fréquentes',
    faq: [
      {
        q: 'Combien coûte un site internet pour un commerce à Lausanne ?',
        a: `Chez moi, un site vitrine de quelques pages avec un formulaire de contact commence à ${vitrine} CHF, première année comprise. Un site complet, avec une page par service et la fiche Google mise à jour, commence à ${complet} CHF. Un site que vous modifiez vous-même, avec la fiche Google entièrement refaite, commence à ${gere} CHF. Le prix évolue selon votre projet. Dès la deuxième année, le suivi à ${suivi} CHF par an est facultatif.`,
      },
      {
        q: `Le suivi à ${suivi} CHF par an est-il obligatoire ?`,
        a: `Non. ${sansSuivi.fr} Il est utile si vous voulez que je m’occupe de votre nom de domaine, que je surveille le site et que je fasse deux petites modifications par an. Un bilan de l’année est aussi compris. Les changements plus importants font l’objet d’un devis séparé.`,
      },
      {
        q: 'Où mon site est-il hébergé ?',
        a: 'En général chez Cloudflare, un réseau mondial qui protège aussi le site contre les attaques. Il n’est pas hébergé chez moi : votre site ne dépend pas de mes serveurs. Le nom de domaine est pris chez Infomaniak, une entreprise suisse.',
      },
      {
        q: 'J’ai déjà un site. Pouvez-vous partir de l’existant ?',
        a: 'Oui. Je m’adapte à votre site, à votre hébergeur ou à votre outil de gestion (CMS) actuel. Je regarde d’abord ce que vous avez, puis je vous dis ce qui peut être gardé et combien coûtent les changements.',
      },
      {
        q: 'La maquette gratuite m’engage-t-elle ?',
        a: 'Non. Vous voyez à quoi votre page d’accueil pourrait ressembler. Si elle ne vous plaît pas, vous ne devez rien.',
      },
      {
        q: 'Et si je ne veux plus continuer ?',
        a: 'Je vous remets le nom de domaine et les fichiers du site. Vous pouvez les confier à quelqu’un d’autre.',
      },
      {
        q: 'Travaillez-vous en dehors de Lausanne ?',
        a: 'Oui, dans toute la Suisse romande. Le Garage Darbellay, par exemple, est à Martigny. Je me déplace chez vous à Lausanne et en Suisse romande. Si vous préférez, nous pouvons aussi avancer à distance.',
      },
    ],
    fin: ['Voir votre futur site avant de décider', 'Écrivez-moi quelques lignes, je réponds sous 24 heures ouvrées.'],
  },

  en: {
    titre: 'Web design in Lausanne, from CHF 600 | Thomas Mayoraz',
    description: 'Websites for shops, tradespeople and associations in Lausanne and French-speaking Switzerland. From CHF 600, first year included, free mockup.',
    service: 'Web design',
    zones: ['Lausanne', 'Vaud', 'Valais', 'French-speaking Switzerland'],
    accueil: 'Home',
    surtitre: 'Lausanne and French-speaking Switzerland',
    h1: ['Web design', 'in Lausanne.'],
    intro: 'I build websites for shops, tradespeople and associations in Lausanne and French-speaking Switzerland. A simple website starts at CHF 600, first year included. You see a free mockup before you decide.',
    demander: 'Request a free mockup',
    voirPrix: 'See the prices',
    dejaSite: 'Already have a website?',
    prix: 'Prices',
    des: (n) => `from CHF ${n}`,
    formules: [
      {
        nom: 'Simple website',
        prix: vitrine,
        pour: 'So that you are online and people can get in touch.',
        points: ['A few pages', 'Contact form', 'Easy to read on a phone', 'First year included'],
      },
      {
        nom: 'Complete website',
        prix: complet,
        conseille: true,
        pour: 'So that you can present each service and show up in local searches.',
        points: ['Everything in the simple website', 'One page per service', 'Google Business Profile updated: address, opening hours and link to the website', 'First year included'],
      },
      {
        nom: 'Website you manage yourself',
        prix: gere,
        pour: 'So that you can change your text and photos without me.',
        points: ['Everything in the complete website', 'A private area to edit your text and photos', 'Google Business Profile completely redone: text, photos, services and opening hours', 'First year included'],
      },
    ],
    conseil: 'Recommended',
    evolutif: ['The price depends on your project.', 'You know the amount before we start.'],
    hebergement: ['Hosting and domain name.', 'Your website is usually hosted with Cloudflare and your domain name is registered with Infomaniak, in Switzerland. Already have a website or a CMS? I can work with it.'],
    ensuite: [`Optional yearly plan: CHF ${suivi}`, ', from the second year. I take care of your domain name, monitor the website, make two small changes a year and send you a yearly review. For an online shop or a special request, I give you a quote before we start.'],
    sansSuivi: sansSuivi.en,
    enLigne: 'Websites already online',
    detailProjets: 'The need, the choices and the measurements for each site:',
    guide: 'Still comparing? The guide to website prices in French-speaking Switzerland',
    deroulement: 'How it works',
    etapes: [
      ['You write to me', 'Tell me about your business, where you are based and your current website, if you have one.'],
      ['I prepare a mockup', 'It is free and commits you to nothing.'],
      ['I build the website', 'You send me your text, opening hours and photos.'],
      ['It goes online', 'For the first year, I monitor the website and take care of your domain name. After that, you choose.'],
    ],
    qui: 'Who builds the website',
    quiTexte: 'I do, from the first message to the launch. I am an IT apprentice at ETML in Lausanne, and I also run my own servers.',
    parcours: 'My background',
    questions: 'Frequently asked questions',
    faq: [
      {
        q: 'How much does a website cost for a business in Lausanne?',
        a: `With me, a simple website with a few pages and a contact form starts at CHF ${vitrine}, first year included. A complete website, with one page per service and your Google Business Profile updated, starts at CHF ${complet}. A website you can edit yourself, with your Google Business Profile completely redone, starts at CHF ${gere}. The price depends on your project. From the second year, the yearly plan at CHF ${suivi} is optional.`,
      },
      {
        q: `Is the CHF ${suivi} yearly plan compulsory?`,
        a: `No. ${sansSuivi.en} It is useful if you want me to take care of your domain name, monitor the website and make two small changes a year. A yearly review is also included. Larger changes are quoted separately.`,
      },
      {
        q: 'Where is my website hosted?',
        a: 'Usually with Cloudflare, a global network that also protects the website against attacks. It is not hosted at my home, so your website does not depend on my servers. The domain name is registered with Infomaniak, a Swiss company.',
      },
      {
        q: 'I already have a website. Can you work with it?',
        a: 'Yes. I adapt to your current website, hosting provider or content management system (CMS). I look at what you have first, then tell you what can be kept and how much the changes cost.',
      },
      {
        q: 'Does the free mockup commit me to anything?',
        a: 'No. You see what your home page could look like. If you do not like it, you owe nothing.',
      },
      {
        q: 'What if I no longer want to continue?',
        a: 'I hand over the domain name and the website files. You can entrust them to someone else.',
      },
      {
        q: 'Do you work outside Lausanne?',
        a: 'Yes, throughout French-speaking Switzerland. Garage Darbellay, for example, is in Martigny. I come to you in Lausanne and across French-speaking Switzerland. If you prefer, we can also work remotely.',
      },
      {
        q: 'Which language do we work in?',
        a: 'French or English, whichever you prefer. French is my native language.',
      },
    ],
    fin: ['See your future website before you decide', 'Send me a few lines and I will reply within one working day.'],
  },

  de: {
    titre: 'Website erstellen lassen in Lausanne, ab CHF 600',
    description: 'Websites für Geschäfte, Handwerksbetriebe und Vereine in Lausanne und der Westschweiz. Ab CHF 600, erstes Jahr inbegriffen, kostenloser Entwurf.',
    service: 'Erstellung von Websites',
    zones: ['Lausanne', 'Waadt', 'Wallis', 'Westschweiz'],
    accueil: 'Startseite',
    surtitre: 'Lausanne und Westschweiz',
    h1: ['Website erstellen lassen', 'in Lausanne.'],
    intro: 'Ich erstelle Websites für Geschäfte, Handwerksbetriebe und Vereine in Lausanne und der Westschweiz. Eine einfache Website gibt es ab CHF 600, das erste Jahr ist inbegriffen. Bevor Sie sich entscheiden, sehen Sie einen kostenlosen Entwurf.',
    demander: 'Kostenlosen Entwurf anfragen',
    voirPrix: 'Preise ansehen',
    dejaSite: 'Sie haben schon eine Website?',
    prix: 'Preise',
    des: (n) => `ab CHF ${n}`,
    formules: [
      {
        nom: 'Einfache Website',
        prix: vitrine,
        pour: 'Damit Sie online präsent sind und man Sie kontaktieren kann.',
        points: ['Einige Seiten', 'Kontaktformular', 'Auf dem Smartphone gut lesbar', 'Erstes Jahr inbegriffen'],
      },
      {
        nom: 'Umfassende Website',
        prix: complet,
        conseille: true,
        pour: 'Damit Sie jede Dienstleistung vorstellen und in der Umgebung gefunden werden.',
        points: ['Alles aus der einfachen Website', 'Eine Seite pro Dienstleistung', 'Google-Unternehmensprofil aktualisiert: Adresse, Öffnungszeiten und Link zur Website', 'Erstes Jahr inbegriffen'],
      },
      {
        nom: 'Website, die Sie selbst verwalten',
        prix: gere,
        pour: 'Damit Sie Texte und Fotos ohne mich ändern können.',
        points: ['Alles aus der umfassenden Website', 'Ein Bereich, in dem Sie Ihre Texte und Fotos ändern', 'Google-Unternehmensprofil komplett überarbeitet: Texte, Fotos, Dienstleistungen und Öffnungszeiten', 'Erstes Jahr inbegriffen'],
      },
    ],
    conseil: 'Empfohlen',
    evolutif: ['Der Preis richtet sich nach Ihrem Projekt.', 'Sie kennen den Betrag, bevor es losgeht.'],
    hebergement: ['Hosting und Domainname.', 'Ihre Website wird in der Regel bei Cloudflare gehostet, Ihr Domainname wird bei Infomaniak in der Schweiz registriert. Sie haben bereits eine Website oder ein CMS? Ich passe mich an.'],
    ensuite: [`Betreuung auf Wunsch: CHF ${suivi} pro Jahr`, ', ab dem zweiten Jahr. Ich kümmere mich um Ihren Domainnamen, überwache die Website, nehme zwei kleine Änderungen pro Jahr vor und schicke Ihnen einen Jahresrückblick. Für einen Onlineshop oder besondere Wünsche erhalten Sie eine Offerte, bevor es losgeht.'],
    sansSuivi: sansSuivi.de,
    enLigne: 'Websites, die bereits online sind',
    detailProjets: 'Bedarf, Entscheide und Messwerte zu jeder Website:',
    guide: 'Sie vergleichen noch? Der Ratgeber zu den Website-Preisen in der Westschweiz',
    deroulement: 'So läuft es ab',
    etapes: [
      ['Sie schreiben mir', 'Was Sie machen, in welcher Gemeinde Sie sind und welche Website Sie heute haben, falls es eine gibt.'],
      ['Ich bereite einen Entwurf vor', 'Er ist kostenlos und verpflichtet Sie zu nichts.'],
      ['Ich baue die Website', 'Sie schicken mir Ihre Texte, Öffnungszeiten und Fotos.'],
      ['Die Website ist online', 'Im ersten Jahr überwache ich die Website und kümmere mich um Ihren Domainnamen. Danach entscheiden Sie.'],
    ],
    qui: 'Wer die Website macht',
    quiTexte: 'Ich, von der ersten Nachricht bis zur Veröffentlichung. Ich mache eine Informatiklehre an der ETML in Lausanne und betreibe auch meine eigenen Server.',
    parcours: 'Mein Werdegang',
    questions: 'Häufige Fragen',
    faq: [
      {
        q: 'Was kostet eine Website für ein Geschäft in Lausanne?',
        a: `Bei mir gibt es eine einfache Website mit einigen Seiten und einem Kontaktformular ab CHF ${vitrine}, das erste Jahr ist inbegriffen. Eine umfassende Website mit einer Seite pro Dienstleistung und aktualisiertem Google-Unternehmensprofil gibt es ab CHF ${complet}. Eine Website, die Sie selbst bearbeiten können, mit komplett überarbeitetem Google-Unternehmensprofil, gibt es ab CHF ${gere}. Der Preis richtet sich nach Ihrem Projekt. Ab dem zweiten Jahr ist die Betreuung für CHF ${suivi} pro Jahr freiwillig.`,
      },
      {
        q: `Ist die Betreuung für CHF ${suivi} pro Jahr obligatorisch?`,
        a: `Nein. ${sansSuivi.de} Sie lohnt sich, wenn ich mich um Ihren Domainnamen kümmern, die Website überwachen und zwei kleine Änderungen pro Jahr vornehmen soll. Ein Jahresrückblick ist ebenfalls inbegriffen. Für grössere Änderungen erhalten Sie eine separate Offerte.`,
      },
      {
        q: 'Wo wird meine Website gehostet?',
        a: 'In der Regel bei Cloudflare, einem weltweiten Netzwerk, das die Website auch vor Angriffen schützt. Sie läuft nicht bei mir zu Hause und hängt daher nicht von meinen Servern ab. Der Domainname wird bei Infomaniak registriert, einem Schweizer Unternehmen.',
      },
      {
        q: 'Ich habe bereits eine Website. Können Sie darauf aufbauen?',
        a: 'Ja. Ich passe mich an Ihre bestehende Website, Ihren Hosting-Anbieter oder Ihr Content-Management-System (CMS) an. Zuerst schaue ich mir an, was Sie haben, dann sage ich Ihnen, was bleiben kann und was die Änderungen kosten.',
      },
      {
        q: 'Verpflichtet mich der kostenlose Entwurf zu etwas?',
        a: 'Nein. Sie sehen, wie Ihre Startseite aussehen könnte. Wenn sie Ihnen nicht gefällt, schulden Sie mir nichts.',
      },
      {
        q: 'Und wenn ich nicht mehr weitermachen möchte?',
        a: 'Ich übergebe Ihnen den Domainnamen und die Dateien der Website. Sie können damit zu jemand anderem gehen.',
      },
      {
        q: 'Arbeiten Sie auch ausserhalb von Lausanne?',
        a: 'Ja, in der ganzen Westschweiz. Die Garage Darbellay zum Beispiel ist in Martigny. Ich komme zu Ihnen, in Lausanne und in der ganzen Westschweiz. Wenn Sie möchten, können wir auch aus der Ferne zusammenarbeiten.',
      },
      {
        q: 'In welcher Sprache arbeiten wir zusammen?',
        a: 'Sie können mir auf Deutsch schreiben, ich antworte auf Französisch oder Englisch. Meine Muttersprache ist Französisch. Die deutschen Texte für Ihre Website liefern Sie.',
      },
    ],
    fin: ['Sehen Sie Ihre künftige Website, bevor Sie sich entscheiden', 'Schreiben Sie mir ein paar Zeilen, ich antworte innerhalb eines Arbeitstages auf Französisch oder Englisch.'],
  },

  it: {
    titre: 'Creazione di siti web a Losanna, da CHF 600',
    description: 'Siti web per negozi, artigiani e associazioni a Losanna e nella Svizzera romanda. Da CHF 600, primo anno incluso, bozza gratuita.',
    service: 'Creazione di siti web',
    zones: ['Losanna', 'Vaud', 'Vallese', 'Svizzera romanda'],
    accueil: 'Pagina iniziale',
    surtitre: 'Losanna e Svizzera romanda',
    h1: ['Creazione di siti web', 'a Losanna.'],
    intro: 'Creo siti web per negozi, artigiani e associazioni di Losanna e della Svizzera romanda. Un sito semplice parte da CHF 600, primo anno incluso. Prima di decidere, può vedere una bozza gratuita.',
    demander: 'Richiedi una bozza gratuita',
    voirPrix: 'Vedi i prezzi',
    dejaSite: 'Ha già un sito?',
    prix: 'Prezzi',
    des: (n) => `da CHF ${n}`,
    formules: [
      {
        nom: 'Sito semplice',
        prix: vitrine,
        pour: 'Per essere presenti online e farsi contattare.',
        points: ['Alcune pagine', 'Modulo di contatto', 'Leggibile sul telefono', 'Primo anno incluso'],
      },
      {
        nom: 'Sito completo',
        prix: complet,
        conseille: true,
        pour: 'Per presentare ogni servizio e farsi trovare nella Sua zona.',
        points: ['Tutto ciò che offre il sito semplice', 'Una pagina per ogni servizio', 'Profilo Google aggiornato: indirizzo, orari e link al sito', 'Primo anno incluso'],
      },
      {
        nom: 'Sito che gestisce Lei',
        prix: gere,
        pour: 'Per cambiare testi e foto senza di me.',
        points: ['Tutto ciò che offre il sito completo', 'Un’area per modificare i Suoi testi e le Sue foto', 'Profilo Google completamente rifatto: testi, foto, servizi e orari', 'Primo anno incluso'],
      },
    ],
    conseil: 'Consigliato',
    evolutif: ['Il prezzo dipende dal Suo progetto.', 'Conosce l’importo prima di iniziare.'],
    hebergement: ['Hosting e nome di dominio.', 'Di norma, il Suo sito è ospitato da Cloudflare e il Suo nome di dominio è registrato presso Infomaniak, in Svizzera. Ha già un sito o un CMS? Mi adatto.'],
    ensuite: [`Assistenza facoltativa: CHF ${suivi} all’anno`, ', dal secondo anno. Mi occupo del Suo nome di dominio, tengo sotto controllo il sito, faccio due piccole modifiche all’anno e Le invio un resoconto annuale. Per un negozio online o un’esigenza particolare, Le preparo un preventivo prima di iniziare.'],
    sansSuivi: sansSuivi.it,
    enLigne: 'Siti già online',
    detailProjets: 'Esigenza, scelte e misure di ogni sito:',
    guide: 'Sta ancora confrontando? La guida ai prezzi dei siti web in Svizzera romanda',
    deroulement: 'Come funziona',
    etapes: [
      ['Lei mi scrive', 'Mi parli della Sua attività, del Suo comune e del Suo sito attuale, se ne ha uno.'],
      ['Preparo una bozza', 'È gratuita e non La impegna in alcun modo.'],
      ['Realizzo il sito', 'Lei mi invia i testi, gli orari e le foto.'],
      ['Il sito è online', 'Il primo anno tengo sotto controllo il sito e mi occupo del Suo nome di dominio. Poi sceglie Lei.'],
    ],
    qui: 'Chi realizza il sito',
    quiTexte: 'Io, dal primo messaggio alla messa online. Sono apprendista informatico all’ETML di Losanna e gestisco anche i miei server.',
    parcours: 'Il mio percorso',
    questions: 'Domande frequenti',
    faq: [
      {
        q: 'Quanto costa un sito web per un negozio a Losanna?',
        a: `Da me, un sito semplice con alcune pagine e un modulo di contatto parte da CHF ${vitrine}, primo anno incluso. Un sito completo, con una pagina per ogni servizio e il profilo Google aggiornato, parte da CHF ${complet}. Un sito che può modificare Lei, con il profilo Google completamente rifatto, parte da CHF ${gere}. Il prezzo dipende dal Suo progetto. Dal secondo anno, l’assistenza a CHF ${suivi} all’anno è facoltativa.`,
      },
      {
        q: `L’assistenza a CHF ${suivi} all’anno è obbligatoria?`,
        a: `No. ${sansSuivi.it} È utile se desidera che mi occupi del Suo nome di dominio, tenga sotto controllo il sito e faccia due piccole modifiche all’anno. È incluso anche un resoconto annuale. Per le modifiche più importanti preparo un preventivo separato.`,
      },
      {
        q: 'Dov’è ospitato il mio sito?',
        a: 'Di norma da Cloudflare, una rete mondiale che protegge il sito anche dagli attacchi. Non è ospitato a casa mia, quindi il Suo sito non dipende dai miei server. Il nome di dominio è registrato presso Infomaniak, un’azienda svizzera.',
      },
      {
        q: 'Ho già un sito. Può partire da quello?',
        a: 'Sì. Mi adatto al Suo sito, al Suo fornitore di hosting o al Suo sistema di gestione dei contenuti (CMS) attuale. Prima guardo che cosa ha già, poi Le dico che cosa si può tenere e quanto costano le modifiche.',
      },
      {
        q: 'La bozza gratuita mi impegna in qualche modo?',
        a: 'No. Vede come potrebbe essere la Sua pagina iniziale. Se non Le piace, non deve pagare nulla.',
      },
      {
        q: 'E se non voglio più continuare?',
        a: 'Le consegno il nome di dominio e i file del sito. Può affidarli a qualcun altro.',
      },
      {
        q: 'Lavora anche fuori Losanna?',
        a: 'Sì, in tutta la Svizzera romanda. Il Garage Darbellay, per esempio, è a Martigny. Vengo da Lei, a Losanna e nella Svizzera romanda. Se preferisce, possiamo lavorare anche a distanza.',
      },
      {
        q: 'In quale lingua lavoriamo?',
        a: 'Può scrivermi in italiano: rispondo in francese o in inglese. La mia lingua madre è il francese. I testi in italiano per il Suo sito li fornisce Lei.',
      },
    ],
    fin: ['Veda il Suo futuro sito prima di decidere', 'Mi scriva qualche riga: rispondo entro un giorno lavorativo, in francese o in inglese.'],
  },
};
