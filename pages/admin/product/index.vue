<template>
  <v-container>
    <v-card>
      <v-toolbar color="blue" dark dense flat>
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
          @keyup="searchProduct()"
        ></v-text-field>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="products"
        sort-by="name"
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
                  @click="loadCategories(), loadBrands()"
                  >Nuevo Producto</v-btn
                >
              </template>
              <v-card>
                <v-toolbar color="blue" dark dense flat>
                  <v-toolbar-title class="body-1"
                    >Nuevo Producto</v-toolbar-title
                  >
                </v-toolbar>
                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <v-row class="mt-4">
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

                        <v-col class="d-flex my-n2" cols="12" md="4">
                          <v-select
                            v-model="formProduct.mark"
                            dense
                            :items="listBrands"
                            label="Marca del Producto"
                            item-text="name"
                            item-value="name"
                            required
                            :rules="[(v) => !!v || 'Seleccione una marca']"
                            outlined
                          ></v-select>
                        </v-col>
                        <v-col class="d-flex my-n2" cols="12" md="4">
                          <v-text-field
                            v-model="formProduct.cantd"
                            counter="4"
                            type="number"
                            outlined
                            dense
                            required
                            label="Cantidad"
                          ></v-text-field>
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

                      <h3>Precio PVP</h3>
                      <v-row class="mt-1">
                        <v-col cols="12" md="4">
                          <v-text-field
                            v-model="formProduct.pricePvp"
                            outlined
                            dense
                            required
                            type="number"
                            label="Precio"
                            prefix="$"
                            @input="
                              getPercentPriceVip(),
                                getPercentPricePartner(),
                                getValuePricePartner(),
                                getValuePriceVip()
                            "
                          ></v-text-field>
                        </v-col>
                      </v-row>

                      <h3>Precio Partner</h3>

                      <v-row class="mt-1">
                        <v-col cols="12" md="4">
                          <v-text-field
                            v-model="formProduct.pricePartner"
                            outlined
                            dense
                            required
                            :disabled="disabledPrice()"
                            type="number"
                            label="Valor"
                            prefix="$"
                            @input="getPercentPricePartner()"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="12" md="4">
                          <v-text-field
                            v-model="formProduct.percentPricePartner"
                            outlined
                            dense
                            :disabled="disabledPrice()"
                            required
                            type="number"
                            label="Porcentaje"
                            prefix="%"
                            @input="getValuePricePartner()"
                          ></v-text-field>
                        </v-col>
                      </v-row>

                      <h3>Precio VIP</h3>
                      <v-row class="mt-1">
                        <v-col cols="12" md="4">
                          <v-text-field
                            v-model="formProduct.priceVip"
                            outlined
                            dense
                            required
                            :disabled="disabledPrice()"
                            type="number"
                            label="Valor"
                            prefix="$"
                            @input="getPercentPriceVip()"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="12" md="4">
                          <v-text-field
                            v-model="formProduct.percentPriceVip"
                            outlined
                            dense
                            required
                            :disabled="disabledPrice()"
                            type="number"
                            label="Porcentaje"
                            prefix="%"
                            @input="getValuePriceVip()"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col cols="12" class="my-n2">
                          <v-file-input
                            multiple
                            color="deep-purple accent-4"
                            required
                            dense
                            outlined
                            accept="image/*"
                            label="Imagenes del Producto"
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

                        <v-col cols="12" class="my-n2">
                          <h1 class="text-subtitle-1">
                            Condiciones del producto Base
                          </h1>
                          <client-only>
                            <VueEditor v-model="formProduct.specifications" />
                          </client-only>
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
          <v-icon small @click="detailProduct(item)"> mdi-eye </v-icon>
          <v-icon small @click="deleteProduct(item)"> mdi-delete </v-icon>
        </template>
      </v-data-table>
      <v-pagination
        v-model="pagination.page"
        :length="pagination.totalPages"
        total-visible="7"
        @input="handlePageChange"
      ></v-pagination>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const products = await $axios.$get(`/product/getAll`)
      const pagination = {
        totalDocs: products.data.totalDocs,
        limit: products.data.limit,
        totalPages: products.data.totalPages,
        page: products.data.page,
        pagingCounter: products.data.pagingCounter,
        hasPrevPage: products.data.hasPrevPage,
        hasNextPage: products.data.hasNextPage,
        nextPage: products.data.nextPage,
        prevPage: products.data.prevPage,
      }

      return {
        products: products.data.products,
        pagination,
      }
    } catch (error) {
      return {
        products: [],
        pagination: {},
      }
    }
  },
  data: () => ({
    dialog: false,
    search: '',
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
      { text: 'Precio', value: 'pricePvp' },
      { text: 'Categoria', value: 'category.name' },
      { text: 'Estado', value: 'available' },
      { text: 'Actions', value: 'actions', sortable: false },
    ],
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    markRules: [
      (v) => !!v || 'El nombre de la marca del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripción del producto es requerido',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],

    includeRules: [
      (v) => !!v || 'Debe especificar lo que el producto incluye',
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
    listBrands: [],

    // Form product
    formProduct: {
      name: '',
      mark: '',
      cantd: 0,
      description: '',
      include: '',
      pricePvp: 0.0,
      pricePartner: 0.0,
      percentPricePartner: 0,
      priceVip: 0.0,
      percentPriceVip: 0,
      specifications: '',
      image: [],
      imageSelected: [],
    },
  }),

  methods: {
    disabledPrice() {
      if (!this.formProduct.pricePvp) {
        this.formProduct.pricePartner = 0
        this.formProduct.percentPricePartner = 0
        this.formProduct.percentPriceVip = 0
        this.formProduct.priceVip = 0
        return true
      }
    },

    getColor(state) {
      if (state) return 'teal accent-3'
      else return 'red accent-3'
    },
    getText(text) {
      if (text) {
        return 'Activo'
      } else return 'Inactivo'
    },
    detailProduct(item) {
      this.$router.push({
        path: `/admin/product/product_detail/${item._id}`,
      })
    },
    deleteProduct(product) {
      this.$swal({
        title: `¿Eliminar product: ${product.name} ?`,
        text: 'Esta acción eliminar definitivamente el producto',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/product/delete/${product._id}`)

            this.$swal('Eliminada!', `Producto elimino`, 'success')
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
    async loadBrands() {
      try {
        const data = await this.$axios.$get(`/brand/getAll`)
        this.listBrands = data.data
      } catch (error) {
        this.listBrands = []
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
                folder: 'products',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.formProduct.image.push(instanceResult.secure_url)
          }
          const variables = {
            category: this.categoryId,

            name: this.formProduct.name,
            cant: this.formProduct.cantd,
            brand: this.formProduct.mark,
            description: this.formProduct.description,
            image: this.formProduct.image,
            pricePvp: parseFloat(this.formProduct.pricePvp),
            pricePartnetValue: parseFloat(this.formProduct.pricePartner),
            pricePartnetPercentage: parseFloat(
              this.formProduct.percentPricePartner
            ),
            priceVipValue: parseFloat(this.formProduct.priceVip),
            priceVipPercentage: parseFloat(this.formProduct.percentPriceVip),
            include: this.formProduct.include,
            specifications: this.formProduct.specifications,
          }
          await this.$axios.$post(`/product/create/`, variables)
          this.$swal({
            icon: 'success',
            title: 'Producto Agregado',
            text: 'El producto se agrego correctamente',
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
      this.categoryId = ''
      this.formProduct.name = ''
      this.formProduct.description = ''
      this.formProduct.include = ''
      this.formProduct.pricePvp = 0.0
      this.formProduct.pricePartner = 0.0
      this.formProduct.percentPricePartner = 0
      this.formProduct.priceVip = 0.0
      this.formProduct.percentPriceVip = 0
      this.formProduct.specifications = ''
      this.formProduct.image = ''
      this.formProduct.imageSelected = []
      this.formProduct.mark = ''
      this.formProduct.cantd = 0
    },
    getPercentPricePartner() {
      const valuePercent =
        (this.formProduct.pricePartner * 100) / this.formProduct.pricePvp

      this.formProduct.percentPricePartner = 100 - valuePercent
    },
    getValuePricePartner() {
      const valuePercent =
        (this.formProduct.percentPricePartner * this.formProduct.pricePvp) / 100

      this.formProduct.pricePartner = this.formProduct.pricePvp - valuePercent
    },
    getPercentPriceVip() {
      const valuePercent =
        (this.formProduct.priceVip * 100) / this.formProduct.pricePvp

      this.formProduct.percentPriceVip = 100 - valuePercent
    },
    getValuePriceVip() {
      const valuePercent =
        (this.formProduct.percentPriceVip * this.formProduct.pricePvp) / 100

      this.formProduct.priceVip = this.formProduct.pricePvp - valuePercent
    },
    handlePageChange(page) {
      if (this.search === '') {
        this.pagination.page = page
        this.getProducts()
      } else {
        this.pagination.page = 1
        this.searchProduct()
      }
    },

    async getProducts() {
      try {
        const products = await this.$axios.$get(`/product/getAll`, {
          params: {
            page: this.pagination.page,
          },
        })
        const pagination = {
          totalDocs: products.data.totalDocs,
          limit: products.data.limit,
          totalPages: products.data.totalPages,
          page: products.data.page,
          pagingCounter: products.data.pagingCounter,
          hasPrevPage: products.data.hasPrevPage,
          hasNextPage: products.data.hasNextPage,
          nextPage: products.data.nextPage,
          prevPage: products.data.prevPage,
        }

        this.products = products.data.products
        this.pagination = pagination
      } catch (error) {
        this.products = []
      }
    },

    async searchProduct() {
      try {
        if (this.search.length >= 3) {
          const dataQuery = await this.$axios.$get(
            `/product/searchProductAdmin/${this.search}`,
            {
              params: {
                page: this.pagination.page,
              },
            }
          )

          const pagination = {
            totalDocs: dataQuery.data.totalDocs,
            limit: dataQuery.data.limit,
            totalPages: dataQuery.data.totalPages,
            page: dataQuery.data.page,
            pagingCounter: dataQuery.data.pagingCounter,
            hasPrevPage: dataQuery.data.hasPrevPage,
            hasNextPage: dataQuery.data.hasNextPage,
            nextPage: dataQuery.data.nextPage,
            prevPage: dataQuery.data.prevPage,
          }
          this.pagination = pagination

          this.products = dataQuery.data.products
        }
      } catch (error) {
        console.log(error)
      }
    },
  },
}
</script>

<style></style>
