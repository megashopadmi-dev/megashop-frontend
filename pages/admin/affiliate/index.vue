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
      <h3 class="">Mis Aliados</h3>
      <v-spacer></v-spacer>

      <v-dialog v-model="dialog" max-width="800px" persistent>
        <!--   <template v-slot:activator="{ on, attrs }">
          <v-btn
            color="primary"
            dark
            class="mb-2 text-capitalize"
            v-bind="attrs"
            v-on="on"
            >Nuevo Aliados<v-icon right> mdi-plus </v-icon></v-btn
          >
        </template> -->
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1">Nuevo Aliado</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12" class="">
                    <v-text-field
                      v-model="formAffiliate.name"
                      :rules="nameRules"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Nombre del aliado"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" class="my-n2">
                    <v-text-field
                      v-model="formAffiliate.facebook"
                      outlined
                      dense
                      :rules="facebookRules"
                      counter="200"
                      required
                      label="Url de facebook"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" class="my-n2">
                    <v-text-field
                      v-model="formAffiliate.instagram"
                      outlined
                      dense
                      :rules="instagramRules"
                      counter="200"
                      required
                      label="Url de Instagram"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" class="my-n2">
                    <v-text-field
                      v-model="formAffiliate.twitter"
                      outlined
                      dense
                      :rules="twitterRules"
                      counter="200"
                      required
                      label="Url de Twitter"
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
                      label="Imagen del Afiliado"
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
              @click="newAffiliate()"
              >Crear Aliado</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-row v-if="affiliates.length > 0">
      <v-col
        v-for="item in affiliates"
        :key="item._id"
        cols="12"
        xs="6"
        sm="4"
        md="3"
      >
        <allies-card
          :category="item"
          :router="'/admin/affiliate/' + item._id"
        ></allies-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AlliesCard from '../../../components/AlliesCard.vue'
export default {
  components: { AlliesCard },
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const affiliates = await $axios.$get(`/allies/getAllAdmin`)
      return {
        affiliates: affiliates.data,
      }
    } catch (error) {
      return {
        affiliates: [],
      }
    }
  },
  data: () => ({
    dialog: false,
    valid: true,
    loading: false,
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre de la categoria es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    facebookRules: [
      (v) => !!v || 'La descripción de facebook es requerida',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    instagramRules: [
      (v) => !!v || 'La descripción de instagram es requerida',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    twitterRules: [
      (v) => !!v || 'La descripción de twitter es requeurida',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    // Form affiliate
    formAffiliate: {
      name: '',
      description: '',
      image: '',
      imageSelected: null,
    },
  }),
  methods: {
    to() {
      this.$router.push(-1)
    },
    async newAffiliate() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formAffiliate.imageSelected,
            {
              folder: 'affiliates',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formAffiliate.image = instanceResult.secure_url

          const affiliateData = {
            name: this.formAffiliate.name,
            image: this.formAffiliate.image,
            facebook: this.formAffiliate.facebook,
            instagram: this.formAffiliate.instagram,
            twitter: this.formAffiliate.twitter,
          }
          await this.$axios.$post(`/affiliate/create`, affiliateData)

          this.$swal({
            icon: 'success',
            title: 'Aliado Agregado',
            text: 'El aliado se agrego correctamente',
          })
          this.loading = false
          this.close()
          this.getAffiliates()
        }
      } catch (error) {
        this.loading = false

        this.$swal({
          icon: 'error',
          title: 'Error al agregar el aliado',
          text: 'Por favor verifique todos los campos e intentelo nuevamente',
        })
      }
    },
    close() {
      this.dialog = false
      this.formAffiliate.name = ''
      this.formAffiliate.facebook = ''
      this.formAffiliate.instagram = ''
      this.formAffiliate.twitter = ''
      this.formAffiliate.image = ''
      this.formAffiliate.imageSelected = null
    },
    async getAffiliates() {
      try {
        const affiliates = await this.$axios.$get(`/affiliate/getAllAdmin`)
        this.affiliates = affiliates.data
      } catch (error) {
        this.affiliates = []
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
        this.formAffiliate.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },
  },
}
</script>

<style></style>
