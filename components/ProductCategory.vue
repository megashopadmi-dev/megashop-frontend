<template>
  <v-container>
    <nuxt-link :to="router" class="routerLink">
      <v-hover v-slot="{ hover }">
        <v-card class="mx-auto" color="grey lighten-4" max-width="600">
          <v-img
            class="white--text align-end"
            contain
            lazy-src="https://picsum.photos/id/11/10/6"
            :src="product.image[0]"
          >
            <v-expand-transition>
              <div
                v-if="hover"
                class="
                  d-flex
                  transition-fast-in-fast-out
                  white
                  darken-2
                  v-card--reveal
                  display-3
                  white--text
                "
                style="height: 100%"
              >
                <v-btn v-if="hover" href="/product" class="" outlined
                  >Detalles</v-btn
                >
              </div>
            </v-expand-transition>
          </v-img>

          <v-card-text class="text--primary">
            <div>
              <h4 v-snip="2">{{ product.name }}</h4>
            </div>

            <div v-if="!product.promotion">
              <!-- Sin promocion -->
              <p
                v-if="$auth.user == null"
                class="headline font-weight-light pt-3 pl-3"
              >
                $ {{ product.pricePvp }}
              </p>
              <p
                v-else-if="$auth.user.role == 'vip'"
                class="headline font-weight-light pt-3 pl-3"
              >
                $ {{ roundPrice(product.priceVipValue) }}

                <strike class="subtitle-1"> ${{ product.pricePvp }} </strike>
              </p>
            </div>
            <div v-else>
              <!-- Con promocion -->
              <p class="headline font-weight-light pt-3">
                ${{ calculatePrice(product.pricePvp, product.promotion) }}
                <del style="" class="subtitle-1 font-weight-thin"
                  >${{ product.pricePvp }}</del
                >
              </p>
            </div>
          </v-card-text>
        </v-card>
      </v-hover>
    </nuxt-link>
  </v-container>
</template>

<script>
export default {
  props: ['product', 'router'],
  methods: {
    roundPrice(price) {
      const num = Math.round(price * 100) / 100
      return num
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

<style>
.routerLink {
  text-decoration: none;
}
</style>
