<template>
  <v-container>
    <v-toolbar color="primary" dark dense>
      <v-toolbar-title> Mis Ordenes </v-toolbar-title>
    </v-toolbar>
    <v-data-table :headers="headers" :items="order" class="elevation-1">
      <template #[`item.state`]="{ item }">
        <v-chip :color="getColor(item.state)" dark>
          {{ item.state }}
        </v-chip>
      </template>

      <template #[`item.actions`]="{ item }">
        <v-icon small @click="detail(item)"> mdi-eye </v-icon>
        <v-btn
          v-if="
            item.paymentType &&
            item.paymentType.type === 'transfer' &&
            !item.paymentType.photo
          "
          x-small
          color="success"
          class="ml-2"
          @click="detail(item)"
          ><v-icon x-small left>mdi-upload</v-icon>Subir comprobante</v-btn
        >
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
export default {
  layout: 'distribuidor',
  middleware: ['auth', 'distribuidor'],

  async asyncData({ $axios, $auth }) {
    try {
      const order = await $axios.$get(`/order/getAll/${$auth.user.id}`)
      return {
        order: order.data,
      }
    } catch (error) {
      return {
        order: [],
      }
    }
  },

  data() {
    return {
      headers: [
        {
          text: 'Nº ORDEN',
          align: 'start',
          sortable: false,
          value: 'idOrder',
        },
        { text: 'FECHA', value: 'date' },
        { text: 'ESTADO', value: 'state' },
        { text: 'CANTIDAD', value: 'products.length' },
        { text: 'PRODUCTOS', value: 'products[0].name' },
        { text: 'TOTAL $', value: 'totalOrder' },
        { text: 'DETALLES', value: 'actions' },
      ],
    }
  },
  methods: {
    detail(item) {
      this.$router.push({
        path: `/distribuidor/orders/order_detail/${item._id}`,
      })
    },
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
  },
}
</script>

<style></style>
