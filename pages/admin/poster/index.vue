<template>
  <v-container>
    <v-row>
      <v-btn
        depressed
        color="blue darken-2"
        dark
        class="text-capitalize"
        nuxt
        @click="to()"
      >
        <v-icon left> mdi-arrow-left </v-icon>
      </v-btn>
      <v-spacer></v-spacer>
      <h3 class="">Mis Posters</h3>
      <v-spacer></v-spacer>

      <v-dialog v-model="dialog" max-width="800px" persistent>
        <template #activator="{ on, attrs }">
          <v-btn
            color="primary"
            dark
            class="mb-2 text-capitalize"
            v-bind="attrs"
            v-on="on"
            >Nuevo Poster<v-icon right> mdi-plus </v-icon></v-btn
          >
        </template>
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1">Nuevo Poster</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12" class="">
                    <v-text-field
                      v-model="formPoster.name"
                      :rules="nameRules"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Nombre del Poster"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" class="my-n2">
                    <v-file-input
                      color="deep-purple accent-4"
                      :rules="rulesImage"
                      required
                      dense
                      outlined
                      accept="image/*"
                      label="Imagen del Poster"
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
                          +{{ files.length - 2 }} File(s)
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
              @click="close"
              >Cancelar</v-btn
            >
            <v-btn
              color="blue darken-1"
              depressed
              class="text-capitalize white--text"
              :disabled="!valid"
              :loading="loading"
              @click="newPoster()"
              >Crear Poster</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-row v-if="posters.length > 0">
      <v-col
        v-for="item in posters"
        :key="item._id"
        cols="12"
        xs="6"
        sm="4"
        md="3"
      >
        <category-card
          :category="item"
          :router="'/admin/poster/' + item._id"
        ></category-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ app, $axios }) {
    try {
      const posters = await $axios.$get(`/poster/getAllAdmin`)
      return {
        posters: posters.data,
      }
    } catch (error) {
      return {
        posters: [],
      }
    }
  },
  data: () => ({
    dialog: false,
    valid: true,
    loading: false,
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre del poster es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    // Form banner

    formPoster: {
      name: '',
      image: '',
      imageSelected: null,
    },
  }),
  methods: {
    to() {
      // Vuelve a la página anterior; si se abrió directo, va al inicio
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/admin')
    },
    async newPoster() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formPoster.imageSelected,
            {
              folder: 'posters',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formPoster.image = instanceResult.secure_url

          const posterData = {
            name: this.formPoster.name,
            image: this.formPoster.image,
          }
          await this.$axios.$post(`/poster/create`, posterData)

          this.$swal({
            icon: 'success',
            title: 'Poster Agregado',
            text: 'El poster se agrego correctamente',
          })
          this.loading = false
          this.close()
          this.getPosters()
        }
      } catch (error) {
        this.loading = false

        this.$swal({
          icon: 'error',
          title: 'Error al agregar poster',
          text: 'Por favor verifique todos los campos e intentelo nuevamente',
        })
      }
    },
    close() {
      this.dialog = false
      this.formPoster.name = ''
      this.formPoster.image = ''
      this.formPoster.imageSelected = null
    },
    async getPosters() {
      try {
        const posters = await this.$axios.$get(`/poster/getAllAdmin`)
        this.posters = posters.data
      } catch (error) {
        this.posters = []
      }
    },
    selectFile(event) {
      // Reference to the DOM input element

      // Ensure that you have a file before attempting to read it

      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formPoster.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },
  },
}
</script>

<style></style>
