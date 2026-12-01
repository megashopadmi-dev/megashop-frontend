<template>
  <nuxt-link :to="router" class="routerLink">
    <v-card v-ripple :loading="loading" class="mx-auto my-2" >
      <v-img
        contain
        lazy-src="https://picsum.photos/id/11/10/6"
        :src="product.image[0]"
      ></v-img>

      <div v-if="!product.promotion">
        <!-- Sin promocion -->
        <p class="headline font-weight-light pt-3 pl-3">
          $ {{ product.pricePvp }}
        </p>
      </div>
      <div v-else>
        <!-- Con promocion -->
        <p class="headline font-weight-light pt-3 pl-3">
          ${{ calculatePrice(product.pricePvp, product.promotion) }}
          <del style="" class="subtitle-1 font-weight-thin"
            >${{ product.pricePvp }}</del
          >
        </p>
      </div>
      <v-card-text height="100">
        <v-row align="center" class="mx-0">
          <h4 v-snip="2">{{ product.name }}</h4>
        </v-row>
      </v-card-text>
    </v-card>
  </nuxt-link>
</template>
<script>
export default {
  props: ['product', 'router'],
  data() {
    return {
      loading: false,
    }
  },
  methods: {
    calculatePrice(pricePvp, promotion) {
      if (promotion.typePromotion === 'percentaje') {
        return pricePvp - pricePvp * (promotion.value / 100)
      } else {
        return pricePvp - promotion.value
      }
    },
    getUrlCloudinary(urlImage) {
      const result = urlImage.indexOf('upload')
      if (result !== -1) {
        return urlImage.replace('upload', 'upload/c_thumb,ar_16:9,h_200,w_200')
      } else {
        return urlImage
      }
    },
    getUrlCloudinaryPath(urlImage) {
      // get pahth from url
      const result = urlImage.indexOf('upload/')
      if (result !== -1) {
        return urlImage.substring(result + 6)
      } else {
        return urlImage
      }
    },
    redrawMasonry() {
      this.$redrawVueMasonry()
    },
  },
}
</script>

<style lang="scss" scoped>
.v-card {
  border-color: #08449c;
}
.routerLink {
  text-decoration: none;
}
</style>
