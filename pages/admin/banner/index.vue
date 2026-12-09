<template>
  <v-container>
    <v-row>
      <v-btn
        depressed
        color="blue darken-2"
        dark
        class="text-capitalize"
        nuxt
        @click="to"
      >
        <v-icon left> mdi-arrow-left </v-icon>
      </v-btn>
      <v-spacer></v-spacer>
      <h3 class="">Mis Banners</h3>
      <v-spacer></v-spacer>

      <v-dialog v-model="dialog" max-width="800px" persistent>
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            color="primary"
            dark
            class="mb-2 text-capitalize"
            v-bind="attrs"
            v-on="on"
            >Nuevo Banner<v-icon right> mdi-plus </v-icon></v-btn
          >
        </template>
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1">Nuevo Banner</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12" class="">
                    <v-text-field
                      v-model="formBanner.name"
                      :rules="nameRules"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Nombre del banner"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" class="my-n2">
                    <v-text-field
                      v-model="formBanner.description"
                      outlined
                      dense
                      :rules="descriptionRules"
                      counter="200"
                      required
                      label="Descripción del banner"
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
                      label="Imagen del banner"
                      @change="selectFile"
                    >
                      <template v-slot:selection="{ index, text }">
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
              @click="newBanner()"
              :loading="loading"
              >Crear Banner</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-row v-if="banners.length > 0">
      <v-col
        v-for="item in banners"
        :key="item._id"
        cols="12"
        xs="6"
        sm="4"
        md="3"
      >
        <category-card
          :category="item"
          :router="'/admin/banner/' + item._id"
        ></category-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import CategoryCard from '../../../components/CategoryCard.vue'
export default {
  components: { CategoryCard },
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ app, $axios }) {
    try {
      const banners = await $axios.$get(`/banner/getAllAdmin`)
      return {
        banners: banners.data,
      }
    } catch (error) {
      return {
        banners: [],
      }
    }
  },
  data: () => ({
    dialog: false,
    valid: true,
    loading: false,
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre del banner es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripción del banner es requerido',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    // Form banner

    formBanner: {
      name: '',
      description: '',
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
    async newBanner() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formBanner.imageSelected,
            {
              folder: 'banners',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formBanner.image = instanceResult.secure_url

          const bannerData = {
            name: this.formBanner.name,
            description: this.formBanner.description,
            image: this.formBanner.image,
          }
          await this.$axios.$post(`/banner/create`, bannerData)

          this.$swal({
            icon: 'success',
            title: 'Banner Agregado',
            text: 'El banner se agrego correctamente',
          })
          this.loading = false
          this.close()
          this.getBanners()
        }
      } catch (error) {
        this.loading = false
        console.log(error)
        this.$swal({
          icon: 'error',
          title: 'Error al agregar banner',
          text: 'Por favor verifique todos los campos e intentelo nuevamente',
        })
      }
    },
    close() {
      this.dialog = false
      this.formBanner.name = ''
      this.formBanner.description = ''
      this.formBanner.image = ''
      this.formBanner.imageSelected = null
    },
    async getBanners() {
      try {
        const banners = await this.$axios.$get(`/banner/getAllAdmin`)
        this.banners = banners.data
      } catch (error) {
        this.banners = []
      }
    },
    selectFile(event) {
      // Reference to the DOM input element
      console.log(event)

      // Ensure that you have a file before attempting to read it

      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formBanner.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },
  },
}
</script>

<style></style>
