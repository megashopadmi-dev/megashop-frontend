<template>
  <v-container>
    <v-dialog v-model="dialog" persistent max-width="800px">
      <template #activator="{ on, attrs }">
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-btn
              depressed
              color="light-blue"
              dark
              class="text-capitalize"
              nuxt
              @click="to"
            >
              <v-icon left> mdi-arrow-left </v-icon>
            </v-btn>
            <v-toolbar-title class="h5 ml-2"
              >Detalle del Poster</v-toolbar-title
            >
          </v-toolbar>
          <v-container>
            <v-row>
              <v-col cols="4">
                <v-img
                  lazy-src="https://picsum.photos/id/11/10/6"
                  max-height="100%"
                  max-width="250"
                  :src="poster.image"
                ></v-img>
              </v-col>
              <v-col cols="8">
                <v-row>
                  <h1>{{ poster.name }}</h1>
                </v-row>

                <v-row>
                  <p>
                    Estado:
                    <v-chip :color="getColor(poster.available)" dark>{{
                      getText(poster.available)
                    }}</v-chip>
                  </p>
                </v-row>
              </v-col>
            </v-row>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="blue"
                depressed
                class="white--text text-capitalize"
                v-bind="attrs"
                v-on="on"
                @click="loadDataForm(poster)"
              >
                Editar
              </v-btn>
              <v-btn
                color="red"
                depress
                class="white--text text-capitalize"
                @click="deleteposter(poster)"
              >
                Eliminar
              </v-btn>
            </v-card-actions>
          </v-container>
        </v-card>
      </template>
      <v-card>
        <v-toolbar color="blue" dark dense flat>
          <v-toolbar-title class="body-1">Detalles del poster</v-toolbar-title>
        </v-toolbar>

        <v-card-text>
          <v-container>
            <v-form ref="form" v-model="valid" lazy-validation>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="form.name"
                    outlined
                    dense
                    label="Nombre del Afiliado"
                    required
                    :counter="100"
                    :rules="nameRules"
                  ></v-text-field>
                </v-col>

                <v-col>
                  <v-switch
                    v-if="switch1 == true"
                    v-model="switch1"
                    inset
                    color="success"
                    :label="`Estado : Habilitado`"
                  ></v-switch>
                  {{ switch1 }}
                  <v-switch
                    v-if="switch1 == false"
                    v-model="switch1"
                    inset
                    :label="`Estado : Inabilitado`"
                  ></v-switch>
                </v-col>
                <v-col cols="10">
                  <v-img
                    lazy-src="https://picsum.photos/id/11/10/6"
                    max-height="150"
                    max-width="250"
                    :src="form.image"
                  ></v-img>
                  <v-file-input
                    color="deep-purple accent-4"
                    dense
                    outlined
                    accept="image/*"
                    label="Imagen de Categoria"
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
          <small>*Campos obligatorios</small>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="blue darken-1" text @click="dialog = false">
            Cancelar
          </v-btn>
          <v-btn
            color="blue darken-1 white--text text-capitalize"
            :loading="loading"
            @click="updateposter()"
          >
            Actualizar Poster
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ params, $axios }) {
    try {
      const poster = await $axios.$get(`/poster/getOneAdmin/${params.id}`)
      return {
        poster: poster.data,
      }
    } catch (error) {
      return {
        poster: {},
      }
    }
  },

  data() {
    return {
      valid: true,
      loading: false,
      dialog: false,
      switch1: false,
      form: {
        idposter: '',
        name: '',
        image: '',
      },
      nameRules: [
        (v) => !!v || 'El nombre de la categoria es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
    }
  },

  methods: {
    // metodo de editar

    async updateposter() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true

          // Validate image selected update
          if (this.imageSelected != null) {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.imageSelected,
              {
                folder: 'poster',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.image = instanceResult.secure_url
          } else {
            this.image = this.poster.image
          }
          // create Object Update
          const posterUpdate = {
            name: this.form.name,
            available: this.switch1,
            image: this.image,
          }

          await this.$axios.$put(
            `/poster/update/${this.form.idposter}`,
            posterUpdate
          )
          this.loading = false
          this.close()
          this.getposter()
          this.$swal(
            'Actualizado!',
            `Poster actualizado correctamente`,
            'success'
          )
        } catch (error) {
          this.loading = false
          this.close()
          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'Error al actualizar el poster',
            text: 'Por favor intentelo nuevamente',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },

    // volver a obtener el afiliado

    async getposter() {
      try {
        const posterData = await this.$axios.$get(
          `/poster/getOneAdmin/${this.$route.params.id}`
        )
        this.poster = posterData.data
        this.form.idposter = this.poster._id
        this.form.name = this.poster.name
        this.switch1 = this.poster.available
      } catch (error) {
        this.poster = {}
      }
    },

    close() {
      this.dialog = false
      this.form.name = ''
      this.switch1 = false
      this.form.image = ''
    },
    // cargar formulario para ser editado

    loadDataForm(poster) {
      this.form.idposter = poster._id
      this.form.name = poster.name
      this.form.image = poster.image
      this.switch1 = poster.available
    },

    to() {
      this.$router.back()
    },

    // selector de imagenes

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

    // eliminar un afiliado

    deleteposter(poster) {
      this.$swal({
        title: `¿Eliminar afiliado: ${poster.name} ?`,
        text: 'Esta acción eliminar definitivamente al poster seleccionado',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/poster/delete/${poster._id}`)

            this.$router.back()
            this.$swal('Eliminado!', `Porter eliminado`, 'success')
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },

    // obtener el estado del afiliado

    getColor(available) {
      if (available) return 'green accent-5'
      else return 'red accent-3'
    },
    getText(text) {
      if (text) {
        return 'Habilitado'
      } else return 'Inabilitado'
    },
  },
}
</script>

<style></style>
