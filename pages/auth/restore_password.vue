<template>
  <v-container fluid fill-height>
    <v-layout align-center justify-center>
      <v-flex xs12 sm8 md6>
        <v-card class="elevation-12">
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-row width="80%">
              <v-col cols="12" sm="6">
                <img
                  src="https://www.actualidadecommerce.com/wp-content/uploads/2016/02/Ecommerce-o-comercio-electr%C3%B3nico.jpg"
                  width="100%"
                  height="440px"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-card-title class="d-flex justify-center">
                  ¿Olvidaste tu contraseña?&nbsp;
                </v-card-title>

                <v-card-subtitle class="text-center">
                  <p>Lo entendemos, pasan cosas.</p>
                  ¡Simplemente ingrese su dirección de correo electrónico a
                  continuación y le enviaremos un enlace para restablecer su
                  contraseña!
                </v-card-subtitle>
                <v-card-text>
                  <v-text-field
                    v-model="formLogin.email"
                    prepend-inner-icon="mdi-account"
                    :rules="emailRules"
                    required
                    label="Correo Electronico"
                    rounded
                    dense
                    outlined
                  ></v-text-field>
                </v-card-text>
                <div class="d-flex justify-center">
                  <v-btn
                    rounded
                    outlined
                    color="primary"
                    dark
                    :loading="loading"
                    @click="sendEmail()"
                  >
                    Enviar Correo
                  </v-btn>
                </div>
                <v-divider class="my-8"></v-divider>

                <div class="text-center">
                  <a href="">¡Crea una cuenta!</a>
                </div>

                <div class="text-center">
                  <a href=""> ¿Ya tienes una cuenta? ¡Acceso!</a>
                </div>
              </v-col>
            </v-row>
          </v-form>
        </v-card>
      </v-flex>
    </v-layout>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      valid: true,

      emailRules: [
        (v) => !!v || 'El correo es requerido',
        (v) => /.+@.+\..+/.test(v) || 'El correo no es válido',
      ],
      formLogin: {
        email: '',
      },
      loading: false,
    }
  },
  methods: {
    async sendEmail() {
      if (this.$refs.form.validate()) {
        this.loading = true
        try {
          await this.$axios({
            method: 'post',
            url: `/auth/restartPassword/`,
            data: {
              emailUser: this.formLogin.email,
            },
          })
          this.$swal({
            icon: 'success',
            title:
              'Por favor revisar su correo, para el cambio de su contraseña  ',
          })
          this.$refs.form.reset()
          this.loading = false
        } catch (error) {
          this.loading = false
          this.$swal({
            icon: 'warning',
            title: 'Error al enviar correo electronico ',
            text: `${error.response.data.status}`,
          })
        }
      }
    },
  },
}
</script>

<style></style>
