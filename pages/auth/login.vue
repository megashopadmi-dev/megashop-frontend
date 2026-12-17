<template>
  <v-container fluid fill-height class="login-page">
    <v-layout align-center justify-center>
      <v-flex xs12 sm8 md4>
        <v-card class="elevation-12 login-card">
          <v-toolbar dark flat color="primary" class="login-card__head">
            <v-toolbar-title>Bienvenido a Megashop</v-toolbar-title>
          </v-toolbar>
          <v-card-text class="login-card__body">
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
          <v-card-actions class="login-card__actions">
            <a class="login-card__forgot" @click="navigateToPage()"
              >Recuperar contraseña</a
            >
            <v-btn
              :disabled="!valid"
              :loading="loading"
              rounded
              depressed
              color="primary"
              class="login-card__submit text-none font-weight-bold"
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

.login-card {
  border-radius: 18px !important;
  overflow: hidden;
}
.login-card__body {
  padding: 24px 20px 4px !important;
}
.login-card__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 20px 24px !important;
}
.login-card__forgot {
  font-size: 14px;
  font-weight: 600;
}
.login-card__submit {
  min-width: 140px !important;
}

@media (max-width: 600px) {
  .login-page {
    align-items: flex-start;
    padding: 16px 12px 32px;
  }
  .login-card__head ::v-deep .v-toolbar__title {
    font-size: 1.15rem;
  }
  .login-card__body {
    padding: 20px 16px 0 !important;
  }
  /* En el celular: botón a todo el ancho y el enlace debajo, centrado */
  .login-card__actions {
    flex-direction: column-reverse;
    align-items: stretch;
    padding: 0 16px 20px !important;
  }
  .login-card__submit {
    width: 100%;
    margin: 0 !important;
    height: 44px !important;
  }
  .login-card__forgot {
    text-align: center;
    padding: 4px 0;
  }
}
</style>
