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
                  <v-chip class="ma-2" color="pink" label text-color="white">
                    <v-icon left> mdi-label </v-icon>
                    {{ product.category.name }}
                  </v-chip>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Marca: &nbsp;</p>
                  <p>{{ product.brand }}</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Cantidad: &nbsp;</p>
                  <p>{{ product.cant }}</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Descripcion: &nbsp;</p>
                  <p>{{ product.description }}</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Precio: &nbsp;</p>
                  <p>{{ product.pricePvp }} $</p>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Incluye: &nbsp;</p>
                  <p>{{ product.include }}</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Precio Partner: &nbsp;</p>
                  <p>{{ product.pricePartnetValue.toFixed(2) }}$ &nbsp;</p>
                  <p class="font-weight-black">Porcentaje: &nbsp;</p>
                  <p>{{ product.pricePartnetPercentage.toFixed(2) }}%</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Precio Vip: &nbsp;</p>
                  <p>{{ product.priceVipValue.toFixed(2) }}$ &nbsp;</p>
                  <p class="font-weight-black">Porcentaje: &nbsp;</p>
                  <p>{{ product.priceVipPercentage.toFixed(2) }}%</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Especificaciones: &nbsp;</p>
                  <p v-html="product.specifications"></p>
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

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="blue"
                depressed
                class="white--text text-capitalize"
                v-bind="attrs"
                v-on="on"
                @click="loadDataForm(product), loadCategories(), loadBrands()"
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

      <v-card>
        <v-toolbar color="blue" dark dense flat>
          <v-toolbar-title class="body-1">Edición del Producto</v-toolbar-title>
        </v-toolbar>
        <v-card-text>
          <v-container>
            <v-form ref="form" v-model="valid" lazy-validation>
              <v-row>
                <v-col class="d-flex mt-2" cols="12" md="4">
                  <v-select
                    v-model="product.category"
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
                <v-col class="d-flex mt-2" cols="12" md="4">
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
                <v-col class="d-flex mt-2" cols="12" md="4">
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
                    type="number"
                    label="Porcentaje"
                    prefix="%"
                    @input="getValuePriceVip()"
                  ></v-text-field>
                </v-col>
              </v-row>
              <v-row>
                <v-col
                  v-for="(item, i) in product.image"
                  :key="i"
                  cols="12"
                  sm="3"
                  class="my-n2"
                >
                  <v-img
                    lazy-src="https://picsum.photos/id/11/10/6"
                    max-height="150"
                    max-width="250"
                    :src="item"
                  >
                    <v-btn
                      color="error"
                      fab
                      x-small
                      dark
                      @click="removeImageProduct(item, i)"
                    >
                      <v-icon>mdi-close-circle</v-icon>
                    </v-btn>
                  </v-img>
                </v-col>

                <v-col cols="12" class="my-n2">
                  <v-file-input
                    color="deep-purple accent-4"
                    required
                    dense
                    multiple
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

                <v-col cols="12" class="my-n2">
                  <h1 class="text-subtitle-1">Condiciones del producto Base</h1>
                  <client-only>
                    <VueEditor v-model="formProduct.specifications" />
                  </client-only>
                </v-col>

                <v-col cols="12">
                  <v-switch
                    v-model="formProduct.available"
                    :label="reversedMessage"
                  ></v-switch>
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
            >Editar Producto</v-btn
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
      const products = await $axios.$get(`/product/getOneAdmin/${params.id}`)
      return {
        product: products.data,
      }
    } catch (error) {
      return {
        product: {},
      }
    }
  },

  data: () => ({
    select: { name: '', _id: '' },
    dialog: false,
    search: '',
    valid: true,
    loading: false,
    cycle: false,
    items: [],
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
      (v) => !!v || 'Debe especificar lo que el prodcuto incluye',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    product: [],
    // data form
    categoryId: '',
    listCategories: [],
    productId: '',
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
      available: false,
    },
  }),
  computed: {
    reversedMessage() {
      // `this` points to the vm instance
      if (this.product.available) {
        return 'Activado'
      } else {
        return 'Desactivado'
      }
    },
  },
  methods: {
    // metodo volver a cargar elcomponente ua vez actualizado
    async getProduct() {
      try {
        const productData = await this.$axios.$get(
          `/product/getOneAdmin/${this.$route.params.id}`
        )
        this.product = productData.data
      } catch (error) {
        this.product = {}
      }
    },

    // metodo actualizar
    async updateProduct() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true
          // Validate image selected update
          if (this.formProduct.imageSelected.length > 0) {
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
          } else {
            this.formProduct.image = this.product.image
          }

          // create Object Update
          const productUpdate = {
            idCategory: this.product.category,
            name: this.formProduct.name,
            brand: this.formProduct.mark,
            cant: this.formProduct.cantd,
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
          await this.$axios.$put(
            `/product/update/${this.productId}`,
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

    // metodo cargar categorias

    async loadCategories() {
      try {
        const data = await this.$axios.$get(`/category/getAllAdmin/`)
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
    // metodo para cargar el formulario

    loadDataForm(product) {
      this.select = { name: product.category.name, _id: product.category._id }
      this.productId = product._id
      this.formProduct.name = product.name
      this.formProduct.mark = product.brand
      this.formProduct.cantd = product.cant
      this.formProduct.include = product.include
      this.formProduct.pricePvp = product.pricePvp
      this.formProduct.description = product.description
      this.formProduct.image = product.image
      this.formProduct.specifications = product.specifications
      this.formProduct.percentPricePartner = product.pricePartnetPercentage
      this.formProduct.pricePartner = product.pricePartnetValue
      this.formProduct.percentPriceVip = product.priceVipPercentage
      this.formProduct.priceVip = product.priceVipValue
      this.formProduct.available = product.available
    },

    //  metodo limpiar campos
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
      this.formProduct.image = []
      this.formProduct.selectImage = []
    },

    //  metodo eliminar producto

    deleteProduct(product) {
      this.$swal({
        title: `¿Eliminar el producto : ${product.name} ?`,
        text: 'Esta acción eliminara definitivamente el produto seleccionado',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/product/delete/${product._id}`)

            this.$router.back()
            this.$swal('Eliminado!', `Producto eliminado`, 'success')
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },

    //  metodos de imagenes cargar a la base y obtener la url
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
    to() {
      this.$router.back()
    },
    // metodo para obtener el porcentaje del precio parther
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

    getColor(state) {
      if (state) return 'green accent-5'
      else return 'red accent-3'
    },

    getText(text) {
      if (text) {
        return 'Habilitada'
      } else return 'Desactivada'
    },
    removeImageProduct(item, i) {
      // remove item from array

      this.product.image.splice(i, 1)
    },
  },
}
</script>

<style></style>
