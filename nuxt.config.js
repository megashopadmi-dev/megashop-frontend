import colors from 'vuetify/es5/util/colors'

export default {
  // Se incrusta en el build para el navegador
  env: {
    MAPBOX_TOKEN: process.env.MAPBOX_TOKEN,
  },

  // Global page headers: https://go.nuxtjs.dev/config-head
  head: {
    titleTemplate: '%s',
    title: 'Megashop',
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: '' },
      { name: 'format-detection', content: 'telephone=no' },

      { property: 'og:site_name', content: 'http://megashop.click' },
      { hid: 'og:title', name: 'og:title', content: 'Megashop' },

      {
        hid: 'og:description',
        property: 'og:description',
        content: 'Megashop',
      },
      {
        hid: 'og:image',
        property: 'og:image',
        content: '/favicon.ico',
      },
      { hid: 'og:type', property: 'og:type', content: 'website' },
      { property: 'og:image:type', content: 'image/jpeg' },

      { hid: 'og:url', property: 'og:url', content: 'https://megashop.click' },
      { hid: 'og:image:width', property: 'og:image:width', content: '300' },
      { hid: 'og:image:height', property: 'og:image:height', content: '300' },
    ],
    link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
  },

  // Global CSS: https://go.nuxtjs.dev/config-css
  css: ['mapbox-gl/dist/mapbox-gl.css', '~/assets/swal.css'],

  // Plugins to run before rendering page: https://go.nuxtjs.dev/config-plugins
  plugins: [
    { src: '~/plugins/vue2editor.js', mode: 'client' },
    { src: '@/plugins/dayjs' },
    { src: '@/plugins/vuesnip', mode: 'client' },
    { src: '~/plugins/vue-masonry', mode: 'client' },
    { src: '~/plugins/vue-mapbox', mode: 'client' },
    { src: '~/plugins/vuex-persist', mode: 'client' },
  ],

  // Auto import components: https://go.nuxtjs.dev/config-components
  components: true,

  // Modules for dev and build (recommended): https://go.nuxtjs.dev/config-modules
  buildModules: [
    // https://go.nuxtjs.dev/eslint
    '@nuxtjs/eslint-module',
    // https://go.nuxtjs.dev/vuetify
    '@nuxtjs/vuetify',
    '@nuxt/image',
    '@nuxtjs/google-fonts',
  ],

  // Modules: https://go.nuxtjs.dev/config-modules
  modules: [
    // https://go.nuxtjs.dev/axios
    '@nuxtjs/axios',
    '@nuxtjs/auth-next',
    // https://go.nuxtjs.dev/pwa
    // '@nuxtjs/pwa',
    '@nuxtjs/apollo',
    'vue2-editor/nuxt',
    'vue-sweetalert2/nuxt',
    '@nuxtjs/cloudinary',
    '@nuxtjs/dayjs',
    '@nuxt/image',
  ],

  // Axios module configuration: https://go.nuxtjs.dev/config-axios
  axios: {
   // baseURL: process.env.BASE_URL_PRODUCTION_API,
     baseURL: process.env.BASE_URL_LOCAL_API,
  },

  // Nuxt Image
  image: {
    cloudinary: {
      baseURL: `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`,
    },
  },

  // Google font
  googleFonts: {
    families: {
      Montserrat: [400, 500, 600, 700, 800],
    },
  },

  // Auth
  auth: {
    strategies: {
      cookie: {
        options: {
          secure: true,
        },
      },
      // El idToken de Firebase dura 1 hora: el esquema "refresh" lo renueva
      // con el refreshToken para que la sesión no se cierre sola.
      local: {
        scheme: 'refresh',
        token: {
          property: 'data.idToken',
          global: true,
          maxAge: 60 * 60,
        },
        refreshToken: {
          property: 'data.refreshToken',
          data: 'refreshToken',
          maxAge: 60 * 60 * 24 * 30,
        },
        endpoints: {
          login: { url: '/auth/login', method: 'post' },
          refresh: { url: '/auth/refresh', method: 'post' },
          user: { url: '/user/me', method: 'get' },
          logout: false,
        },
      },
    },
    redirect: {
      login: '/auth/login',
      logout: '/',
      callback: '/auth/login',
      home: '/',
    },
  },

  // PWA module configuration: https://go.nuxtjs.dev/pwa
  /* pwa: {
    manifest: {
      lang: 'en',
    },
  }, */

  // Dayjs
  dayjs: {
    locales: ['es'],
    defaultLocale: 'es',
    defaultTimeZone: 'America/Guayaquil',
    plugins: ['utc', 'timezone', 'customParseFormat'],
  },

  apollo: {
    clientConfigs: {
      default: {
        httpEndpoint: process.env.GRAPHQL_URL || 'http://localhost:3000/graphql',
        // httpEndpoint: 'http://185.28.23.120:3000/graphql',
      },
    },
  },

  // Vuetify module configuration: https://go.nuxtjs.dev/config-vuetify
  vuetify: {
    customVariables: ['~/assets/variables.scss'],
    theme: {
      dark: false,
      themes: {
        light: { primary: '#2b4ba3' },
        dark: {
          primary: '#2b4ba3',
          accent: colors.grey.darken3,
          secondary: colors.amber.darken3,
          info: colors.teal.lighten1,
          warning: colors.amber.base,
          error: colors.deepOrange.accent4,
          success: colors.green.accent3,
        },
      },
    },
  },

  // Cloudinary
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  // Build Configuration: https://go.nuxtjs.dev/config-build
  build: {
    babel: {
      plugins: [
        ['@babel/plugin-transform-class-properties', { loose: true }],
        ['@babel/plugin-transform-private-methods', { loose: true }],
        ['@babel/plugin-transform-private-property-in-object', { loose: true }],
      ],
    },
  },

  server: {
    port: 8000, // default: 3000
    host: '0.0.0.0', // default: localhost
  },

  publicRuntimeConfig: {
    urlServer: process.env.BASE_URL_PRODUCTION_API || process.env.BASE_URL_LOCAL_API,
    baseImageURL: process.env.BASE_URL_PRODUCTION_IMAGE || process.env.BASE_URL_LOCAL_IMAGE,
    baseURL: process.env.BASE_URL_PRODUCTION || process.env.BASE_URL_LOCAL,
  },
}
