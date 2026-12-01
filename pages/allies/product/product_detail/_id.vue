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
              >Detalle del Producto</v-toolbar-title
            >
          </v-toolbar>
          <v-container>
            <v-row>
              <v-col cols="4">
                <v-card elevation="24" max-width="444" class="mx-auto">
                  <v-system-bar lights-out></v-system-bar>
                  <v-carousel
                    :continuous="true"
                    cycle
                    interval="2000"
                    :show-arrows="true"
                    height="300"
                  >
                    <v-carousel-item
                      v-for="(item, i) in product.image"
                      :key="i"
                    >
                      <v-sheet height="100%" tile>
                        <v-row
                          class="fill-height"
                          align="center"
                          justify="center"
                        >
                          <v-img
                            lazy-src="https://picsum.photos/id/11/10/6"
                            max-height="100%"
                            max-width="250"
                            :src="item"
                          ></v-img>
                        </v-row>
                      </v-sheet>
                    </v-carousel-item>
                  </v-carousel>
                </v-card>
              </v-col>
              <v-col cols="8">
                <v-row>
                  <h1>{{ product.name }}</h1>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Descripción: &nbsp;</p>
                  <p>{{ product.description }}</p>
                </v-row>

                <v-row>
                  <p>
                    Estado:

                    <v-chip :color="getColor(product.available)" dark>{{
                      getText(product.available)
                    }}</v-chip>
                  </p>
                </v-row>
              </v-col>
            </v-row>
            <v-dialog v-model="dialog" max-width="800px" persistent>
              <v-card>
                <v-toolbar color="blue" dark dense flat>
                  <v-toolbar-title class="body-1"
                    >Nuevo Producto</v-toolbar-title
                  >
                </v-toolbar>
                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <v-row>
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
                      </v-row>

                      <v-row align="center" no-gutters>
                        <v-col cols="12" sm="4" class="my-n2">
                          <v-img :src="formProduct.image[0]"> </v-img>
                        </v-col>
                      </v-row>

                      <v-row>
                        <v-col cols="12" class="my-n2">
                          <v-file-input
                            v-model="files"
                            color="deep-purple accent-4"
                            required
                            dense
                            outlined
                            accept="image/*"
                            label="Imagen del Producto"
                            @change="selectFile"
                          >
                          </v-file-input>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col cols="12" sm="4" class="my-n2">
                          <v-switch
                            v-model="switch1"
                            flat
                            label="Estado"
                            color="success"
                            hide-details
                          >
                          </v-switch>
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
                    @click="updateProduct()"
                    >Editar Producto
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="blue"
                depressed
                class="white--text text-capitalize"
                v-bind="attrs"
                v-on="on"
                @click="loadDataForm(product)"
              >
                Editar
              </v-btn>
              <v-btn
                color="red"
                depress
                class="white--text text-capitalize"
                @click="deleteProduct(product)"
              >
                Eliminar
              </v-btn>
            </v-card-actions>
          </v-container>
        </v-card>
      </template>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  layout: 'allies',
  middleware: ['allies', 'auth'],
  async asyncData({ $axios, $auth, params }) {
    try {
      const product = await $axios.$get(
        `/productAllies/getOneAllies/${params.id}`
      )
      return {
        product: product.data,
      }
    } catch (error) {
      return {
        product: [],
      }
    }
  },
  data: () => ({
    dialog: false,
    valid: true,
    loading: false,
    switch1: true,
    product: [],
    files: [],
    formProduct: {
      name: '',
      description: '',

      image: [],
      imageSelected: [],
    },
    nameRules: [
      (v) => !!v || 'El nombre del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripción del producto es requerido',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
  }),

  methods: {
    async updateProduct() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true
          // Validate image selected update

          if (this.formProduct.imageSelected.length > 0) {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.formProduct.imageSelected,
              {
                folder: 'productsAllies',
                uploadPreset: 'megashop_unsigned',
              }
            )

            this.formProduct.image[0] = instanceResult.secure_url
          } else {
            this.formProduct.image = this.product.image
          }

          if (this.formProduct.image.length > 0) {
            const productUpdate = {
              name: this.formProduct.name,
              description: this.formProduct.description,
              available: this.switch1,

              image: this.formProduct.image,
            }

            await this.$axios.$put(
              `/productAllies/update/${this.$route.params.id}`,
              productUpdate
            )

            this.loading = false
            this.close()
            this.getProduct()
            this.$swal(
              'Actualizado!',
              `Producto actualizado correctamente`,
              'success..'
            )
          } else {
            this.loading = false
            this.$swal({
              icon: 'error',
              position: 'center',
              title: 'El producto no contiene imagen Agregar imagen',
              text: 'Por favor intentelo nuevamente..',
              showConfirmButton: false,
              showCloseButton: false,
              timer: 9000,
            })
          }

          // create Object Update
        } catch (error) {
          this.loading = false
          this.close()
          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'Error al actualizar el producto',
            text: 'Por favor intentelo nuevamente..',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },

    async getProduct() {
      try {
        const product = await this.$axios.$get(
          `/productAllies/getOneAllies/${this.$route.params.id}`
        )
        this.product = product.data
      } catch (error) {
        this.product = {}
      }
    },

    loadDataForm(product) {
      this.formProduct.name = product.name
      this.formProduct.description = product.description
      this.formProduct.image = product.image
      this.switch1 = product.available
    },
    deleteProduct(product) {
      this.$swal({
        title: `¿Eliminar producto: ${product.name}?`,
        text: 'Esta acción eliminará definitivamente el producto',
        icon: 'error',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/productAllies/delete/${product._id}`)
            this.$swal(
              'Eliminado!',
              `Producto elimino correctamente`,
              'success'
            )
            this.to()
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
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
        return 'Habilitado'
      } else return 'Inabilitado'
    },

    selectFile(event) {
      // Reference to the DOM input element

      // Ensure that you have a file before attempting to read it

      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formProduct.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },
    close() {
      this.dialog = false
      this.formProduct.name = ''
      this.formProduct.description = ''
      this.formProduct.image = []
      this.formProduct.imageSelected = []
      this.files = []
    },
  },
}
</script>
