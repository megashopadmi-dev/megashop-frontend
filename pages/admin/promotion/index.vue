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
      <h3 class="">Mis Promociones</h3>
      <v-spacer></v-spacer>

      <v-dialog v-model="dialog" max-width="800px" persistent>
        <template #activator="{ on, attrs }">
          <v-btn
            color="primary"
            dark
            class="mb-2 text-capitalize"
            v-bind="attrs"
            v-on="on"
            @click="loadProduct()"
            >Nueva Promoción<v-icon right> mdi-plus </v-icon></v-btn
          >
        </template>
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1">Nueva Promoción</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12">
                    <v-autocomplete
                      v-model="values"
                      :items="listProduct"
                      item-text="name"
                      item-value="_id"
                      outlined
                      dense
                      chips
                      small-chips
                      label="Productos"
                    ></v-autocomplete>
                  </v-col>
                  <v-col cols="12" class="">
                    <v-text-field
                      v-model="formPromotion.name"
                      :rules="nameRules"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Nombre de la promoción"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" class="">
                    <v-text-field
                      v-model="formPromotion.description"
                      :rules="descriptionRules"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Desripción de la promoción"
                    ></v-text-field>
                  </v-col>

                  <v-col cols="12" md="6" class="my-n2">
                    <v-menu
                      ref="menuStartDate"
                      v-model="menuStartDate"
                      :close-on-content-click="false"
                      :return-value.sync="formPromotion.startDate"
                      transition="scale-transition"
                      offset-y
                      min-width="auto"
                    >
                      <template #activator="{ on, attrs }">
                        <v-text-field
                          v-model="formPromotion.startDate"
                          label="Fecha de Inicio de la promoción"
                          prepend-icon="mdi-calendar"
                          readonly
                          outlined
                          dense
                          v-bind="attrs"
                          v-on="on"
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        v-model="formPromotion.startDate"
                        no-title
                        scrollable
                      >
                        <v-spacer></v-spacer>
                        <v-btn
                          text
                          color="primary"
                          @click="menuStartDate = false"
                        >
                          Cancelar
                        </v-btn>
                        <v-btn
                          text
                          color="primary"
                          @click="
                            $refs.menuStartDate.save(formPromotion.startDate)
                          "
                        >
                          Aceptar
                        </v-btn>
                      </v-date-picker>
                    </v-menu>
                  </v-col>

                  <v-col cols="12" md="6" class="my-n2">
                    <v-menu
                      ref="menuDate"
                      v-model="menuDate"
                      :close-on-content-click="false"
                      :return-value.sync="formPromotion.expireDate"
                      transition="scale-transition"
                      offset-y
                      min-width="auto"
                    >
                      <template #activator="{ on, attrs }">
                        <v-text-field
                          v-model="formPromotion.expireDate"
                          label="Fecha de Expiración"
                          prepend-icon="mdi-calendar"
                          readonly
                          outlined
                          dense
                          v-bind="attrs"
                          v-on="on"
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        v-model="formPromotion.expireDate"
                        no-title
                        scrollable
                      >
                        <v-spacer></v-spacer>
                        <v-btn text color="primary" @click="menuDate = false">
                          Cancelar
                        </v-btn>
                        <v-btn
                          text
                          color="primary"
                          @click="$refs.menuDate.save(formPromotion.expireDate)"
                        >
                          Aceptar
                        </v-btn>
                      </v-date-picker>
                    </v-menu>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select
                      v-model="formPromotion.typePromotion"
                      :items="items"
                      label="Tipo de promoción"
                      dense
                      outlined
                    ></v-select>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formPromotion.value"
                      type="number"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Valor"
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
                      label="Imagen de la promoción"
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
              @click="close()"
              >Cancelar</v-btn
            >
            <v-btn
              color="blue darken-1"
              depressed
              class="text-capitalize white--text"
              :disabled="!valid"
              :loading="loading"
              @click="newPromotion()"
              >Crear Promoción</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-row v-if="promotions.length > 0">
      <v-col
        v-for="item in promotions"
        :key="item._id"
        cols="12"
        xs="6"
        sm="4"
        md="3"
      >
        <v-card class="mx-auto" max-width="344">
          <v-img :src="item.image" height="100px" contain></v-img>

          <v-card-title> {{ item.name }}</v-card-title>

          <v-card-text class="text--primary">
            <p>Inicio: {{ item.timeFinish }}</p>

            <p>Finaliza: {{ item.timeStart }}</p>
          </v-card-text>
          <v-card-actions>
            <v-btn
              color="orange"
              class="text-capitalize"
              text
              @click="detailPromotion(item)"
            >
              Detalles
            </v-btn>
            <v-btn
              color="red"
              class="text-capitalize white--text"
              depressed
              @click="deletePromotion(item)"
            >
              Eliminar
            </v-btn>
          </v-card-actions>
        </v-card>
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
      const promotions = await $axios.$get(`/promotion/getAllAdmin`)

      return {
        promotions: promotions.data,
      }
    } catch (error) {
      return {
        promotions: [],
      }
    }
  },
  data: () => ({
    dialog: false,
    valid: true,
    show: false,
    loading: false,
    listProduct: [],
    items: ['percentage', 'value'],
    values: '',
    // Rules
    nameRules: [
      (v) => !!v || 'El nombre de la promoción es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripcion de la promoción es requerida',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    // Form Promotion

    formPromotion: {
      name: '',
      decription: '',
      expireDate: new Date().toISOString().substr(0, 10),
      startDate: new Date().toISOString().substr(0, 10),
      image: '',
      typePromotion: '',
      value: '',
      imageSelected: null,
    },
    menuDate: false,
    menuStartDate: false,
  }),
  methods: {
    // cargar detalles de la promo

    detailPromotion(item) {
      this.$router.push({
        path: `/admin/promotion/${item._id}`,
      })
    },

    // cargar productos en stock

    async loadProduct() {
      try {
        const data = await this.$axios.$get(`/product/getAllAdmin/`)
        this.listProduct = data.data
      } catch (error) {
        this.listProduct = []
      }
    },

    to() {
      // Vuelve a la página anterior; si se abrió directo, va al inicio
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/admin')
    },
    async newPromotion() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formPromotion.imageSelected,
            {
              folder: 'promotions',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formPromotion.image = instanceResult.secure_url

          const promotionData = {
            name: this.formPromotion.name,
            description: this.formPromotion.description,
            timeFinish: this.formPromotion.expireDate,
            timeStart: this.formPromotion.startDate,
            product: this.values,
            typePromotion: this.formPromotion.typePromotion,
            value: this.formPromotion.value,
            image: this.formPromotion.image,
          }
          await this.$axios.$post(`/promotion/create`, promotionData)

          this.$swal({
            icon: 'success',
            title: 'Promoción Agregada',
            text: 'La promocióm se agrego correctamente',
          })
          this.loading = false
          this.close()
          this.getPromotions()
        }
      } catch (error) {
        this.loading = false

        this.$swal({
          icon: 'error',
          title: 'Error al agregar promoción',
          text: 'Por favor verifique todos los campos e intentelo nuevamente',
        })
      }
    },
    close() {
      this.dialog = false
      this.formPromotion.name = ''
      this.formPromotion.description = ''
      this.formPromotion.expireDate = new Date().toISOString()
      this.formPromotion.image = ''
      this.formPromotion.imageSelected = null
    },
    async getPromotions() {
      try {
        const promotions = await this.$axios.$get(`/promotion/getAllAdmin`)
        this.promotions = promotions.data
      } catch (error) {
        this.promotions = []
      }
    },
    deletePromotion(promotion) {
      this.$swal({
        title: `¿Eliminar promoción: ${promotion.name} ?`,
        text: 'Esta acción eliminar definitivamente la promoción',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/promotion/delete/${promotion._id}`)

            this.$swal('Eliminada!', `Promoción elimina`, 'success')
            this.getPromotions()
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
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
        this.formPromotion.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },
  },
}
</script>

<style></style>
