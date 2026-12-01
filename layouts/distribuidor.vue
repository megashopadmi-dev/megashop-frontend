<template>
  <v-app dark>
    <v-navigation-drawer
      v-model="drawer"
      :mini-variant="miniVariant"
      :clipped="clipped"
      fixed
      color="primary"
      dark
      app
    >
      <v-list dense nav>
        <v-list-item two-line :class="miniVariant && 'px-0'">
          <v-list-item-avatar>
            <div v-if="$auth.user.imageProfile">
              <v-img height="48" width="48" :src="userProfile.imageProfile" />
            </div>
            <div v-else>
              <v-img
                height="48"
                width="48"
                src="https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png"
              />
            </div>
          </v-list-item-avatar>

          <v-list-item-content>
            <v-list-item-title
              >{{ userProfile.name }}
              {{ userProfile.lastName }}</v-list-item-title
            >
            <v-list-item-subtitle>{{ userProfile.email }}</v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>

        <v-divider></v-divider>
        <v-list-item v-for="(item, i) in items" :key="i" :to="item.to" router>
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>

          <v-list-item-content>
            <v-list-item-title v-text="item.title" />
          </v-list-item-content>
        </v-list-item>
      </v-list>

      <div class="pa-2">
        <v-btn class="pink text-capitalize" dark block @click="logout"
          >Cerrar Sesión</v-btn
        >
      </div>
    </v-navigation-drawer>
    <v-app-bar :clipped-left="clipped" fixed app color="primary" dark>
      <v-app-bar-nav-icon @click.stop="drawer = !drawer" />
      <v-btn nuxt to="/" class="text-capitalize blue-grey">{{ title }}</v-btn>
      <v-spacer />
    </v-app-bar>
    <v-main>
      <v-container fluid>
        <nuxt />
      </v-container>
    </v-main>
    <v-footer :absolute="!fixed" app>
      <span>&copy; {{ new Date().getFullYear() }}Megashop</span>
    </v-footer>
  </v-app>
</template>

<script>
export default {
  data() {
    return {
      usuario: [],

      clipped: false,
      drawer: false,
      fixed: true,
      items: [
        {
          icon: 'mdi-apps',
          title: 'Mis Productos',
          to: '/distribuidor/',
        },
        {
          icon: 'mdi-qrcode',
          title: 'Mi QR',
          to: '/distribuidor/qr',
        },
        {
          icon: 'mdi-account-key',
          title: 'Gestiòn de Contraseña',
          to: '/distribuidor/password',
        },
        {
          icon: 'mdi-account',
          title: 'Mi Perfil',
          to: '/distribuidor/profile',
        },
        {
          icon: 'mdi-account',
          title: 'Mis Compras',
          to: '/distribuidor/orders',
        },
      ],

      miniVariant: false,
      title: 'Megashop',
    }
  },
  computed: {
    userProfile() {
      this.$store.dispatch('userProfile')

      const usuario = this.$store.getters.getImageProfile

      return usuario
    },
  },
  methods: {
    logout() {
      // show dialog
      this.$swal({
        title: `¿Estás seguro de cerrar sesión?`,
        text: 'Una vez cerrada la sesión, no podrás acceder a tu cuenta',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Cerrar Sesión',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$auth.logout()
            this.$store.dispatch('deleteCart')
            // this.$router.push('/')
          } catch (error) {}
        }
      })
    },
  },
}
</script>
<style>
.v-main {
  background-color: #f0f2f5;
}
</style>
