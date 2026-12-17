<template>
  <v-card color="primary" class="white--text" dark>
    <v-container>
      <v-row no-gutters class="py-md-10 py-2" justify="center">
        <!--   Redes Sociales -->
        <v-col cols="12" sm="2">
          <h3 class="pb-4">Redes Sociales</h3>
          <div class="footer-social">
            <a
              v-for="contact in contacts"
              :key="contact.name"
              class="footer-social__link"
              :href="contact.url"
              target="_blank"
              rel="noopener"
              :aria-label="contact.name"
            >
              <img width="30" height="30" :src="contact.icon" :alt="contact.name" />
            </a>
          </div>
        </v-col>
        <!--   Contactos -->
        <v-col cols="12" sm="4" class="pt-8 pt-md-0">
          <h3 class="pb-4">Contactos</h3>
          <v-row v-for="contact in contcs" :key="contact">
            <span class="ml-3">{{ contact }}</span>
          </v-row>
        </v-col>
        <!--   About -->
        <v-col cols="12" sm="3" class="pt-8 pt-md-0">
          <h3 class="pb-4">Acerca de:</h3>
          <v-row v-for="about in abouts" :key="about.name">
            <a class="white--text ml-3" :href="about.path">
              {{ about.name }}
            </a>
          </v-row>
        </v-col>

        <!--   coming soon -->
       <v-col cols="12" sm="3" class="pt-8 pt-md-0">
  <h3 class="mb-4">Próximamente</h3> <!-- mb-4 agrega espacio debajo del título -->
  <v-row class="pt-2 pt-md-0" align="center" justify="start">
    <v-col
      v-for="prox in proxs"
      :key="prox.name"
      cols="auto"
      class="d-flex justify-center px-2" 
    >
      <img width="50" :src="prox.url" />
    </v-col>
  </v-row>
</v-col>

      </v-row>
      <v-divider></v-divider>

      <v-card-text flat tile class="lighten-1 white--text text-center">
        © Copyright
        {{ new Date().getFullYear() }} —
        <strong>MEGASHOP All Rights Reserved.</strong>
      </v-card-text>
    </v-container>
  </v-card>
</template>
<script>
export default {
  name: 'App',

  data: () => ({
    contcs: [
      'Miguel Riofrio entre Bolivar y Bernardo Valdivieso',
      'soporte@megashop.com',
      '+593 980457039',
    ],
   proxs: [
  {
    name: 'android',
    url: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/googleplay.svg',
  },
  {
    name: 'ios',
    url: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/appstore.svg',
  },
],
    abouts: [
      {
        name: 'Términos y Condiciones',
        path: '/termAndConditions',
      },
      {
        name: 'Políticas de Privacidad',
        path: '/politics',
      },
    ],
    contacts: [
      {
        name: 'Facebook',
        url: 'https://www.facebook.com/megashopec',
        icon: '/social/facebook.png',
      },
      {
        name: 'Instagram',
        url: 'https://www.instagram.com/megashopec/',
        icon: '/social/instagram.png',
      },
      {
        name: 'Tik-Tok',
        url: 'https://vm.tiktok.com/ZMRoyBXqc/',
        icon: '/social/tiktok.png',
      },
      {
        name: 'Youtube',
        url: 'https://youtube.com/channel/UCOq80hAqUtpnLBXtc_d_03w',
        icon: '/social/youtube.png',
      },
      {
        name: 'X',
        url: 'https://twitter.com/megashopec?t=Jbo_KDDHc7rB-LTMRBEsow&s=09',
        icon: '/social/x.svg',
      },
    ],
  }),
}
</script>
<style lang="scss" scoped>
li {
  list-style: none;
}
a {
  text-decoration: none;
}
/* Redes sociales: todas en una fila en el celular, sin huecos raros */
.footer-social {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.footer-social__link,
.footer-social__link img {
  display: block;
}
</style>
