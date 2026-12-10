import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    public: {
      siteName: process.env.NUXT_PUBLIC_SITE_NAME || 'SchoenPlein',
      strapiUrl: process.env.NUXT_PUBLIC_STRAPI_URL || '',
      strapiToken: process.env.NUXT_PUBLIC_STRAPI_TOKEN || '',
      useMockData: process.env.NUXT_PUBLIC_USE_MOCK_DATA !== 'false',
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'nl' },
      title: 'SchoenPlein — Schoenen van alle topmerken',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Overzichtelijke schoenenwebshop met veel merken. Kies je maat, bekijk het unieke artikelnummer en plaats direct je bestelling.',
        },
      ],
    },
  },
})
