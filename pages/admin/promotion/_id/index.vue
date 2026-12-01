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
              >Detalles de la Promoción</v-toolbar-title
            >
          </v-toolbar>
          <v-container>
            <v-row>
              <v-col cols="4">
                <v-img
                  lazy-src="https://picsum.photos/id/11/10/6"
                  max-height="100%"
                  max-width="250"
                  contain
                  :src="promotion.image"
                ></v-img>
              </v-col>
              <v-col cols="8">
                <v-row>
                  <h1>{{ promotion.name }}</h1>
                </v-row>
                <v-row>
                  <p class="font-weight-black">Descripción: &nbsp;</p>
                  <p>{{ promotion.description }}</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Inicio Promoción: &nbsp;</p>
                  <p>{{ promotion.timeStart.substr(0, 10) }}&nbsp;</p>
                  <p class="font-weight-black">&nbsp; Fin Promoción: &nbsp;</p>
                  <p>{{ promotion.timeFinish.substr(0, 10) }}</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">Tipo de Promoción: &nbsp;</p>
                  <p>{{ promotion.typePromotion }}&nbsp;</p>
                  <p class="font-weight-black">&nbsp; Valor: &nbsp;</p>
                  <p>{{ promotion.value }}</p>
                </v-row>

                <v-row>
                  <p class="font-weight-black">
                    La Promoción aplica al producto : &nbsp;
                  </p>
                  <p>{{ promotion.product.name }}&nbsp;</p>
                </v-row>

                <v-row>
                  <p>
                    Estado:
                    <v-chip :color="getColor(promotion.state)" dark>{{
                      getText(promotion.state)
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
                @click="loadDataForm(promotion), loadProduct()"
              >
                Editar
              </v-btn>
              <v-btn
                color="red"
                depress
                class="white--text text-capitalize"
                @click="deletepromotion(promotion)"
              >
                Eliminar
              </v-btn>
            </v-card-actions>
          </v-container>
        </v-card>
      </template>
      <v-card>
        <v-toolbar color="blue" dark dense flat>
          <v-toolbar-title class="body-1"
            >Detalles del promoción</v-toolbar-title
          >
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
                    label="Producto"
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
                    label="Desripcion de la promoción"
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
                <v-col>
                  <v-switch
                    v-if="switch1 == true"
                    v-model="switch1"
                    inset
                    color="success"
                    :label="`Estado : Habilitada`"
                  ></v-switch>

                  <v-switch
                    v-if="switch1 == false"
                    v-model="switch1"
                    inset
                    :label="`Estado : Inabilitada`"
                  ></v-switch>
                </v-col>

                <v-col cols="10">
                  <v-img
                    lazy-src="https://picsum.photos/id/11/10/6"
                    max-height="150"
                    max-width="250"
                    :src="formPromotion.image"
                  ></v-img>
                  <v-file-input
                    color="deep-purple accent-4"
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
                        {{ files.length - 2 }} File(s)
                      </span>
                    </template>
                  </v-file-input>
                </v-col>
              </v-row>
            </v-form>
          </v-container>
          <small>*Campos obligatorios</small>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="blue darken-1" text @click="dialog = false">
            Cancelar
          </v-btn>
          <v-btn
            color="blue darken-1 white--text text-capitalize"
            :loading="loading"
            @click="updatepromotion()"
          >
            Actualizar promotion
          </v-btn>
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
      const promotion = await $axios.$get(`/promotion/getOneAdmin/${params.id}`)
      return {
        promotion: promotion.data,
      }
    } catch (error) {
      return {
        promotion: {},
      }
    }
  },

  data() {
    return {
      valid: true,
      loading: false,
      dialog: false,
      switch1: false,
      listProduct: [],
      values: '',
      formPromotion: {
        idpromotion: '',
        name: '',
        decription: '',
        expireDate: new Date().toISOString().substr(0, 10),
        startDate: new Date().toISOString().substr(0, 10),
        image: '',
        typePromotion: '',
        value: '',
        imageSelected: null,
      },

      items: ['percentage', 'value'],
      // rules
      nameRules: [
        (v) => !!v || 'El nombre de la promoción es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
      descriptionRules: [
        (v) => !!v || 'La descripcion de la promoción es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
      rulesImage: [
        (value) => !!value || 'La imagen es requerida',
        (value) =>
          !value ||
          value.size < 2000000 ||
          'El tamaño máximo de la imagen es de 2 MB!',
      ],

      menuDate: false,
      menuStartDate: false,
    }
  },

  methods: {
    // Cargar productos para ser editados
    async loadProduct() {
      try {
        const data = await this.$axios.$get(`/product/getAllAdmin/`)
        this.listProduct = data.data
      } catch (error) {
        this.listProduct = []
      }
    },
    // metodo de editar

    async updatepromotion() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true
          // Validate image selected update
          if (this.imageSelected != null) {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.imageSelected,
              {
                folder: 'promotion',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.image = instanceResult.secure_url
          } else {
            this.image = this.promotion.image
          }

          // create Object Update
          const promotionUpdate = {
            name: this.formPromotion.name,
            state: this.switch1,
            image: this.image,
            timeFinish: this.formPromotion.expireDate,
            timeStart: this.formPromotion.startDate,
            description: this.formPromotion.description,
            typePromotion: this.formPromotion.typePromotion,
            value: this.formPromotion.value,
            idProduct: this.values,
          }

          await this.$axios.$put(
            `/promotion/update/${this.formPromotion.idpromotion}`,
            promotionUpdate
          )

          this.loading = false
          this.close()
          this.getpromotion()
          this.$swal(
            'Actualizada!',
            `La promoción se  actualizado correctamente`,
            'success'
          )
        } catch (error) {
          this.loading = false
          this.close()
          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'Error al actualizar la promoción',
            text: 'Por favor intentelo nuevamente',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },

    // volver a obtener el afiliado

    async getpromotion() {
      try {
        const promotionData = await this.$axios.$get(
          `/promotion/getOneAdmin/${this.$route.params.id}`
        )
        this.promotion = promotionData.data
        this.formPromotion.idpromotion = this.promotion._id
        this.formPromotion.name = this.promotion.name
        this.formPromotion.description = this.promotion.description
        this.formPromotion.startDate = this.promotion.timeStart
        this.formPromotion.expireDate = this.promotion.timeFinish
        this.values = this.promotion.product
        this.switch1 = this.promotion.state
      } catch (error) {
        this.promotion = {}
      }
    },

    close() {
      this.dialog = false

      this.switch1 = false
    },
    // cargar formulario para ser editado

    loadDataForm(promotion) {
      this.values = { name: promotion.product.name, _id: promotion.product._id }
      this.formPromotion.idpromotion = promotion._id
      this.formPromotion.name = promotion.name
      this.formPromotion.description = promotion.description
      this.formPromotion.startDate = promotion.timeStart.substr(0, 10)
      this.formPromotion.expireDate = promotion.timeFinish.substr(0, 10)
      this.formPromotion.typePromotion = promotion.typePromotion
      this.formPromotion.value = promotion.value
      this.formPromotion.image = promotion.image
      this.switch1 = promotion.state
    },

    to() {
      this.$router.back()
    },

    // selector de imagenes

    selectFile(event) {
      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.imageSelected = e.target.result
      }
      if (event) {
        reader.readAsDataURL(event)
      }
    },

    // eliminar un afiliado

    deletepromotion(promotion) {
      this.$swal({
        title: `¿Eliminar la promoción: ${promotion.name} ?`,
        text: 'Esta acción eliminar definitivamente la promoción  seleccionada',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/promotion/delete/${promotion._id}`)

            this.$router.back()
            this.$swal('Eliminada!', `Promoción eliminada`, 'success')
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },

    // obtener el estado del afiliado

    getColor(state) {
      if (state) return 'green accent-5'
      else return 'red accent-3'
    },
    getText(text) {
      if (text) {
        return 'Habilitado'
      } else return 'Inabilitado'
    },
  },
}
</script>

<style></style>
