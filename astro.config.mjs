// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { createLastmodResolver } from './scripts/sitemap-lastmod.mjs';
import { PAGES, SITE } from './src/data/adresses.mjs';

// lastmod réel par page : date du dernier commit touchant la page ou l'un de ses
// composants. Sans historique git disponible, la fonction renvoie null et la
// balise lastmod est simplement omise (aucune date inventée).
const lastmodFor = createLastmodResolver();

// https://astro.build/config
export default defineConfig({
  site: SITE,
  integrations: [sitemap({
    // Page de confirmation : noindex + hors sitemap (contenu mince, pas un objectif SEO)
    // + /contact/merci/ et /jeu-trex/ : noindex déclarés, elles ne doivent PAS être
    //   dans le sitemap (sinon GSC signale « Submitted URL marked 'noindex' »).
    filter: (page) => !page.includes('/contact/merci/')
                     && !page.includes('/jeu-trex/'),
    // Pages en anglais, allemand et italien, fabriquées après la construction.
    customPages: PAGES.filter((p) => !p.aPart && !p.cachee).flatMap((p) => [p.en, p.de, p.it].map((a) => SITE + a)),
    serialize: (item) => {
      const lastmod = lastmodFor(item.url);
      return lastmod ? { ...item, lastmod } : item;
    },
  })],
});
