<template>
  <v-container>
    <v-row>
      <v-btn depressed color="blue darken-2" dark class="text-capitalize" nuxt>
        <v-icon left> mdi-arrow-left </v-icon>
      </v-btn>
      <v-spacer></v-spacer>
      <h3 class="">Mi Establecimiento</h3>
      <v-spacer></v-spacer>

      <v-spacer></v-spacer>

      <v-dialog v-model="dialog" max-width="800px" persistent>
        <template #activator="{ on, attrs }">
          <v-btn
            color="primary"
            dark
            class="mb-2 text-capitalize"
            v-bind="attrs"
            v-on="on"
            >Nuevo Establecimiento<v-icon right> mdi-plus </v-icon></v-btn
          >
        </template>
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1"
              >Nuevo Establecimiento</v-toolbar-title
            >

            {{ $auth.user.name }}
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12" class="">
                    <v-text-field
                      v-model="formAllies.name"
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
                      v-model="formAllies.facebook"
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
                      v-model="formAllies.instagram"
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
                      v-model="formAllies.twitter"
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
                      label="Imagen del aliado"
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
              @click="newAllies()"
              >Crear Aliado</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>

    <v-container>
      <v-card>
        <v-toolbar color="blue" dark dense flat>
          <v-toolbar-title class="h5 ml-2">Mi Establecimiento </v-toolbar-title>
        </v-toolbar>
        <v-container>
          <v-row>
            <v-col cols="4">
              <v-img
                lazy-src="https://picsum.photos/id/11/10/6"
                max-height="100%"
                max-width="250"
              ></v-img>
            </v-col>
            <v-col cols="8">
              <v-row>
                <v-row>
                  <h1>{{ allies.name }}</h1>
                </v-row>
              </v-row>

              <v-row>
                <p>Estado:</p>
              </v-row>
            </v-col>
          </v-row>

          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="blue" depressed class="white--text text-capitalize">
              Editar
            </v-btn>
            <v-btn color="red" depress class="white--text text-capitalize">
              Eliminar
            </v-btn>
          </v-card-actions>
        </v-container>
      </v-card>
    </v-container>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ $axios, $auth }) {
    try {
      const allies = await $axios.$get(`/allies/getOne/${$auth.user.id}`)
      return {
        allies: allies.data,
      }
    } catch (error) {
      return {
        allies: {},
      }
    }
  },

  data: () => ({
    dialog: false,
    valid: true,
    loading: false,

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
    formAllies: {
      name: '',
      description: '',
      image: '',
      imageSelected: null,
    },
  }),
  methods: {
    async newAllies() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formAllies.imageSelected,
            {
              folder: 'allies',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formAllies.image = instanceResult.secure_url

          const alliesData = {
            idUser: this.$auth.user.id,
            name: this.formAllies.name,
            image: this.formAllies.image,
            facebook: this.formAllies.facebook,
            instagram: this.formAllies.instagram,
            twitter: this.formAllies.twitter,
          }
          await this.$axios.$post(`/allies/create`, alliesData)

          this.$swal({
            icon: 'success',
            title: 'Aliado Agregado',
            text: 'El aliado se agrego correctamente',
          })
          this.loading = false
          this.close()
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

    selectFile(event) {
      // Reference to the DOM input element

      // Ensure that you have a file before attempting to read it

      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formAllies.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },

    close() {
      this.dialog = false
      this.formAllies.name = ''
      this.formAllies.facebook = ''
      this.formAllies.instagram = ''
      this.formAllies.twitter = ''
      this.formAllies.image = ''
      this.formAllies.imageSelected = null
    },
  },
}
</script>
