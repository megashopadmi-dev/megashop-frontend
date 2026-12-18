<template>
  <v-app-bar app fixed flat color="primary" dark max-width="100%">
    <v-app-bar-nav-icon
      class="hidden-md-and-up"
      aria-label="Abrir menú"
      @click="toggleDrawer"
    />
    <v-container class="mx-auto py-0 px-1 px-md-4">
      <v-row class="d-flex align-center ma-0">
        <v-row class="d-flex align-center flex-nowrap ma-0">
          <NuxtLink to="/" class="brand-link">
            <img class="brand-logo" src="/megashop-logo.png" alt="Megashop" />
          </NuxtLink>

          <v-spacer></v-spacer>

          <v-btn
            v-for="(link, i) in links"
            :key="i"
            class="hidden-sm-and-down text-capitalize mx-1"
            text
            nuxt
            :to="link.to"
          >
            {{ link.text }}
          </v-btn>

          <!-- Acceso y registro: en el celular están en el menú lateral -->
          <div v-if="!$auth.loggedIn" class="d-none d-md-flex">
            <v-btn nuxt to="/auth/login" class="text-capitalize blue-grey ml-2"
              >Acceder</v-btn
            >
            <v-btn
              class="text-capitalize blue-grey ml-2"
              @click="loadProvinces()"
            >
              Registro
            </v-btn>
          </div>
          <div v-else-if="profileRoute" class="d-none d-md-flex">
            <v-btn
              nuxt
              :to="profileRoute.to"
              class="text-capitalize blue-grey ml-2"
              >{{ profileRoute.text }}</v-btn
            >
          </div>

          <v-btn text nuxt to="/cart" class="cart-btn" aria-label="Carrito">
            <v-badge
              v-if="cartCount"
              :content="cartCount"
              color="green"
              overlap
            >
              <v-icon color="white">mdi-cart</v-icon>
            </v-badge>
            <v-icon v-else color="white">mdi-cart</v-icon>
          </v-btn>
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
                        </v-col>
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
      order: 0,
      dialog: false,
      loading: false,
      valid: true,
      user: [],
      name: '',
      phone: '',
      email: '',
      lastName: '',
      cedula: '',
      city: '',
      province: '',
      provinces: [],
      citys: [],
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
    profileRoute() {
      const role = this.$auth.user && this.$auth.user.role
      const routes = {
        administrador: '/admin',
        cliente: '/client',
        aliado: '/allies',
        vip: '/vip',
        distribuidor: '/distribuidor',
        networking: '/networking',
      }
      if (!routes[role]) return null
      return {
        to: routes[role],
        text: role === 'administrador' ? 'Administración' : 'Mi perfil',
      }
    },
    userProfile() {
      this.$store.dispatch('userProfile')
      const usuario = this.$store.getters.getImageProfile
      return usuario
    },
  },

  mounted() {
    this.hydrated = true
    // El menú lateral (móvil) abre el formulario de registro de la cabecera
    this.$root.$on('app:open-register', this.loadProvinces)
  },

  beforeDestroy() {
    this.$root.$off('app:open-register', this.loadProvinces)
  },

  methods: {
     loadProvinces() {
      this.dialog = true
     
      this.provinces = []
    },

     loadCity() {
      this.citys = []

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
.brand-link {
  display: block;
  line-height: 0;
}
.brand-logo {
  display: block;
  width: 148px;
}
@media (max-width: 600px) {
  .brand-logo {
    width: 130px;
  }
  .cart-btn.v-btn {
    min-width: 48px !important;
    padding: 0 12px !important;
  }
}
</style>
