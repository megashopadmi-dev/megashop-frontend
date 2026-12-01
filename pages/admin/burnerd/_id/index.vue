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
              >Detalle del burned</v-toolbar-title
            >
          </v-toolbar>
          <v-container>
            <v-row>
              <v-col cols="4">
                <v-card elevation="24" max-width="444" class="mx-auto">
                  <v-system-bar lights-out></v-system-bar>
                  <v-carousel
                    :continuous="true"
                    :show-arrows="true"
                    height="300"
                  >
                    <v-carousel-item>
                      <v-sheet height="100%" tile>
                        <v-row
                          v-for="(item, i) in burned.image"
                          :key="i"
                          class="fill-height"
                          align="center"
                          justify="center"
                        >
                          <v-img
                            lazy-src="https://picsum.photos/id/11/10/6"
                            max-height="100%"
                            max-width="250"
                            :src="burned.image"
                          ></v-img>
                        </v-row>
                      </v-sheet>
                    </v-carousel-item>
                  </v-carousel>
                </v-card>
              </v-col>
              <v-col cols="8">
                <v-row>
                  <h1>{{ burned.name }}</h1>
                </v-row>
                <v-row>
                  <v-chip class="ma-2" color="pink" label text-color="white">
                    <v-icon left> mdi-label </v-icon>
                    {{ burned.category.name }}
                  </v-chip>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Descripcion: &nbsp;</p>
                  <p>{{ burned.description }}</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Precio: &nbsp;</p>
                  <p>{{ burned.price }} $</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Incluye: &nbsp;</p>
                  <p>{{ burned.include }}</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Estado Fisico: &nbsp;</p>
                  <p>{{ burned.stateFisico }}&nbsp;</p>
                  <p class="font-weight-black">
                    &nbsp; Estado Funcional: &nbsp;
                  </p>
                  <p>{{ burned.stateFunctional }}</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Whatsapp: &nbsp;</p>
                  <p>{{ burned.whatsapp }}</p>
                </v-row>

                <v-row>
                  <p>
                    Estado:

                    <v-chip :color="getColor(burned.available)" dark>{{
                      getText(burned.available)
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
                @click="loadDataForm(burned), loadCategories()"
              >
                Editar
              </v-btn>
              <v-btn
                color="red"
                depress
                class="white--text text-capitalize"
                @click="deleteBurned(burned)"
              >
                Eliminar
              </v-btn>
            </v-card-actions>
          </v-container>
        </v-card>
      </template>

      <v-card>
        <v-toolbar color="blue" dark dense flat>
          <v-toolbar-title class="body-1">Edición del burned </v-toolbar-title>
        </v-toolbar>

        <v-card-text>
          <v-container>
            <v-form ref="form" v-model="valid" lazy-validation>
              <v-row>
                <v-col class="d-flex my-n2" cols="12" md="4">
                  <v-select
                    v-model="categoryId"
                    dense
                    :items="listCategories"
                    label="Categoria del Producto"
                    item-text="name"
                    item-value="_id"
                    required
                    :rules="[(v) => !!v || 'Seleccione una categoria']"
                    outlined
                  ></v-select>
                </v-col>
                <v-col cols="12" class="my-n2">
                  <v-text-field
                    v-model="formProduct.name"
                    :rules="nameRules"
                    counter="100"
                    outlined
                    dense
                    required
                    label="Nombre del Producto"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" class="my-n2">
                  <v-text-field
                    v-model="formProduct.description"
                    outlined
                    dense
                    :rules="descriptionRules"
                    counter="200"
                    required
                    label="Descripción del producto"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" class="my-n2">
                  <v-text-field
                    v-model="formProduct.include"
                    outlined
                    dense
                    :rules="includeRules"
                    counter="200"
                    required
                    label="¿El producto incluye?"
                  ></v-text-field>
                </v-col>
              </v-row>

              <h3>WhatsApp</h3>
              <v-row class="mt-1">
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="formProduct.whatsapp"
                    :rules="whatsappRules"
                    label="WhatsApp"
                    outlined
                    dense
                    required
                    prefix="+593"
                    maxlength="9"
                    counter
                  ></v-text-field>
                </v-col>
              </v-row>

              <h3>Estado</h3>

              <v-row class="mt-1">
                <v-col cols="12" md="6">
                  <v-slider
                    v-model="formProduct.stateFuntional"
                    label="Funcional"
                    thumb-label="always"
                    class="align-center"
                    max="10"
                    min="0"
                    hide-details
                    :rules="rules"
                  >
                    <template #append>
                      <v-text-field
                        v-model="formProduct.stateFuntional"
                        disabled
                        class="mt-0 pt-0"
                        hide-details
                        single-line
                        type="number"
                        style="width: 60px"
                        suffix="/10"
                      ></v-text-field>
                    </template>
                  </v-slider>
                </v-col>
                <v-col cols="12" md="6">
                  <v-slider
                    v-model="formProduct.statephysical"
                    label="Físico"
                    thumb-label="always"
                    class="align-center"
                    max="10"
                    min="0"
                    hide-details
                    :rules="rules"
                  >
                    <template #append>
                      <v-text-field
                        v-model="formProduct.statephysical"
                        disabled
                        class="mt-0 pt-0"
                        hide-details
                        single-line
                        type="number"
                        style="width: 60px"
                        suffix="/10"
                      ></v-text-field>
                    </template>
                  </v-slider>
                </v-col>
              </v-row>

              <h3>Precio</h3>
              <v-row class="mt-1">
                <v-col cols="12" md="4">
                  <v-text-field
                    v-model="formProduct.pricePvp"
                    outlined
                    dense
                    required
                    type="number"
                    label="Valor"
                    prefix="$"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col>
                  <v-switch
                    v-if="switch1 == true"
                    v-model="switch1"
                    inset
                    color="success"
                    :label="`Estado : Habilitado`"
                  ></v-switch>

                  <v-switch
                    v-if="switch1 == false"
                    v-model="switch1"
                    inset
                    :label="`Estado : Inabilitado`"
                  ></v-switch>
                </v-col>
                <v-col cols="12" class="my-n2">
                  <v-img
                    lazy-src="https://picsum.photos/id/11/10/6"
                    max-height="150"
                    max-width="250"
                    :src="burned.image"
                  ></v-img>
                  <v-file-input
                    color="deep-purple accent-4"
                    required
                    dense
                    outlined
                    accept="image/*"
                    label="Imagen del Producto"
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
            @click="dialog = false"
            >Cancelar</v-btn
          >
          <v-btn
            color="blue darken-1"
            depressed
            class="text-capitalize white--text"
            :disabled="!valid"
            :loading="loading"
            @click="updateBurned()"
            >Editar Burned</v-btn
          >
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
      const burneds = await $axios.$get(`/burned/getOneAdmin/${params.id}`)
      return {
        burned: burneds.data,
      }
    } catch (error) {
      return {
        burned: {},
      }
    }
  },

  data: () => ({
    dialog: false,
    search: '',
    switch1: false,
    valid: true,
    loading: false,
    cycle: false,
    image: '',
    imageSelected: null,
    items: [],
    categoryId: '',
    listCategories: [],

    // Form product
    formProduct: {
      idBurned: '',
      name: '',
      description: '',
      include: '',
      pricePvp: 0.0,
      whatsapp: 0,
      stateFuntional: '',
      statephysical: '',
      imageSelected: null,
    },

    nameRules: [
      (v) => !!v || 'El nombre del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    rules: [(v) => v >= 1 || 'Estado Requerido'],
    whatsappRules: [
      (v) => !!v || 'El numero de WhatsApp es requerido',
      (v) => (v && v.length <= 10) || 'El tamaño máximo es de 10 caracteres',
    ],

    descriptionRules: [
      (v) => !!v || 'La descripción del producto es requerido',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    includeRules: [
      (v) => !!v || 'Debe especificar lo que el prodcuto incluye',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
  }),

  methods: {
    async updateBurned() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true

          // Validate image selected update
          if (this.formProduct.imageSelected != null) {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.formProduct.imageSelected,
              {
                folder: 'burned',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.image = instanceResult.secure_url
          } else {
            this.image = this.burned.image
          }

          // create Object Update

          const burnedUpdate = {
            idCategory: this.categoryId,
            name: this.formProduct.name,
            description: this.formProduct.description,
            image: this.image,
            price: this.formProduct.pricePvp,
            include: this.formProduct.include,
            whatsapp: this.formProduct.whatsapp,
            stateFunctional: this.formProduct.stateFuntional,
            stateFisico: this.formProduct.statephysical,
            available: this.switch1,
          }

          await this.$axios.$put(
            `/burned/update/${this.formProduct.idBurned}`,
            burnedUpdate
          )
          this.loading = false
          this.close()
          this.getBurned()
          this.$swal(
            'Actualizado!',
            `Burned actualizado correctamente`,
            'success'
          )
        } catch (error) {
          this.loading = false

          this.close()
          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'Error al actualizar el burned',
            text: 'Por favor intentelo nuevamente',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },

    async getBurned() {
      try {
        const products = await this.$axios.$get(
          `/burned/getOneAdmin/${this.$route.params.id}`
        )
        this.burned = products.data
      } catch (error) {
        this.burned = []
      }
    },

    async loadCategories() {
      try {
        const data = await this.$axios.$get(`/category/getAllAdmin/`)
        this.listCategories = data.data
      } catch (error) {
        this.listCategories = []
      }
    },

    loadDataForm(burned) {
      this.categoryId = { name: burned.category.name, _id: burned.category._id }
      this.formProduct.idBurned = burned._id
      this.formProduct.name = burned.name
      this.formProduct.description = burned.description
      this.formProduct.include = burned.include
      this.formProduct.whatsapp = burned.whatsapp
      this.formProduct.stateFuntional = burned.stateFunctional
      this.formProduct.statephysical = burned.stateFisico
      this.formProduct.pricePvp = burned.price
      this.formProduct.image = burned.image
      this.switch1 = burned.available
    },

    // Eliminar un berned
    deleteBurned(burned) {
      this.$swal({
        title: `¿Eliminar Burned: ${burned.name} ?`,
        text: 'Esta acción eliminar definitivamente al burned seleccionado',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/burned/delete/${burned._id}`)

            this.$router.back()
            this.$swal('Eliminado!', `Burned eliminado`, 'success')
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },

    selectFile(event) {
      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formProduct.imageSelected = e.target.result
      }
      if (event) {
        reader.readAsDataURL(event)
      }
    },

    close() {
      this.dialog = false
      this.categoryId = ''
      this.formProduct.name = ''
      this.formProduct.description = ''
      this.formProduct.include = ''
      this.image = []
    },

    to() {
      this.$router.back()
    },

    getColor(state) {
      if (state) return 'green accent-5'
      else return 'red accent-3'
    },

    getText(text) {
      if (text) {
        return 'Habilitada'
      } else return 'Desactivada'
    },
  },
}
</script>

<style></style>
