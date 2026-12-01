<template>
  <v-container>
    <v-toolbar color="primary" dark dense>
      <v-row>
        <v-col md="8">
          <v-toolbar-title>Mi Orden </v-toolbar-title>
        </v-col>
        <v-col>
          <v-chip :color="getColor(order.state)" label text-color="white">
            <v-icon left> mdi-label </v-icon>
            {{ order.state }}
          </v-chip></v-col
        >
      </v-row>
    </v-toolbar>

    <v-card>
      <h4 class="ml-4">Detalles del Cliente</h4>
      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="name"
            outlined
            readonly
            dense
            required
            label="Nombre"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="order.user.lastName"
            outlined
            readonly
            dense
            required
            label="Apellido"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="cedula"
            outlined
            readonly
            dense
            required
            label="Cedula"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="6">
          <v-text-field
            v-model="email"
            outlined
            readonly
            dense
            required
            label="Correo Electronico"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="6">
          <v-text-field
            v-model="phone"
            outlined
            readonly
            dense
            required
            label="Telefono"
          ></v-text-field>
        </v-col>
      </v-row>

      <h4 class="ml-4">Detalles del Productos</h4>

      <v-data-table
        :headers="headers"
        :items="products"
        class="elevation-1 ml-2 mr-2"
      >
      </v-data-table>

      <h4 class="ml-4">Detalles del Pago</h4>

      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-img
            v-if="imgPago === ''"
            lazy-src="https://picsum.photos/id/11/10/6"
            max-height="150"
            max-width="250"
            src="/COMPROBANTE.png"
          ></v-img>
          <v-img
            v-else
            contain
            lazy-src="https://picsum.photos/id/11/10/6"
            max-height="150"
            max-width="250"
            :src="imgPago"
          ></v-img>
          <v-dialog v-model="dialog" max-width="600px">
            <template #activator="{ on, attrs }">
              <v-btn
                color="green"
                dark
                class="mt-2 ml-8 text-capitalize"
                v-bind="attrs"
                v-on="on"
                >Subir Comprobante<v-icon right> mdi-plus </v-icon></v-btn
              >
            </template>
            <v-card>
              <v-toolbar color="primary" dark dense>
                <v-toolbar-title>Comprobante de pago</v-toolbar-title>
              </v-toolbar>
              <v-card-text>
                <v-file-input
                  class="mt-8"
                  color="deep-purple accent-4"
                  required
                  dense
                  outlined
                  accept="image/*"
                  label="Imagen del comprobante"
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
              </v-card-text>
              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="blue darken-1" text @click="dialog = false">
                  Cancelar
                </v-btn>
                <v-btn color="blue darken-1" dark @click="SubirComprobante()">
                  Guardar
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
        </v-col>
      </v-row>
      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="subtotal"
            outlined
            readonly
            dense
            required
            label="Sub Total"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="iva"
            outlined
            readonly
            dense
            required
            label="Iva"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="total"
            outlined
            readonly
            dense
            required
            label="Total"
          ></v-text-field>
        </v-col>
      </v-row>

      <h4 class="ml-4">Detalles del Envío</h4>
      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="shipment"
            outlined
            readonly
            dense
            required
            label="Tipo de envío"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="paymentType"
            outlined
            readonly
            dense
            required
            label="Tipo de pago"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="idOrder"
            outlined
            readonly
            dense
            required
            label="Numero de orden"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="date"
            outlined
            readonly
            dense
            required
            label="Fecha "
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="observation"
            outlined
            readonly
            dense
            required
            label="Observaciones"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="discount"
            outlined
            readonly
            dense
            required
            label="Descuento"
          ></v-text-field>
        </v-col>
      </v-row>

      <h4 class="ml-4">Detalles de la Ubicaciòn</h4>

      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="province"
            outlined
            readonly
            dense
            required
            label="Provincia"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="city"
            outlined
            readonly
            dense
            required
            label="Ciudad"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="sector_or_barrio"
            outlined
            readonly
            dense
            required
            label="Barrio / Sector"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="main_street"
            outlined
            readonly
            dense
            required
            label="Calle Principal"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="secondary_street"
            outlined
            readonly
            dense
            required
            label="Calle Secundaria"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="house_number_or_reference"
            outlined
            readonly
            dense
            required
            label="Referencia "
          ></v-text-field>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'distribuidor',
  middleware: ['auth', 'distribuidor'],

  async asyncData({ params, $axios }) {
    try {
      const order = await $axios.$get(`/order/getOneAdmin/${params.id}`)

      return {
        order: order.data,
      }
    } catch (error) {
      return {
        order: {},
      }
    }
  },

  data() {
    return {
      order: {},
      headers: [
        {
          text: 'ID',
          align: 'start',
          sortable: false,
          value: '_id',
        },

        { text: 'NOMBRE', value: 'name' },
        { text: 'CANTIDAD', value: 'cant' },
        { text: 'PRECIO', value: 'price' },
        { text: 'TOTAL $', value: 'total' },
      ],
      name: '',
      lastName: '',
      cedula: '',
      phone: '',
      email: '',
      products: [],
      total: 0,
      subtotal: 0,
      iva: 0,
      dialog: false,
      imgPago: '',
      imageSelected: null,
      city: '',
      province: '',
      main_street: '',
      secondary_street: '',
      sector_or_barrio: '',
      house_number_or_reference: '',
      shipment: '',
      paymentType: '',
      date: '',
      observation: '',
      discount: '',
    }
  },
  created() {
    this.name = this.order.user.name
    this.lastName = this.order.user.lastName
    this.cedula = this.order.user.cedula
    this.phone = this.order.user.phone
    this.email = this.order.user.email
    this.products = this.order.products
    this.total = this.order.totalOrder
    this.subtotal = this.order.subtotal
    this.iva = this.order.iva
    this.imgPago = this.order.paymentType.photo
    this.idOrder = this.order._id
    this.city = this.order.direction.city
    this.province = this.order.direction.provincie
    this.main_street = this.order.direction.main_street
    this.secondary_street = this.order.direction.secondary_street
    this.sector_or_barrio = this.order.direction.sector_or_barrio
    this.house_number_or_reference =
      this.order.direction.house_number_or_reference
    this.shipment = this.order.shipment.type
    this.paymentType = this.order.paymentType.type
    this.idOrder = this.order.idOrder
    this.date = this.order.date
    this.observation = this.order.observation
    this.discount = this.order.discount
  },
  methods: {
    getColor(state) {
      if (state === 'review') {
        return 'orange'
      }
      if (state === 'canceled') {
        return 'red'
      }
      if (state === 'rejected') {
        return 'red'
      }
      if (state === 'paid') {
        return 'green'
      }
      if (state === 'pending') {
        return 'blue'
      }
    },
    async SubirComprobante() {
      try {
        this.loading = true

        // Validate image selected update
        if (this.imageSelected != null) {
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.imageSelected,
            {
              folder: 'Order',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.imgPago = instanceResult.secure_url
        } else {
          this.imgPago = this.order.paymentType.photo
        }
        const Update = {
          photo: this.imgPago,
        }

        await this.$axios.$put(`/order/update/${this.order._id}`, Update)

        this.dialog = false
      } catch (error) {
        console.log(error)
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
        this.imageSelected = e.target.result
      }
      reader.readAsDataURL(event)
    },
  },
}
</script>

<style></style>
