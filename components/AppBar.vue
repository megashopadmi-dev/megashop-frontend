<template>
  <v-app-bar app fixed flat color="primary" dark max-width="100%">
    <v-app-bar-nav-icon
      class="hidden-md-and-up"
      aria-label="Abrir menú"
      @click="toggleDrawer"
    />
    <v-container class="mx-auto py-0 px-1 px-md-4" fluid>
      <v-row class="d-flex align-center ma-0">
        <v-row class="d-flex flex-row align-center flex-nowrap ma-0">
          <NuxtLink to="/" class="d-none d-md-block">
            <img class="brand-logo" src="/megashop-logo.png" alt="Megashop" />
          </NuxtLink>

          <v-text-field
            v-model="search"
            class="search-field mx-2 mx-sm-4 mx-md-3 mx-lg-10"
            prepend-inner-icon="mdi-magnify"
            placeholder="Buscar producto"
            aria-label="Buscar producto"
            enterkeyhint="search"
            autocomplete="off"
            maxlength="60"
            solo
            flat
            dense
            rounded
            clearable
            single-line
            hide-details
            background-color="rgba(255, 255, 255, 0.16)"
            @input="onSearchInput"
            @keydown.enter.prevent="submitSearch"
            @click:prepend-inner="submitSearch"
            @click:clear="clearSearch"
          ></v-text-field>

          <v-btn
            v-for="(link, i) in links"
            :key="i"
            v-bind="link"
            class="nav-btn hidden-sm-and-down text-capitalize mx-1"
            text
            nuxt
            :to="link.to"
          >
            {{ link.text }}
          </v-btn>

          <div class="hidden-sm-and-down d-md-flex">
            <v-btn
              v-if="!$auth.loggedIn"
              nuxt
              to="/auth/login"
              class="nav-btn text-capitalize blue-grey"
              >Acceder</v-btn
            >
            <v-btn
              v-if="!$auth.loggedIn"
              class="nav-btn text-capitalize blue-grey mx-2"
              @click="loadProvinces()"
            >
              Registro
            </v-btn>
          </div>

          <!-- User not loggin-->
          <v-btn v-if="!$auth.loggedIn" text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
            <div v-if="cartCount">
              <v-badge
                v-if="cartCount"
                :content="cartCount"
                color="green"
                overlap
              >
                <v-icon color="white"> mdi-cart </v-icon>
              </v-badge>
            </div>
            <div v-else>
              <v-icon color="white"> mdi-cart </v-icon>
            </div>
          </v-btn>

          <div v-else class="d-flex align-center">
            <!-- Role Admin-->
            <div v-if="$auth.user.role === 'administrador'" class="d-flex">
              <v-btn nuxt to="/admin" class="hidden-sm-and-down text-capitalize blue-grey"
                >Administración
              </v-btn>
              <v-btn v-if="$auth.loggedIn" text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
                <div v-if="cartCount">
                  <v-badge
                    v-if="cartCount"
                    :content="cartCount"
                    color="green"
                    overlap
                  >
                    <v-icon color="white"> mdi-cart </v-icon>
                  </v-badge>
                </div>
                <div v-else>
                  <v-icon color="white"> mdi-cart </v-icon>
                </div>
              </v-btn>
            </div>
            <!-- Role Client-->
            <div v-if="$auth.user.role === 'cliente'" class="d-flex">
              <v-btn nuxt to="/client" class="hidden-sm-and-down text-capitalize blue-grey mr-2"
                >Mi perfil</v-btn
              >
              <!--  <v-list-item-avatar>
                <div v-if="$auth.user.imageProfile">
                  <v-img
                    height="48"
                    width="48"
                    :src="userProfile.imageProfile"
                  />
                </div>
                <div v-else>
                  <v-img
                    height="48"
                    width="48"
                    contain
                    src="https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png"
                  />
                </div>
              </v-list-item-avatar> -->
              <v-btn v-if="$auth.loggedIn" text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
                <div v-if="cartCount">
                  <v-badge
                    v-if="cartCount"
                    :content="cartCount"
                    color="green"
                    overlap
                  >
                    <v-icon color="white"> mdi-cart </v-icon>
                  </v-badge>
                </div>
                <div v-else>
                  <v-icon color="white"> mdi-cart </v-icon>
                </div>
              </v-btn>
            </div>

            <!-- Role Aliado-->
            <div v-if="$auth.user.role === 'aliado'" class="d-flex">
              <v-btn nuxt to="/allies" class="hidden-sm-and-down text-capitalize blue-grey mr-2"
                >Mi Perfil</v-btn
              >
            </div>

            <!-- Role Vip-->
            <div v-if="$auth.user.role === 'vip'" class="d-flex">
              <v-btn nuxt to="/vip" class="hidden-sm-and-down text-capitalize blue-grey mr-2"
                >Mi Perfil</v-btn
              >

              <v-btn v-if="$auth.loggedIn" text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
                <div v-if="cartCount">
                  <v-badge
                    v-if="cartCount"
                    :content="cartCount"
                    color="green"
                    overlap
                  >
                    <v-icon color="white"> mdi-cart </v-icon>
                  </v-badge>
                </div>
                <div v-else>
                  <v-icon color="white"> mdi-cart </v-icon>
                </div>
              </v-btn>
            </div>

            <!-- Role Distribuidor-->
            <div v-if="$auth.user.role === 'distribuidor'" class="d-flex">
              <v-btn
                nuxt
                to="/distribuidor"
                class="hidden-sm-and-down text-capitalize blue-grey mr-2"
                >Mi Perfil</v-btn
              >

              <v-btn v-if="$auth.loggedIn" text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
                <div v-if="cartCount">
                  <v-badge
                    v-if="cartCount"
                    :content="cartCount"
                    color="green"
                    overlap
                  >
                    <v-icon color="white"> mdi-cart </v-icon>
                  </v-badge>
                </div>
                <div v-else>
                  <v-icon color="white"> mdi-cart </v-icon>
                </div>
              </v-btn>
            </div>

            <!-- Role Networking-->
            <div v-if="$auth.user.role === 'networking'" class="d-flex">
              <v-btn
                nuxt
                to="/networking"
                class="hidden-sm-and-down text-capitalize blue-grey mr-2"
                >Mi Perfil</v-btn
              >

              <v-btn v-if="$auth.loggedIn" text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
                <div v-if="cartCount">
                  <v-badge
                    v-if="cartCount"
                    :content="cartCount"
                    color="green"
                    overlap
                  >
                    <v-icon color="white"> mdi-cart </v-icon>
                  </v-badge>
                </div>
                <div v-else>
                  <v-icon color="white"> mdi-cart </v-icon>
                </div>
              </v-btn>
            </div>
            <!-- Cerrar sesión: disponible para cualquier rol -->
            <v-btn
              text
              class="hidden-sm-and-down text-capitalize ml-1"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              @click="logout"
            >
              <v-icon>mdi-logout</v-icon>
              <span class="hidden-sm-and-down ml-1">Salir</span>
            </v-btn>
          </div>
        </v-row>
        <div>
          <v-row justify="center">
            <v-dialog v-model="dialog" persistent width="auto" max-width="500">
              <v-card>
                <v-toolbar color="primary" dark dense flat>
                  <v-toolbar-title>
                    <v-img width="148" src="/megashop-logo.png" />
                  </v-toolbar-title>
                </v-toolbar>

                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <v-row>
                        <v-col cols="12">
                          <v-text-field
                            v-model="name"
                            label="Nombre"
                            class="mt-2"
                            rounded
                            outlined
                            required
                            dense
                            :rules="nameRules"
                          ></v-text-field>

                          <v-text-field
                            v-model="lastName"
                            label="Apellido"
                            rounded
                            outlined
                            required
                            dense
                            :rules="lastNameRules"
                          ></v-text-field>

                          <v-text-field
                            v-model="cedula"
                            label="Número de identificación"
                            rounded
                            outlined
                            required
                            dense
                            :rules="cedulaRules"
                          ></v-text-field>

                          <v-text-field
                            v-model="email"
                            label="Correo electrónico"
                            rounded
                            outlined
                            required
                            dense
                            :rules="emailRules"
                          ></v-text-field>

                          <v-text-field
                            v-model="password"
                            label="Contraseña"
                            type="password"
                            rounded
                            outlined
                            required
                            dense
                            :rules="passwordRules"
                          ></v-text-field>

                          <v-text-field
                            v-model="phone"
                            label="Celular"
                            prefix="+593"
                            maxlength="9"
                            counter="9"
                            :rules="phoneRules"
                            rounded
                            outlined
                            required
                            dense
                          ></v-text-field>
                          <v-row>
                            <v-col md="6">
                              <v-autocomplete
                                v-model="province"
                                :items="provinceOptions"
                                outlined
                                rounded
                                label="Provincia"
                                required
                                dense
                                no-data-text="No hay provincias con ese nombre"
                                :menu-props="{ offsetY: true, maxHeight: 320 }"
                                :rules="[(v) => !!v || 'Seleccione una provincia']"
                              ></v-autocomplete>
                            </v-col>

                            <v-col md="6">
                              <v-text-field
                                v-model="city"
                                outlined
                                rounded
                                label="Ciudad"
                                required
                                dense
                                :rules="[(v) => !!v || 'Ingrese una ciudad']"
                              ></v-text-field>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>
                    </v-form>
                  </v-container>
                </v-card-text>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="blue darken-1"
                    class="text-capitalize"
                    text
                    @click="clean()"
                  >
                    Cancelar
                  </v-btn>
                  <v-btn
                    color="blue darken-1"
                    depressed
                    class="text-capitalize white--text"
                    :loading="loading"
                    @click="newUser()"
                  >
                    Registrarme
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-row>
        </div>
      </v-row>
    </v-container>
  </v-app-bar>
