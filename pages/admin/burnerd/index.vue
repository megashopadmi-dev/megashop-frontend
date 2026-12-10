<template>
  <v-container>
    <v-card>
      <v-toolbar color="blue" dark dense flat>
        <v-toolbar-title>Mis Burned</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn small light depressed class="text-none font-weight-bold" nuxt to="/admin/burnerd/solicitudes">
          <v-icon left small>mdi-inbox-arrow-down-outline</v-icon>
          Solicitudes de venta
        </v-btn>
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
      <v-data-table
        :headers="headers"
        :items="burned"
        sort-by="name"
        :search="search"
        class="elevation-1"
      >
        <template #top>
          <v-toolbar flat color="white">
            <v-toolbar-title>Listado de Burned</v-toolbar-title>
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
                  @click="loadCategories()"
                  >Nuevo Burned</v-btn
                >
              </template>
              <v-card>
                <v-toolbar color="blue" dark dense flat>
                  <v-toolbar-title class="body-1">Nuevo Burned</v-toolbar-title>
                </v-toolbar>
                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <v-row>
                        <v-col class="d-flex my-n2" cols="12" md="4">
                          <v-select
                            v-model="categoryId"
                            dense
                            :items="category"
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
                            label="Teléfono"
                            outlined
                            dense
                            required
                            prefix="+593"
                            maxlength="9"
                            counter
                            :rules="phoneRules"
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

                      <v-row class="mt-1">
                        <v-col cols="12" md="6">
                          <h3 class="my-4">Precio</h3>
                          <v-text-field
                            v-model="formProduct.pricePvp"
                            outlined
                            dense
                            required
                            type="number"
                            label="Valor"
                            prefix="$"
                            :rules="priceRules"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="12" md="6">
                          <h3 class="my-4">Tiempo de Uso</h3>
                          <v-text-field
                            v-model="formProduct.usageTime"
                            outlined
                            dense
                            required
                            label="Tiempo de Uso"
                            :rules="usageTimeRules"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col cols="12" class="my-n2">
                          <v-file-input
                            color="deep-purple accent-4"
                            :rules="rulesImage"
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
                    @click="newBurned()"
                    >Crear Burned</v-btn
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
          <v-icon small @click="detailBurner(item)"> mdi-eye </v-icon>
          <v-icon small @click="deleteBurned(item)"> mdi-delete </v-icon>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const burned = await $axios.$get(`/burned/getAllAdmin`)
      return {
        burned: burned.data,
      }
    } catch (error) {
      return {
        burned: [],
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
      { text: 'Precio', value: 'price' },
      { text: 'Funcional', value: 'stateFunctional' },
      { text: 'Fisico', value: 'stateFisico' },
      { text: 'Estado', value: 'available' },
      { text: 'Actions', value: 'actions', sortable: false },
    ],
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    usageTimeRules: [
      (v) => !!v || 'El tiempo de uso del producto es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    rules: [(v) => v >= 1 || 'Estado Requerido'],
    whatsappRules: [
      (v) => !!v || 'El numero de WhatsApp es requerido',
      (v) => (v && v.length <= 10) || 'El tamaño máximo es de 10 caracteres',
    ],
    priceRules: [
      (v) => v >= 0 || 'El Precio del producto es requerido',
      (v) => (v && v.length <= 10) || 'El tamaño máximo es de 10 caracteres',
    ],
    phoneRules: [
      (v) => !!v || 'El campo teléfono es requerido',
      (v) =>
        (v && v.length === 9) || 'El campo telefono debe tener 9 caracteres',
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
    // data form
    categoryId: '',
    category: [],

    // Form product
    formProduct: {
      name: '',
      description: '',
      include: '',
      pricePvp: 0.0,
      whatsapp: '',
      usageTime: '',
      stateFuntional: '',
      statephysical: '',
      image: '',
      imageSelected: null,
    },

    // List Burnerd
    burned: [],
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
    detailBurner(burned) {
      this.$router.push({
        path: `/admin/burnerd/${burned._id}`,
      })
    },
    async loadCategories() {
      try {
        const category = await this.$axios.$get(`/category/getAll`)

        this.category = category.data
      } catch (error) {
        this.category = []
      }
    },
    async newBurned() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formProduct.imageSelected,

            {
              folder: 'burner',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formProduct.image = instanceResult.secure_url

          const burnedData = {
            category: this.categoryId,
            name: this.formProduct.name,
            description: this.formProduct.description,
            image: this.formProduct.image,
            price: this.formProduct.pricePvp,
            include: this.formProduct.include,
            whatsapp: this.formProduct.whatsapp,
            stateFunctional: this.formProduct.stateFuntional,
            stateFisico: this.formProduct.statephysical,
            usageTime: this.formProduct.usageTime,
          }

          await this.$axios.$post(`/burned/create`, burnedData)

          this.$swal({
            icon: 'success',
            title: 'Burned Agregado',
            text: 'El burned se agrego correctamente',
          })
          this.loading = false
          this.close()
          this.getBurned()
        }
      } catch (error) {
        this.loading = false
        this.$swal({
          icon: 'error',
          title: 'Error al agregar Burned',
          text: 'Por favor verifique todos los campos e intentelo nuevamente',
        })
      }
    },
    async getBurned() {
      try {
        const products = await this.$axios.$get(`/burned/getAll`)
        this.burned = products.data
      } catch (error) {
        this.burned = []
      }
    },
    deleteBurned(burned) {
      this.$swal({
        title: `¿Eliminar Burned: ${burned.name}?`,
        text: 'Esta acción eliminar definitivamente al burned seleccionado',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
        cancelButtonText: 'Cancelar',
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
      // Reference to the DOM input element

      // Ensure that you have a file before attempting to read it
      if (event != null) {
        // create a new FileReader to read this image and convert to base64 format
        const reader = new FileReader()
        // Define a callback function to run, when FileReader finishes its job
        reader.onload = (e) => {
          // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
          // Read image as base64 and set to imageData
          this.formProduct.imageSelected = e.target.result
        }

        reader.readAsDataURL(event)
      }
    },
    close() {
      this.dialog = false
      this.categoryId = ''
      this.formProduct.name = ''
      this.formProduct.description = ''
      this.formProduct.include = ''
      this.formProduct.pricePvp = 0.0
      this.formProduct.specifications = ''
      this.formProduct.image = ''
      this.formProduct.imageSelected = null
    },
  },
}
</script>

<style></style>
