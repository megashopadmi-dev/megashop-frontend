<template>
  <v-navigation-drawer
    v-model="drawer"
    app
    temporary
    width="300"
    class="ms-drawer"
  >
    <div class="ms-drawer__inner">
      <!-- Cabecera con marca y cierre -->
      <div class="ms-drawer__head">
        <NuxtLink to="/" class="ms-drawer__brand" @click.native="close">
          <img src="/megashop-logo.png" alt="Megashop" />
        </NuxtLink>
        <v-btn
          icon
          dark
          aria-label="Cerrar menú"
          class="ms-drawer__close"
          @click="close"
        >
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <!-- Cuenta -->
      <div class="ms-drawer__account">
        <template v-if="$auth.loggedIn && $auth.user">
          <div class="ms-drawer__avatar">{{ initials }}</div>
          <div class="ms-drawer__who">
            <div class="ms-drawer__hello">Hola, {{ firstName }}</div>
            <div class="ms-drawer__role">{{ roleLabel }}</div>
          </div>
        </template>
        <template v-else>
          <div class="ms-drawer__avatar ms-drawer__avatar--guest">
            <v-icon color="primary">mdi-account-outline</v-icon>
          </div>
          <div class="ms-drawer__who">
            <div class="ms-drawer__hello">¡Bienvenido!</div>
            <div class="ms-drawer__role">Ingresa para comprar más rápido</div>
          </div>
        </template>
      </div>

      <div v-if="!$auth.loggedIn" class="ms-drawer__auth">
        <v-btn
          depressed
          rounded
          color="primary"
          class="text-none font-weight-bold"
          nuxt
          to="/auth/login"
          @click="close"
        >
          Acceder
        </v-btn>
        <v-btn
          outlined
          rounded
          color="primary"
          class="text-none font-weight-bold"
          @click="openRegister"
        >
          Registrarme
        </v-btn>
      </div>

      <!-- Navegación -->
      <div class="ms-drawer__label">Explorar</div>
      <v-list nav class="ms-drawer__list py-0">
        <v-list-item
          v-for="item in links"
          :key="item.to"
          nuxt
          :to="item.to"
          :exact="item.to === '/'"
          active-class="ms-drawer__item--active"
          class="ms-drawer__item"
          @click="close"
        >
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-title>{{ item.text }}</v-list-item-title>
        </v-list-item>

        <v-list-item
          nuxt
          to="/cart"
          active-class="ms-drawer__item--active"
          class="ms-drawer__item"
          @click="close"
        >
          <v-list-item-icon>
            <v-icon>mdi-cart-outline</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Mi carrito</v-list-item-title>
          <v-list-item-action v-if="cartCount" class="my-0">
            <span class="ms-drawer__count">{{ cartCount }}</span>
          </v-list-item-action>
        </v-list-item>
      </v-list>

      <template v-if="$auth.loggedIn && $auth.user">
        <div class="ms-drawer__label">Mi cuenta</div>
        <v-list nav class="ms-drawer__list py-0">
          <v-list-item
            v-if="profileRoute"
            nuxt
            :to="profileRoute.to"
            active-class="ms-drawer__item--active"
            class="ms-drawer__item"
            @click="close"
          >
            <v-list-item-icon>
              <v-icon>{{ profileRoute.icon }}</v-icon>
            </v-list-item-icon>
            <v-list-item-title>{{ profileRoute.text }}</v-list-item-title>
          </v-list-item>
          <v-list-item class="ms-drawer__item" @click="logout">
            <v-list-item-icon>
              <v-icon>mdi-logout</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Cerrar sesión</v-list-item-title>
          </v-list-item>
        </v-list>
      </template>

      <v-spacer />

      <div class="ms-drawer__foot">
        <NuxtLink to="/termAndConditions" @click.native="close"
          >Términos y condiciones</NuxtLink
        >
        <span>© {{ year }} Megashop</span>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<script>
import { mapMutations, mapGetters } from 'vuex'

const PROFILE_ROUTES = {
  administrador: { to: '/admin', text: 'Administración', icon: 'mdi-shield-account-outline' },
  cliente: { to: '/client', text: 'Mi perfil', icon: 'mdi-account-circle-outline' },
  aliado: { to: '/allies', text: 'Mi perfil', icon: 'mdi-account-circle-outline' },
  vip: { to: '/vip', text: 'Mi perfil', icon: 'mdi-account-circle-outline' },
  distribuidor: { to: '/distribuidor', text: 'Mi perfil', icon: 'mdi-account-circle-outline' },
  networking: { to: '/networking', text: 'Mi perfil', icon: 'mdi-account-circle-outline' },
}

