<template>
  <v-container class="d-flex justify-center">
    <v-flex xs12 sm8 md6 lg5 x14>
      <v-card class="mx-auto" max-width="90%" outlined>
        <v-toolbar color="primary" dark dense flat>
          <v-toolbar-title class="body-1">Mi Código QR</v-toolbar-title>
        </v-toolbar>
        <v-list-item three-line class="d-flex justify-center">
          <v-list-item-avatar tile size="200" color="grey">
            <img :src="user.qr" alt="" />
          </v-list-item-avatar>
        </v-list-item>
      </v-card>
    </v-flex>
  </v-container>
</template>

<script>
export default {
  layout: 'distribuidor',
  middleware: ['auth', 'distribuidor'],

  async asyncData({ $axios, $auth }) {
    try {
      const user = await $axios.$get(`/user/getOneUser/${$auth.user.id}`)

      return {
        user: user.data,
      }
    } catch (error) {
      return {
        user: {},
      }
    }
  },
}
</script>
