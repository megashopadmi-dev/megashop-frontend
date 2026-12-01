<template>
  <v-container>
    <v-card class="mx-auto mt-10 py-4" max-width="80%">
      <v-col class="relative d-flex justify-center" tile>
        <v-avatar
          size="150"
          class="justify-center"
          style="position: absolute; top: -50px"
        >
          <v-img height="200px" :src="networking.imageProfile"></v-img>
        </v-avatar>
      </v-col>
      <v-list-item three-line class="mt-16">
        <v-list-item-content>
          <v-col cols="8" class="mx-auto">
            <v-row>
              <v-list-item-title>
                <h1 class="text-center">
                  {{ networking.name }} {{ networking.lastName }}
                </h1>
              </v-list-item-title>
            </v-row>

            <v-row class="flex justify-center">
              <v-chip color="pink" label text-color="white">
                <v-icon left> mdi-label </v-icon>
                {{ networking.role }}
              </v-chip>
            </v-row>

            <v-row>
              <p class="font-weight-black mt-4">Número de Identificación:</p>
              <p class="mt-4">{{ networking.cedula }}</p>
            </v-row>
            <v-row>
              <p class="font-weight-black">Correo Electrónico:</p>
              <p>{{ networking.email }}</p>
            </v-row>

            <v-row>
              <p class="font-weight-black">Número de teléfono:</p>
              <p>{{ networking.phone }}</p>
            </v-row>
          </v-col>
        </v-list-item-content>
      </v-list-item>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="blue"
          depressed
          class="white--text text-capitalize"
          @click="addnetworking(networking)"
        >
          Editar
        </v-btn>
        <v-btn
          color="red"
          depress
          class="white--text text-capitalize"
          @click="deletenetworking()"
        >
          Eliminar
        </v-btn>
      </v-card-actions>
    </v-card>
    <div>
      <v-row justify="center">
        <v-dialog v-model="dialog" persistent width="500">
          <v-card>
            <v-toolbar color="primary" dark dense>
              <v-toolbar-title>
                <img class="mt-2" width="148" src="/megashop-logo.png" />
              </v-toolbar-title>
            </v-toolbar>

            <v-card-text>
              <v-container>
                <v-form ref="form" v-model="valid" lazy-validation>
                  <v-row>
                    <v-col cols="12" sm="12" md="12">
                      <v-text-field
                        v-model="name"
                        label="Nombres"
                        rounded
                        outlined
                        required
                        dense
                        :rules="nameRules"
                      ></v-text-field>

                      <v-text-field
                        v-model="lastName"
                        label="Apellidos"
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
                    </v-col>
                    <v-col cols="12" sm="12" md="12">
                      <v-img
                        lazy-src="https://picsum.photos/id/11/10/6"
                        max-height="100"
                        max-width="150"
                        :src="networking.imageProfile"
                      ></v-img>
                      <v-file-input
                        color="deep-purple accent-4"
                        dense
                        outlined
                        accept="image/*"
                        label="Imagen del usuario"
                        @change="selectFile"
                      >
                        <template #selection="{ index, text }">
                          <v-chip
                            v-if="index < 2"
                            color="deep-purple accent-4"
                            dark
                            label
                            small
                          >
                            {{ text }}
                          </v-chip>

                          <span
                            v-else-if="index === 2"
                            class="text-overline grey--text text--darken-3 mx-2"
                          >
                            {{ files.length - 2 }} File(s)
                          </span>
                        </template>
                      </v-file-input>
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
                @click="dialog = false"
              >
                Cancelar
              </v-btn>
              <v-btn
                color="blue darken-1"
                depressed
                class="text-capitalize white--text"
                :loading="loading"
                @click="updatenetworking()"
              >
                Guardar Cambios
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-row>
    </div>
  </v-container>
</template>