const ROLE_LABELS = {
  administrador: 'Administrador',
  cliente: 'Cliente',
  aliado: 'Aliado',
  vip: 'Cliente VIP',
  distribuidor: 'Distribuidor',
  networking: 'Networking',
}

export default {
  data: () => ({
    hydrated: false,
    year: new Date().getFullYear(),
    links: [
      { text: 'Inicio', to: '/', icon: 'mdi-home-outline' },
      { text: 'Promociones', to: '/promotions', icon: 'mdi-tag-outline' },
      { text: 'Aliados', to: '/affiliates', icon: 'mdi-store-outline' },
      { text: 'Burned', to: '/burned', icon: 'mdi-fire' },
    ],
  }),
  mounted() {
    // El carrito viene de localStorage: mostrarlo tras montar evita fallos de hidratación
    this.hydrated = true
  },
  computed: {
    ...mapGetters({ productsCart: 'getProductCart' }),
    drawer: {
      get() {
        return this.$store.state.drawer
      },
      set(val) {
        this.setDrawer(val)
      },
    },
    cartCount() {
      if (!this.hydrated) return 0
      return (this.productsCart && this.productsCart.length) || 0
    },
    user() {
      return (this.$auth && this.$auth.user) || {}
    },
    firstName() {
      return String(this.user.name || '').trim().split(' ')[0] || 'usuario'
    },
    initials() {
      const a = String(this.user.name || '').trim().charAt(0)
      const b = String(this.user.lastName || '').trim().charAt(0)
      return (a + b).toUpperCase() || 'M'
    },
    roleLabel() {
      return ROLE_LABELS[this.user.role] || 'Mi cuenta'
    },
    profileRoute() {
      return PROFILE_ROUTES[this.user.role] || null
    },
  },
  watch: {
    // Cierra el menú al navegar (también con atrás/adelante)
    '$route.fullPath'() {
      if (this.drawer) this.close()
    },
  },
  methods: {
    ...mapMutations({ setDrawer: 'SET_DRAWER' }),
    close() {
      this.setDrawer(false)
    },
    openRegister() {
      this.close()
      this.$root.$emit('app:open-register')
    },
    logout() {
      this.close()
      this.$swal({
        title: '¿Cerrar sesión?',
        text: 'Podrás volver a ingresar cuando quieras.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#2b4ba3',
        cancelButtonColor: '#6b7490',
        confirmButtonText: 'Cerrar sesión',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (!result.isConfirmed) return
        try {
          await this.$auth.logout()
        } catch (error) {
          this.$auth.reset()
        }
        this.$store.dispatch('deleteCart')
        if (this.$route.path !== '/') this.$router.push('/')
      })
    },
  },
}
</script>

<style scoped>
.ms-drawer {
  border-radius: 0 20px 20px 0;
}
.ms-drawer__inner {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding-bottom: env(safe-area-inset-bottom);
}
.ms-drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(14px + env(safe-area-inset-top)) 12px 14px 20px;
  background: linear-gradient(135deg, #1f3a8a 0%, #2b4ba3 60%, #3d63c9 100%);
}
.ms-drawer__brand img {
  display: block;
  width: 150px;
}
.ms-drawer__close {
  background: rgba(255, 255, 255, 0.14);
}

.ms-drawer__account {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px 12px;
}
.ms-drawer__avatar {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #2b4ba3;
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.ms-drawer__avatar--guest {
  background: #eef2fc;
}
.ms-drawer__hello {
  font-weight: 700;
  font-size: 16px;
  color: #1c2340;
}
.ms-drawer__role {
  font-size: 13px;
  color: #6b7490;
}

.ms-drawer__auth {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 4px 20px 8px;
}

.ms-drawer__label {
  padding: 18px 24px 6px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8a91a8;
}
.ms-drawer__list {
  padding: 0 12px !important;
}
.ms-drawer__item {
  min-height: 48px;
  border-radius: 12px !important;
  color: #1c2340 !important;
}
.ms-drawer__item >>> .v-list-item__title {
  font-size: 15px;
  font-weight: 600;
}
.ms-drawer__item >>> .v-list-item__icon {
  margin-right: 16px !important;
  align-self: center;
}
.ms-drawer__item >>> .v-icon {
  color: #4a5270;
}
.ms-drawer__item--active {
  background: #eef2fc;
  color: #2b4ba3 !important;
}
.ms-drawer__item--active::before {
  opacity: 0 !important;
}
.ms-drawer__item--active >>> .v-icon {
  color: #2b4ba3;
}
.ms-drawer__count {
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: 12px;
  background: #22a35a;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ms-drawer__foot {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 24px;
  padding: 16px 24px 20px;
  border-top: 1px solid #eef0f5;
  font-size: 12px;
  color: #8a91a8;
}
.ms-drawer__foot a {
  color: #4a5270;
  text-decoration: none;
}
</style>
