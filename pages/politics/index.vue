<template>
  <v-container >
    <h1>Políticas de Privacidad</h1>
    <p class="text-justify" v-html="politicsQuery"></p>
  </v-container>
</template>

<script>
export default {
     layout: 'termAndPolitics',
  async asyncData({ $axios }) {
    try {
      const politicsQuery = await $axios.$get(`/company/getPoliciesPrivacy`)
  
      return {
      politicsQuery: politicsQuery.data,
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
