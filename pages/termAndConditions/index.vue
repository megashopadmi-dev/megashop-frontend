<template>
  <v-container>
    <h1>Términos y Condiciones</h1>
    // eslint-disable-next-line vue/no-v-html
    <p class="text-justify" v-html="termAdnCond"></p>
  </v-container>
</template>

<script>
export default {
  layout: 'termAndPolitics',
  async asyncData({ $axios }) {
    try {
      const termAdnCond = await $axios.$get(`/company/getTermAndConditions`)

      return {
        termAdnCond: termAdnCond.data,
      }
    } catch (error) {
      return {
        termAdnCond: [],
      }
    }
  },
  data() {
    return {}
  },
}
</script>

<style></style>
