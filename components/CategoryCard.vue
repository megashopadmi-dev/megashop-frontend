<template>
  <v-hover v-slot="{ hover }">
    <v-card class="mx-auto" color="grey lighten-4" max-width="600">
      <v-img
        class="white--text align-end"
        :aspect-ratio="16 / 9"
        height="150px"
        gradient="to bottom, rgba(0,0,0,.0), rgba(0,0,0,.5)"
        contain
        :src="category.image"
      >
        <v-card-title>{{ category.name }} </v-card-title>
        <v-expand-transition>
          <div
            v-if="hover"
            class="
              d-flex
              transition-fast-in-fast-out
              primary
              darken-2
              v-card--reveal
              display-3
              white--text
            "
            style="height: 100%"
          >
            <v-btn
              v-if="hover"
              nuxt
              color="secondary"
              class="text-capitalize"
              depressed
              :to="router"
              >Detalles</v-btn
            >
          </div>
        </v-expand-transition>
      </v-img>
      <v-card-text class="text--primary">
        <div class="">{{ category.description }}</div>
      </v-card-text>
    </v-card>
  </v-hover>
</template>
<script>
export default {
  props: ['category', 'router'],
  methods: {
    getImgUrl(urlImage) {
      // const image = `http://161.35.124.132:3000/${urlImage}`
      const image = `iamge`
      return image
    },
  },
}
</script>
<style scoped>
.v-card--reveal {
  align-items: center;
  bottom: 0;
  justify-content: center;
  opacity: 0.5;
  position: absolute;
  width: 100%;
}
</style>
