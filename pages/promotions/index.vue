<template>
  <v-container>
    <v-row class="mx-4">
      <v-col
        v-for="promotion in promotions"
        :key="promotion._id"
        cols="12"
        sm="3"
      >
        <v-card class="mx-auto" max-width="300" height="100%">
          <v-img
            contain
            :src="promotion.image"
            height="200px"
            max-width="100%"
          ></v-img>
          <v-card-title>
            {{ promotion.name }}
          </v-card-title>
          <v-card-subtitle>
            Valida: {{ promotion.timeFinish }}
          </v-card-subtitle>
          <v-card-text>
            {{ promotion.description }}
          </v-card-text>
          <v-card-actions v-if="promotion.product">
            <NuxtLink :to="`/product/${promotion.product._id}`">
              <v-btn color="orange lighten-2" text> Explore </v-btn>
            </NuxtLink>
            <v-spacer></v-spacer>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios }) {
    try {
      const promotions = await $axios.$get(`/promotion/getAll`)
      return {
        promotions: promotions.data,
      }
    } catch (error) {
      return {
        promotions: [],
      }
    }
  },
}
</script>

<style lang="scss" scoped>
.v-card {
  border-color: #08449c;
}
</style>