<script>
export default {
  layout: 'networking',
  middleware: ['auth', 'networking'],

  async asyncData({ $axios, $auth }) {
    try {
      const networking = await $axios.$get(`/user/getOneUser/${$auth.user.id}`)

      return {
        networking: networking.data,
      }
    } catch (error) {
      return {
        networking: {},
      }
    }
  },
  data() {
    return {
      dialog: false,
      loading: false,
      valid: true,
      name: '',
      idnetworking: '',
      phone: '',

      email: '',
      lastName: '',
      cedula: '',
      city: '',
      imageSelected: '',
      image: '',
      password: '',
      nameRules: [
        (v) => !!v || 'El Nombre es requerido',
        (v) =>
          (v && v.length <= 25) ||
          'El nombre no debe contener mas de 25 caracteres',
      ],
      lastNameRules: [
        (v) => !!v || 'El Nombre es requerido',
        (v) =>
          (v && v.length <= 25) ||
          'El nombre no debe contener mas de 25 caracteres',
      ],
      emailRules: [
        (v) => !!v || 'E-mail es requerido',
        (v) => /.+@.+\..+/.test(v) || 'E-mail no valido',
      ],
      phoneRules: [
        (v) => !!v || 'El numero de telefono movil es requerido',
        (v) =>
          (v && v.length <= 9) ||
          'El tamaño máximo es de 9 caracteres sin el cero',
      ],
      cedulaRules: [
        (v) => !!v || 'El numero de idenificación es requerido',
        (v) =>
          (v && v.length <= 10) ||
          'El tamaño máximo del numero de identificacion es de 10 caracteres',
      ],
      passwordRules: [
        (v) => !!v || 'Su contraseña es requerida',
        (v) =>
          (v && v.length <= 10) ||
          'El tamaño máximo de su contraseña  es de 25 caracteres',
        (v) =>
          (v && v.length >= 6) ||
          'El tamaño minimo  de su contraseña  es de 6 caracteres',
      ],
    }
  },
  methods: {
    deletenetworking() {
      this.$swal({
        title: `¿Estás seguro de eliminar tu cuenta?`,
        text: 'Una vez eliminada tu cuenta, no podrás acceder a la plataforma',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Eliminar Cuenta',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/user/delete/${this.networking._id}`)
            await this.$auth.logout()

            this.$swal('Eliminada!', `Cuenta  eliminada`, 'success')
          } catch (error) {
            this.$swal('error!', `${error.response.data.error}`, 'error')
          }
        }
      })
    },

    addnetworking(networking) {
      this.dialog = true
      this.idnetworking = networking._id
      this.name = networking.name
      this.lastName = networking.lastName
      this.cedula = networking.cedula
      this.image = networking.imageProfile
    },
    async updatenetworking() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true

          // Validate image selected update
          if (this.imageSelected !== '') {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.imageSelected,
              {
                folder: 'usernetworking',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.image = instanceResult.secure_url
          } else {
            this.image = this.networking.imageProfile
          }
          // create Object Update
          const networkingUpdate = {
            name: this.name,
            lastName: this.lastName,
            cedula: this.cedula,
            imageProfile: this.image,
          }

          await this.$axios.$put(
            `/user/update/${this.idnetworking}`,
            networkingUpdate
          )
          this.loading = false
          this.dialog = false
          this.clean()
          this.getnetworking()
          this.$swal(
            'Actualizado!',
            `La información de usuario se ha actualizado correctamente`,
            'success'
          )
        } catch (error) {
          this.loading = false
          this.clean()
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
      }
    },
    async getnetworking() {
      try {
        const networking = await this.$axios.$get(
          `/user/getOneUser/${this.idnetworking}`
        )
        this.networking = networking.data
        this.$store.dispatch('imageProfile', this.networking)
      } catch (error) {
        this.networking = {}
      }
    },
    clean() {
      this.dialog = false
      this.$refs.form.reset()
    },

    selectFile(event) {
      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.imageSelected = e.target.result
      }
      if (event) {
        reader.readAsDataURL(event)
      }
    },
  },
}
</script>
