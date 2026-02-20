import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: false },
  ssr: true,
  
  // Add alias configuration
  alias: {
    '@': '.',
    '@app': './app',
  },
  
  modules: [
    '@nuxtjs/tailwindcss',
    ['@pinia/nuxt', {
      autoImports: ['defineStore'],
      storesDir: './stores',
    }],
    ['@nuxtjs/google-fonts', {
      families: {
        Roboto: [400, 700],
        Battambang: [400, 500, 600, 700, 800, 900],
      },
      display: 'swap',
      download: true,
    }],
    '@vueuse/nuxt',
  ],

  build: {
    transpile: ['vuetify'],
  },

  devServer: {
    host: '0.0.0.0',
    port: 7000,
  },

  vite: {
    server: {
      hmr: {
        port: 24679,
      },
    },
    vue: {
      template: {
        transformAssetUrls: {
          base: null,
          includeAbsolute: false,
        },
      },
    },
  },

  runtimeConfig: {
    public: {
      apiEndPoint: process.env.NUXT_PUBLIC_API_ENDPOINT,
      locale: process.env.NUXT_PUBLIC_APP_DEFAULT_LANGUAGE,
      baseURL: process.env.NUXT_PUBLIC_BASE_URL,
    },
  },

  plugins: [
    '~/plugins/iconify.ts',
    '~/plugins/vuetify.ts',
    '~/plugins/i18n.config.ts',
  ],

  pages: true,

  css: [
    "~/assets/css/tailwind.css",
    '@mdi/font/css/materialdesignicons.min.css',
  ],
})