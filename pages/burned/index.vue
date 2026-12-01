<template>
  <v-container>
    <v-row class="mx-4">
      <v-col v-for="item in burned" :key="item._id" cols="12" sm="4">
        <NuxtLink :to="`/burned/${item._id}`" class="routerLink">
          <v-card v-ripple class="mx-auto" max-width="300" height="100%">
            <v-img
              contain
              :src="item.image"
              height="200px"
              max-width="100%"
            ></v-img>
            <v-card-title> {{ item.name }} </v-card-title>
            <v-card-subtitle> {{ item.price }}</v-card-subtitle>
            <v-card-text>
              <v-row>
                <p class="font-weight-black ml-2">Tiempo de Uso: &nbsp;</p>
                <p>{{ item.usageTime }}&nbsp;</p>
              </v-row>
            </v-card-text>
          </v-card>
        </NuxtLink>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios }) {
    try {
      const burned = await $axios.$get(`/burned/getAll`)

      return {
        burned: burned.data,
      }
    } catch (error) {
      return {
        burned: [],
      }
    }
  },
  data: () => ({}),

  methods: {},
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
