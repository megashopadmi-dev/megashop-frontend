<template>
  <v-container>
    <v-card>
      <v-toolbar color="primary" dark dense flat>
        <v-toolbar-title>Mis Productos</v-toolbar-title>
        <v-spacer></v-spacer>
      </v-toolbar>
      <v-card-title>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Buscar producto"
          single-line
          hide-details
        ></v-text-field>
      </v-card-title>
      <div v-if="!allie">
        <v-container>
          <p>
            Para poder agregar productos primero registra tu establecimiento
          </p>
        </v-container>
      </div>
      <v-data-table
        v-else
        :headers="headers"
        :items="products"
        sort-by="name"
        :search="search"
        class="elevation-1"
      >
        <template #top>
          <v-toolbar flat color="white">
            <v-toolbar-title>Listado de Productos</v-toolbar-title>
            <v-divider class="mx-4" inset vertical></v-divider>
            <v-spacer></v-spacer>
            <v-dialog v-model="dialog" max-width="800px" persistent>
              <template #activator="{ on, attrs }">
                <v-btn
                  color="primary"
                  dark
                  class="mb-2"
                  v-bind="attrs"
                  v-on="on"
                  @click="loadCategories(), loadIdEst()"
                  >Nuevo Producto</v-btn
                >
              </template>
              <v-card>
                <v-toolbar color="blue" dark dense flat>
                  <v-toolbar-title class="body-1 text-capitalize">
                    >Nuevo Producto</v-toolbar-title
                  >
                </v-toolbar>
                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <v-row>
                        <!--   <v-col class="d-flex my-n2" cols="12" md="4">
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
                        </v-col> -->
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

                      <v-row>
                        <v-col cols="12" class="my-n2">
                          <v-file-input
                            v-model="files"
                            multiple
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
                                class="
                                  text-overline
                                  grey--text
                                  text--darken-3
                                  mx-2
                                "
                              >
                                +{{ formProduct.imageSelected.length - 2 }}
                                File(s)
                              </span>
                            </template>
                          </v-file-input>
                        </v-col>

                        <!--    <v-col cols="12" class="my-n2">
                          <h1 class="text-subtitle-1">
                            Condiciones del producto Base
                          </h1>
                          <client-only>
                            <VueEditor v-model="formProduct.specifications" />
                          </client-only>
                        </v-col> -->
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
                    @click="createProduct()"
                    >Crear Producto</v-btn
                  >
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-toolbar>
        </template>
        <template #[`item.available`]="{ item }">
          <v-chip :color="getColor(item.available)" dark>{{
            getText(item.available)
          }}</v-chip>
        </template>
        <template #[`item.actions`]="{ item }">
          <NuxtLink
            :to="`/allies/product/product_detail/${item._id}`"
            class="routerLink"
          >
            <v-icon small @click="detailProduct(item)"> mdi-eye </v-icon>
          </NuxtLink>
          <v-icon small @click="deleteProduct(item)"> mdi-delete </v-icon>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'allies',
  middleware: ['allies', 'auth'],
  async asyncData({ $axios, $auth }) {
    try {
      const allies = await $axios.$get(`/allies/getOneByUser/${$auth.user.id}`)

      // validate object json is empty
      if (Object.keys(allies.data).length > 0) {
        const products = await $axios.$get(
          `/productAllies/getAllAllies/${allies.data._id}`
        )
        return {
          products: products.data,
          allie: true,
        }
      } else {
        return {
          products: [],
          allie: false,
        }
      }
    } catch (error) {
      return {
        products: [],
        allie: false,
      }
    }
  },
  data: () => ({
    dialog: false,
    search: '',
    files: [],
    valid: true,
    loading: false,
    // Table
    headers: [
      {
        text: 'Nombre',
        align: 'start',
        value: 'name',
      },
      { text: 'Descripción', value: 'description' },
      { text: 'Estado', value: 'available' },
      { text: 'Actions', value: 'actions', sortable: false },
    ],
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripción del producto es requerido',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],

    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 8000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    // data form
    categoryId: '',
    listCategories: [],
    idEstablishment: '',

    // Form product
    formProduct: {
      name: '',
      description: '',
      include: '',
      pricePvp: 0.0,
      specifications: '',
      image: [],
      imageSelected: [],
    },
  }),

  methods: {
    getColor(state) {
      if (state) return 'teal accent-3'
      else return 'red accent-3'
    },
    getText(text) {
      if (text) {
        return 'Activo'
      } else return 'Inactivo'
    },
    detailProduct(item) {},
    deleteProduct(product) {
      this.$swal({
        title: `¿Eliminar producto: ${product.name}?`,
        text: 'Esta acción eliminar definitivamente el producto',
        icon: 'error',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/productAllies/delete/${product._id}`)
            this.$swal(
              'Eliminado!',
              `Producto eliminado correctamente`,
              'success'
            )
            this.getProducts()
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },
    async loadCategories() {
      try {
        const data = await this.$axios.$get(`/category/getAll/`)

        this.listCategories = data.data
      } catch (error) {
        this.listCategories = []
      }
    },
    async loadIdEst() {
      try {
        const allies = await this.$axios.$get(
          `/allies/getOneByUser/${this.$auth.user.id}`
        )
        this.idEstablishment = allies.data._id
      } catch (error) {
        this.idEstablishment = ''
      }
    },

    async createProduct() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true

          for (let i = 0; i < this.formProduct.imageSelected.length; i++) {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.formProduct.imageSelected[i],
              {
                folder: 'productsAllies',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.formProduct.image.push(instanceResult.secure_url)
          }
          const variables = {
            allies: this.idEstablishment,
            name: this.formProduct.name,
            description: this.formProduct.description,
            image: this.formProduct.image,
          }
          await this.$axios.$post(`/productAllies/create/`, variables)
          this.$swal({
            icon: 'success',
            title: 'Producto Agregado',
            text: 'El producto se agregó correctamente',
          })

          this.loading = false
          this.close()
          this.getProducts()
        } catch (error) {
          this.loading = false
          this.$swal({
            icon: 'warning',
            title: 'Error al crear producto',
            text: 'Intentelo nuevamente',
          })
        }
      }
    },
    getComputedStyleestbi() {},
    async getProducts() {
      try {
        const allies = await this.$axios.$get(
          `/allies/getOneByUser/${this.$auth.user.id}`
        )

        const products = await this.$axios.$get(
          `/productAllies/getAllAllies/${allies.data._id}`
        )
        this.products = products.data
      } catch (error) {
        this.products = []
      }
    },
    selectFile(event) {
      // Reference to the DOM input element

      // Ensure that you have a file before attempting to read it
      if (event != null) {
        /* create a reader */
        const toBase64 = (event) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.readAsDataURL(event)
            reader.onload = () => resolve(reader.result)
            reader.onerror = (error) => reject(error)
          })

        const ctx = this
        event.map(async (event) => {
          const img = await toBase64(event)
          ctx.formProduct.imageSelected.push(img)
        })
      }
    },
    close() {
      this.dialog = false
      this.formProduct.name = ''
      this.formProduct.description = ''
      this.formProduct.image = []
      this.formProduct.imageSelected = []
      this.$refs.form.reset()
      this.files = []
    },
  },
}
</script>

<style></style>
