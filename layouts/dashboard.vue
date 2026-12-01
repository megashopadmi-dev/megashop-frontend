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
            <img
              src="https://firebasestorage.googleapis.com/v0/b/covid19ec-da1e0.appspot.com/o/profile%2FprofileAdmin.jpg?alt=media&token=9521ce2b-3e87-422f-933a-5ddfadb1a2ce"
            />
          </v-list-item-avatar>

          <v-list-item-content>
            <v-list-item-title
              >{{ $auth.user.name }}
              {{ $auth.user.lastName }}</v-list-item-title
            >
            <v-list-item-subtitle>{{ $auth.user.email }}</v-list-item-subtitle>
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
      clipped: false,
      drawer: false,
      fixed: true,
      items: [
        {
          icon: 'mdi-apps',
          title: 'Dashboard',
          to: '/admin/',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Categorías',
          to: '/admin/category',
        },
        {
          icon: 'mdi-apps',
          title: 'Marcas',
          to: '/admin/brands',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Productos',
          to: '/admin/product',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Aliados',
          to: '/admin/affiliate',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Categorias de Aliados',
          to: '/admin/categoryAllies',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Banners',
          to: '/admin/banner',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Posters',
          to: '/admin/poster',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Promociones',
          to: '/admin/promotion',
        },
        {
          icon: 'mdi-account-group',
          title: 'Usuarios',
          to: '/admin/user',
        },

        {
          icon: 'mdi-account-group',
          title: 'Burned',
          to: '/admin/burnerd',
        },
        {
          icon: 'mdi-account-group',
          title: 'Ordenes',
          to: '/admin/order',
        },
        {
          icon: 'mdi-key',
          title: 'Gestiòn de Contraseña',
          to: '/admin/password',
        },
        {
          icon: 'mdi-cog-outline',
          title: 'Configuración',
          to: '/admin/config',
        },

        /*  {
          icon: 'mdi-alert-decagram',
          title: 'Promociones',
          to: '/admin/promotion',
        },
       
        {
          icon: 'mdi-bell',
          title: 'Notificaciones',
          to: '/admin/notification',
        },
        {
          icon: 'mdi-order-bool-ascending-variant',
          title: 'Ordenes de Servicios',
          to: '/admin/order_service',
        },
        {
          icon: 'mdi-calendar-clock',
          title: 'Servicios Solicitados',
          to: '/admin/order',
        },
        {
          icon: 'mdi-calendar-clock',
          title: 'Cupones de descuento',
          to: '/admin/coupon',
        },
        {
          icon: 'mdi-cog',
          title: 'Configuraciones',
          to: '/admin/configuration',
        }, */
      ],

      miniVariant: false,
      title: 'Megashop',
    }
  },
  methods: {
    logout() {
      this.$swal({
        title: `¿Cerrar sesión del usuario: ${this.$auth.user.name}?`,
        text: 'Esta acción finalizará la sesión actual',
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
