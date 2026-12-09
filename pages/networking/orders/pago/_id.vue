<template>
  <customer-order-detail :initial-order="order" mode="payment" list-path="/networking/orders" />
</template>

<script>
import CustomerOrderDetail from '../../../../components/CustomerOrderDetail.vue'

export default {
  components: { CustomerOrderDetail },
  layout: 'networking',
  middleware: ['auth', 'networking'],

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
      title: this.order.idOrder ? `Pagar pedido ${this.order.idOrder}` : 'Pagar pedido',
    }
  },
}
</script>
