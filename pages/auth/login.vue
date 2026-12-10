<template>
  <v-container fluid fill-height>
    <v-layout align-center justify-center>
      <v-flex xs12 sm8 md4>
        <v-card class="elevation-12">
          <v-toolbar dark color="primary">
            <v-toolbar-title>Bienvenido a Megashop</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-form ref="form" v-model="valid" lazy-validation>
              <v-text-field
                v-model="formLogin.email"
                prepend-inner-icon="mdi-account"
                :rules="emailRules"
                label="Correo"
                placeholder="tucorreo@ejemplo.com"
                persistent-placeholder
                type="email"
                name="email"
                autocomplete="username"
                required
                rounded
                outlined
                dense
              ></v-text-field>
              <v-text-field
                id="password"
                v-model="formLogin.password"
                prepend-inner-icon="mdi-lock"
                name="password"
                label="Contraseña"
                placeholder="Tu contraseña"
                persistent-placeholder
                autocomplete="current-password"
                :rules="passRules"
                required
                rounded
                outlined
                dense
                :append-icon="value1 ? 'mdi-eye' : 'mdi-eye-off'"
                :type="value1 ? 'password' : 'text'"
                @keyup.enter="login"
                @click:append="() => (value1 = !value1)"
              ></v-text-field>
            </v-form>
          </v-card-text>
          <v-card-actions>
            <a class="ml-8 py-6" @click="navigateToPage()"
              >Recuperar Contraseña</a
            >

            <v-spacer></v-spacer>
            <v-btn
              :disabled="!valid"
              :loading="loading"
              rounded
              outlined
              color="primary"
              class="mr-4 text-capitalize"
              @click="login"
              >Ingresar</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-flex>
    </v-layout>
  </v-container>
</template>

<script>
export default {
  layout: 'termAndPolitics',
  data() {
    return {
      valid: true,

      passRules: [
        (v) => !!v || 'Se requiere Contraseña',
        (v) => (v && v.length >= 6) || 'Contraseña mayor a 6 caracteres',
      ],
      emailRules: [
        (v) => !!v || 'El correo es requerido',
        (v) => /.+@.+\..+/.test(v) || 'El correo no es válido',
      ],

      value1: String,

      formLogin: {
        email: '',
        password: '',
      },
      /*  formLogin: {
        email: 'admin@gmail.com',
        password: '111111',
      }, */
      loading: false,
    }
  },
  methods: {
    validate() {
      this.$refs.form.validate()
    },
    reset() {
      this.$refs.form.reset()
    },
    resetValidation() {
      this.$refs.form.resetValidation()
    },

    async login() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          const response = await this.$auth.loginWith('local', {
            data: this.formLogin,
          })
          this.loading = false
          this.$store.dispatch('imageProfile', this.$auth.user)
          this.$swal({
            icon: 'success',
            position: 'top-end',
            title: 'Acceso correcto',
            text: 'Bienvenido',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 1500,
          })

          if (this.$store.getters.getProductCart.length > 0) {
            this.$router.push('/cart/')
          } else {
            this.$router.push('/')
          }
          return response
        }
      } catch (error) {
        this.loading = false
        if (error.response) {
          this.$swal({
            icon: 'error',
            position: 'top-end',
            title: 'Acceso incorrecto',
            text: `Error al ingresar, ${error.response.data.message}`,
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        } else {
          this.$swal({
            icon: 'error',
            position: 'top-end',
            title: 'Acceso incorrecto',
            text: `error al ingresar verifique las credenciales e intentelo nuevamente`,
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },
    navigateToPage() {
      const email = (this.formLogin.email || '').trim()
      this.$router.push({
        path: '/auth/restore_password',
        query: email ? { email } : {},
      })
    },
  },
}
</script>

<style scoped>
/* La etiqueta queda siempre arriba: así no se monta sobre el texto que
   autocompleta el navegador (Vuetify no detecta el autocompletado). */
::v-deep input:-webkit-autofill {
  -webkit-text-fill-color: #1c2340;
  transition: background-color 9999s ease-out 0s;
}
</style>
