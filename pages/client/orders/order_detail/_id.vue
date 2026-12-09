<template>
  <customer-order-detail :initial-order="order" list-path="/client/orders" />
</template>

<script>
import CustomerOrderDetail from '../../../../components/CustomerOrderDetail.vue'

export default {
  components: { CustomerOrderDetail },
  layout: 'client',
  middleware: ['auth', 'client'],

  async asyncData({ params, $axios }) {
    try {
      const res = await $axios.$get(`/order/getOne/${params.id}`)
      return { order: (res && res.data) || {} }
    } catch (error) {
      return { order: {} }
    }
  },
  data: () => ({ order: {} }),
  head() {
    return {
      title: this.order.idOrder ? `Pedido ${this.order.idOrder}` : 'Mi pedido',
    }
  },
}
</script>
