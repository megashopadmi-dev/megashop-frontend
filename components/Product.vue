<template>
  <ProductCard
    :product="product"
    :router="router"
    :price="
      product.promotion
        ? calculatePrice(product.pricePvp, product.promotion)
        : product.pricePvp
    "
    :old-price="product.promotion ? product.pricePvp : null"
    :badge="discountLabel(product.promotion)"
  />
</template>
<script>
export default {
  props: ['product', 'router'],
  methods: {
    discountLabel(promotion) {
      if (!promotion || !promotion.value) return ''
      return promotion.typePromotion === 'percentaje'
        ? `-${promotion.value}%`
        : `-$${Number(promotion.value).toFixed(2)}`
    },
    calculatePrice(pricePvp, promotion) {
      if (promotion.typePromotion === 'percentaje') {
        return pricePvp - pricePvp * (promotion.value / 100)
      } else {
        return pricePvp - promotion.value
      }
    },
  },
}
</script>
