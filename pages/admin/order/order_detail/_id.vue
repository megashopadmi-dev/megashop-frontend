<template>
  <v-container>
    <v-toolbar color="primary" dark dense>
      <v-row>
        <v-col md="4">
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
        </v-col>
        <v-col md="4">
          <v-toolbar-title>Mi Orden </v-toolbar-title>
        </v-col>

        <v-col md="4">
          <v-btn
            class="d-flex justify-end"
            :disabled="false"
            :color="getColor(order.state)"
            @click="dialog = true"
            >{{ getText(order.state) }}</v-btn
          ></v-col
        >
      </v-row>
    </v-toolbar>
    <v-dialog v-model="dialog" max-width="600px">
      <v-toolbar color="primary" dark dense>
        <v-toolbar-title>Estado de la Orden </v-toolbar-title>
      </v-toolbar>
      <v-card>
        <v-row>
          <v-col cols="12" class="ml-8">
            <v-radio-group v-model="dialogm1" column>
              <v-radio
                label="Aceptada"
                value="paid"
                :disabled="valueState()"
              ></v-radio>
              <v-radio
                label="Revisiòn"
                :disabled="valueState()"
                value="review"
              ></v-radio>
              <v-radio
                label="Pendiente"
                :disabled="valueState()"
                value="pending"
              ></v-radio>
              <v-radio
                label="Cancelada"
                :disabled="valueState()"
                value="canceled"
              ></v-radio>
              <v-radio
                label="Rechazada"
                :disabled="valueState()"
                value="rejected"
              ></v-radio>
            </v-radio-group>
          </v-col>

          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="blue darken-1" text @click="dialog = false">
              Cancelar
            </v-btn>
            <v-btn
              color="blue darken-1"
              text
              :disabled="valueState()"
              @click="editState(dialogm1)"
            >
              Guardar
            </v-btn>
          </v-card-actions>
        </v-row>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialog2" max-width="600">
      <img :src="imgPago" />
    </v-dialog>

    <v-card>
      <h4 class="ml-4">Detalles de la Orden</h4>

      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="date"
            outlined
            readonly
            dense
            required
            label="Fecha de creación"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="id"
            readonly
            outlined
            dense
            required
            label="Código de la orden"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="observation"
            outlined
            readonly
            dense
            required
            label="Observación"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="6">
          <v-text-field
            :value="getTypeDelivery(shipment)"
            outlined
            readonly
            dense
            required
            label="Tipo de envío"
          ></v-text-field>
        </v-col>
      </v-row>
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
            v-model="lastName"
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
            @click="dialog2 = true"
          ></v-img>
        </v-col>
      </v-row>
      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="subtotal"
            outlined
            dense
            readonly
            required
            label="Sub Total"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="iva"
            outlined
            dense
            readonly
            required
            label="Iva"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="total"
            outlined
            dense
            readonly
            required
            label="Total"
          ></v-text-field>
        </v-col>
      </v-row>

      <h4 class="ml-4">Detalles de la Ubicaciòn</h4>

      <v-row class="ml-4 mt-2 mr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="province"
            outlined
            dense
            readonly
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
            dense
            readonly
            required
            label="Barrio / Sector"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="main_street"
            outlined
            dense
            readonly
            required
            label="Calle Principal"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="secondary_street"
            outlined
            dense
            readonly
            required
            label="Calle Secundaria"
          ></v-text-field>
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="house_number_or_reference"
            outlined
            dense
            readonly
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
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ params, $axios }) {
    try {
      const order = await $axios.$get(`/order/getOneAdmin/${params.id}`)
      console.log('order', order)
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
      dialog2: false,
      dialogm1: '',
      imgPago: '',
      imageSelected: null,
      city: '',
      province: '',
      main_street: '',
      secondary_street: '',
      sector_or_barrio: '',
      house_number_or_reference: '',
      order: [],
      date: '',
      id: '',
      observation: '',
      discount: '',
      shipment: '',
    }
  },
  created() {
    this.date = this.order.date
    this.discount = this.order.discount
    this.shipment = this.order.shipment.type
    this.id = this.order.idOrder
    this.observation = this.order.observation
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
  },
  methods: {
    getColor(state) {
      if (state === 'review') {
        return 'red'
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
        return 'orange'
      }
    },
    valueState() {
      if (
        this.order.state === 'paid' ||
        this.order.state === 'canceled' ||
        this.order.state === 'rejected'
      ) {
        return true
      }
      if (this.order.state === 'pending' || this.order.state === 'review') {
        return false
      }
    },

    getText(text) {
      if (text === 'review') {
        return 'En Revisión'
      } else if (text === 'pending') {
        return 'Pendiente'
      } else if (text === 'canceled') {
        return 'Cancelado'
      } else if (text === 'rejected') {
        return 'Rechazado'
      } else if (text === 'paid') {
        return 'Pagado'
      }
    },

    async editState() {
      try {
        this.loading = true

        const Update = {
          state: this.dialogm1,
        }

        await this.$axios.$put(`/order/updateState/${this.idOrder}`, Update)

        this.dialog = false
        this.getState()
      } catch (error) {
        console.log(error)
      }
    },
    to() {
      this.$router.push({
        path: `/admin/order/`,
      })
    },
    async getState() {
      try {
        const Data = await this.$axios.$get(
          `/order/getOneAdmin/${this.$route.params.id}`
        )

        this.order = Data.data
      } catch (error) {
        this.order = {}
      }
    },
    getTypeDelivery(typeDelivery) {
      let typeSelected = ''
      switch (typeDelivery) {
        case 'physical':
          typeSelected = 'Retiro desde el Local'
          break
        case 'site':
          typeSelected = 'Delivery Ciudad de  Loja'
          break
        case 'province':
          typeSelected = 'Delivery Nivel Nacional'
          break
        default:
          break
      }
      return typeSelected
    },
  },
}
</script>

<style></style>