</template>
<script>
import { mapMutations, mapGetters } from 'vuex'
import { PROVINCES } from '../utils/provinces'
export default {
  data() {
    return {
      // El carrito se restaura de localStorage solo en el navegador: se muestra
      // después de montar para que el HTML del servidor coincida al hidratar.
      hydrated: false,
      provinceOptions: PROVINCES,
      search: '',
      searchTimer: null,
      order: 0,
      dialog: false,
      loading: false,
      valid: true,
      user: [],
      name: '',
      phone: '',
      email: '',
      province: '',
      provinces: [],
      citys: [],
      lastName: '',
      cedula: '',
      city: '',
      password: '',
      nameRules: [
        (v) => !!v || 'El nombre es requerido',
        (v) =>
          (v && v.length <= 25) ||
          'El nombre no debe contener mas de 25 caracteres',
      ],
      lastNameRules: [
        (v) => !!v || 'El apellido es requerido',
        (v) =>
          (v && v.length <= 25) ||
          'El apellido no debe contener mas de 25 caracteres',
      ],
      emailRules: [
        (v) => !!v || 'Correo es requerido',
        (v) => /.+@.+\..+/.test(v) || 'Correo no válido',
      ],
      phoneRules: [
        (v) => !!v || 'El número de celular es requerido',
        (v) =>
          (v && v.length <= 9) ||
          'El tamaño máximo es de 9 caracteres sin el cero',
      ],
      cedulaRules: [
        (v) => !!v || 'El número de identificación es requerido',
        (v) =>
          (v && v.length <= 10) ||
          'El tamaño máximo del número de identificacion es de 10 caracteres',
      ],
      passwordRules: [
        (v) => !!v || 'Su contraseña es requerida',
        (v) =>
          (v && v.length <= 25) ||
          'El tamaño máximo de su contraseña  es de 25 caracteres',
        (v) =>
          (v && v.length >= 6) ||
          'El tamaño minimo  de su contraseña  es de 6 caracteres',
      ],
      links: [
        {
          text: 'Inicio',
          to: '/',
        },
        {
          text: 'Promociones',
          to: '/promotions',
        },
        {
          text: 'Aliados',
          to: '/affiliates',
        },
        {
          text: 'Burned',
          to: '/burned',
        },
      ],
    }
  },

  computed: {
    ...mapGetters({ productsCart: 'getProductCart' }),
    cartCount() {
      return this.hydrated ? (this.productsCart || []).length : 0
    },
    routeQuery() {
      if (this.$route.path !== '/') return ''
      return String((this.$route.query && this.$route.query.q) || '')
    },
    userProfile() {
      this.$store.dispatch('userProfile')
      const usuario = this.$store.getters.getImageProfile
      return usuario
    },
  },

  watch: {
    // Mantiene la barra igual a la búsqueda de la URL (atrás/adelante, enlaces)
    routeQuery: {
      immediate: true,
      handler(q) {
        if (q.trim() !== String(this.search || '').trim()) this.search = q
      },
    },
  },

  mounted() {
    this.hydrated = true
    // El menú lateral (móvil) abre el formulario de registro de la cabecera
    this.$root.$on('app:open-register', this.loadProvinces)
  },

  beforeDestroy() {
    clearTimeout(this.searchTimer)
    this.$root.$off('app:open-register', this.loadProvinces)
  },

  methods: {
    logout() {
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
          // Si falla, se limpia la sesión local igualmente
          this.$auth.reset()
        }
        this.$store.dispatch('deleteCart')
        if (this.$route.path !== '/') this.$router.push('/')
      })
    },
    loadProvinces() {
      this.dialog = true

      this.provinces = []
    },

    loadCity() {
      this.citys = []
    },
    // La búsqueda vive en la URL (/?q=...): la página de inicio la lee y
    // muestra los resultados, así funciona desde cualquier página.
    onSearchInput() {
      clearTimeout(this.searchTimer)
      // En el inicio se busca mientras se escribe; en otras páginas, con Enter
      if (this.$route.path !== '/') return
      this.searchTimer = setTimeout(() => this.applySearch(false), 350)
    },
    submitSearch() {
      clearTimeout(this.searchTimer)
      this.applySearch(true)
      // Cierra el teclado en el celular
      if (document.activeElement) document.activeElement.blur()
    },
    clearSearch() {
      clearTimeout(this.searchTimer)
      this.search = ''
      if (this.$route.path === '/') this.applySearch(false)
    },
    applySearch(fromEnter) {
      const q = String(this.search || '').trim().replace(/\s+/g, ' ')
      const query = q ? { q } : {}
      if (this.$route.path !== '/') {
        if (fromEnter && q) this.$router.push({ path: '/', query })
        return
      }
      if (q === this.routeQuery) {
        if (fromEnter) this.$root.$emit('home:scroll-to-results')
        return
      }
      this.$router.replace({ path: '/', query }).catch(() => {})
    },

    async newUser() {
      this.dialog = true
      if (this.$refs.form.validate()) {
        try {
          this.loading = true
          const variables = {
            name: this.name,
            lastName: this.lastName,
            email: this.email,
            phone: '+593' + this.phone,
            password: this.password,
            province: this.province,
            city: this.city,
            cedula: this.cedula,
          }

          await this.$axios.$post(`/auth/register/`, variables)
          this.$refs.form.reset()
          this.clean()
          this.$swal({
            icon: 'success',
            title: 'Se ha registrado Correctamente',
            text: 'Nuevo usuario registrado correctamente',
          })
          this.loading = false
        } catch (error) {
          this.loading = false
          this.$swal({
            icon: 'warning',
            title: 'Error al crear usuario ',
            text: `${error.response.data.message}`,
          })
        }
      }
    },
    clean() {
      this.dialog = false
      this.$refs.form.reset()
    },
    ...mapMutations({
      toggleDrawer: 'TOGGLE_DRAWER',
    }),
  },
}
</script>
<style scoped>
.brand-logo {
  display: block;
  width: 190px;
  flex-shrink: 0;
}
@media (max-width: 1264px) {
  .brand-logo {
    width: 150px;
  }
  /* Botones más compactos para que quepa todo entre 960px y 1264px */
  .nav-btn.v-btn {
    padding: 0 10px !important;
    min-width: 0 !important;
    letter-spacing: 0.02em;
  }
}

/* Buscador: nunca más estrecho que 180px */
.search-field {
  flex: 1 1 auto;
  min-width: 180px;
  max-width: 420px;
}
@media (max-width: 1264px) {
  .search-field {
    min-width: 140px;
  }
}
/* Celular: carrito compacto para que siempre quepa completo */
@media (max-width: 959px) {
  .cart-btn.v-btn {
    min-width: 44px !important;
    padding: 0 10px !important;
  }
}

.search-field >>> input,
.search-field >>> input::placeholder,
.search-field >>> .v-icon {
  color: #fff !important;
}
.search-field >>> input::placeholder {
  opacity: 0.8;
}
</style>
