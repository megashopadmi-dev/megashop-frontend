<template>
  <v-app dark>
    <AppBarAuth />
    <Drawer />
    <v-main class="white">
      <Nuxt />
    </v-main>
    <Footer />
  </v-app>
</template>

<script>
import Footer from '../components/Footer.vue'
export default {
  components: { Footer },
  data() {
    return {
      fixed: false,
    }
  },
}
</script>
<style>
#app {
  font-family: Monserrath, sans-serif;
  font-weight: 500;
}
</style>
