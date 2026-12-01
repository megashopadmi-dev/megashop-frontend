<template>
  <v-container>
    <v-card class="mx-auto" max-width="50%" outlined>
      <v-toolbar color="primary" dark dense>
        <v-toolbar-title> Cambio de Contraseña </v-toolbar-title>
      </v-toolbar>

      <v-card-text>
        <v-container>
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-row>
              <v-col cols="12" sm="12" md="12">
                <v-text-field
                  v-model="key"
                  label="Antigua Contraseña"
                  :append-icon="value ? 'mdi-eye' : 'mdi-eye-off'"
                  :type="value ? 'password' : 'text'"
                  rounded
                  outlined
                  required
                  dense
                  :rules="passwordRules"
                  @click:append="() => (value = !value)"
                ></v-text-field>

                <v-text-field
                  v-model="newkey"
                  label="Nueva contraseña"
                  rounded
                  outlined
                  required
                  dense
                  :rules="passwordRules"
                  :append-icon="value1 ? 'mdi-eye' : 'mdi-eye-off'"
                  :type="value1 ? 'password' : 'text'"
                  @click:append="() => (value1 = !value1)"
                ></v-text-field>

                <v-text-field
                  v-model="newkey1"
                  label="Repetir nueva Contraseña"
                  :append-icon="value2 ? 'mdi-eye' : 'mdi-eye-off'"
                  :type="value2 ? 'password' : 'text'"
                  rounded
                  outlined
                  required
                  dense
                  :rules="passwordRules"
                  @click:append="() => (value2 = !value2)"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-form>
        </v-container>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>

        <v-btn
          color="blue darken-1"
          depressed
          class="text-capitalize white--text"
          :loading="loading"
          @click="changePassword()"
        >
          Cambiar Contraseña
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'client',
  middleware: ['auth', 'client'],

  data() {
    return {
      value: String,
      value1: String,
      value2: String,
      loading: false,
      valid: true,
      key: '',
      newkey: '',
      newkey1: '',
      passwordRules: [
        (v) => !!v || 'Su contraseña es requerida',
        (v) =>
          (v && v.length <= 25) ||
          'El tamaño máximo de su contraseña  es de 25 caracteres',
        (v) =>
          (v && v.length >= 6) ||
          'El tamaño minimo  de su contraseña  es de 6 caracteres',
      ],
    }
  },
  methods: {
    async changePassword() {
      if (this.$refs.form.validate()) {
        if (this.newkey === this.newkey1) {
          try {
            this.$axios({
              method: 'POST',
              url: '/auth/updatePassword/',
              data: {
                email: this.$auth.user.email,
                oldPassword: this.key,
                newPassword: this.newkey,
              },
            })
            this.$refs.form.reset()
            this.$swal(
              'Actualizada!',
              `Su contraseña ha sido correctamente cambiada`,
              'success'
            )
            await this.$auth.logout()
          } catch (error) {
            this.$refs.form.reset()
            this.$swal({
              icon: 'error',
              position: 'center',
              title: 'Error al actualizar la información',
              text: 'Por favor intentelo nuevamente',
              showConfirmButton: false,
              showCloseButton: false,
              timer: 3000,
            })
          }
        } else {
          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'La nueva contraseñas no coinciden',
            text: 'Por favor intentelo nuevamente',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 4000,
          })
        }
      }
    },
  },
}
</script>
