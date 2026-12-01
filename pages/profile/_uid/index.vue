<template>
  <v-container class="d-flex justify-center">
    <v-flex xs12 sm8 md6 lg5 x14>
      <v-card v-if="user" class="mx-auto" tile outlined elevation="2">
        <v-toolbar color="primary" dark dense flat>
          <img width="148px" src="/megashop-logo.png" />
        </v-toolbar>
        <v-col cols="12" class="d-flex justify-center" flat tile>
          <v-list-item-avatar
            size="200"
            class="justify-center"
            style="position: relative"
          >
            <v-img :src="user.imageProfile"></v-img>
          </v-list-item-avatar>
        </v-col>
        <v-list-item color="rgba(0, 0, 0, .4)">
          <v-list-item-content class="d-flex justify-center" flat tile>
            <v-list-item-title class="d-flex justify-center">
              {{ user.name }} {{ user.lastName }}
            </v-list-item-title>
            <v-list-item-subtitle class="d-flex justify-center" flat tile>
              {{ user.email }}
            </v-list-item-subtitle>
            <v-list-item-subtitle class="d-flex justify-center" flat tile>
              <v-chip class="ma-2" color="primary" label text-color="white">
                <v-icon left> mdi-label </v-icon>
                {{ user.role }}
              </v-chip>
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-card>

      <v-card v-else class="mx-auto" tile outlined elevation="2">
        <v-toolbar color="primary" dark dense flat>
          <img width="148px" src="/megashop-logo.png" />
        </v-toolbar>
        <v-col cols="12" class="d-flex justify-center" flat tile>
          <v-img
            src="https://www.acceseo.com/wp-content/uploads/2020/11/guia-errores-404.svg"
          ></v-img>
        </v-col>
      </v-card>
    </v-flex>
  </v-container>
</template>

<script>
export default {
  layout: 'profile',
  async asyncData({ $axios, params }) {
    try {
      const user = await $axios.$get(`/user/getUserProfile/${params.uid}`)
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

<style></style>
