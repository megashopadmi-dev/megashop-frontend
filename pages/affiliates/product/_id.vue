<template>
  <v-container>
    <v-card class="mx-auto" tile>
      <v-img
        height="250px"
        cover
        :src="allies.imageProfile"
        @click="zoomImgProfile(allies.imageProfile)"
      ></v-img>
      <v-col class="d-flex justify-center mb-6" flat tile>
        <v-avatar
          size="200"
          class="justify-center"
          style="position: absolute; top: 130px"
          @click="zoomImgCover(allies.imageCover)"
        >
          <v-img height="200px" :src="allies.imageCover"></v-img>
        </v-avatar>
      </v-col>
      <v-list-item color="rgba(0, 0, 0, .4)">
        <v-list-item-content class="d-flex justify-center mb-6" flat tile>
          <v-list-item-title class="d-flex justify-center mt-8" flat tile>
            <h1>{{ allies.name }}</h1></v-list-item-title
          >
          <v-list-item-subtitle
            v-if="allies.category"
            class="d-flex justify-center"
            flat
            tile
          >
            <v-chip class="ma-2" color="primary">
              {{ allies.category.name }}
            </v-chip>
          </v-list-item-subtitle>
          <v-list-item-subtitle class="d-flex justify-center" flat tile>{{
            allies.direction
          }}</v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
      <v-col cols="12" class="d-flex justify-center" flat tile>
        <v-row no-gutters class="d-flex justify-center">
          <v-col class="d-flex justify-center">
            <div>
              <a class="white--text" :href="allies.facebook" target="_blank">
                <img width="30" src="/social/facebook.png" />
              </a>
              <a
                class="white--text"
                target="_blank"
                @click="sentToWhatsapp(allies.whatsapp)"
              >
                <img width="30" src="/social/whatsapp.png" />
              </a>
              <a class="white--text" :href="allies.instagram" target="_blank">
                <img width="30" src="/social/instagram.png" />
              </a>
            </div>
          </v-col>
        </v-row>
      </v-col>
    </v-card>

    <v-toolbar color="primary" dark dense flat>
      <v-toolbar-title class="h5 ml-2">Mis Ubicaciones </v-toolbar-title>
    </v-toolbar>

    <div id="map">
      <MglMap
        style="height: 300px"
        :accessToken="accessToken"
        :mapStyle="mapStyle"
        container="map-container"
        :zoom="zoom"
        :center="coordinates"
      >
        <MglMarker
          v-for="cordinates in allies.location"
          :key="cordinates._id"
          :coordinates="[cordinates.longitude, cordinates.latitude]"
          color="blue"
        />
      </MglMap>
    </div>

    <v-toolbar color="primary" dark dense flat>
      <v-toolbar-title class="h5">Mis Productos</v-toolbar-title>
    </v-toolbar>

    <v-row class="mx-0 mt-4">
      <v-col v-for="item in prodt" :key="item._id" cols="12" sm="4">
        <v-card class="mx-auto" max-width="344">
          <v-img
            contain
            :src="item.image[0]"
            height="200px"
            @click="zoomImg(item.image[0], item.name, item.description)"
          >
          </v-img>

          <v-card-title> {{ item.name }} </v-card-title>

          <v-card-subtitle> {{ item.pricePvp }} </v-card-subtitle>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" width="800">
      <img :src="imgZoom" />
      <v-card class="mx-auto" tile>
        <v-list-item color="red">
          <v-list-item-content class="d-flex justify-center" flat tile>
            <v-list-item-title class="d-flex justify-center h1">
              {{ nameProductSelected }}
            </v-list-item-title>
            <v-list-item-subtitle class="d-flex justify-center h1" flat tile>
              {{ descriptionProductSelected }}
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogProfile" max-width="600">
      <img :src="zoomImageProfile" />
    </v-dialog>
    <v-dialog v-model="dialogCover" max-width="600">
      <img :src="zoomImageCover" />
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios, params }) {
    try {
      const allies = await $axios.$get(`/allies/getOne/${params.id}`)

      const prodt = await $axios.$get(
        `/productAllies/getAllAllies/${allies.data._id}`
      )
      return {
        allies: allies.data,
        prodt: prodt.data,
      }
    } catch (error) {
      return {
        allies: {},
        prodt: {},
      }
    }
  },
  data: () => ({
    dialog: false,
    dialogProfile: false,
    dialogCover: false,
    zoomImageCover: '',
    zoomImageProfile: '',
    // Dialog product
    imgZoom: '',
    nameProductSelected: '',
    descriptionProductSelected: '',

    accessToken: process.env.MAPBOX_TOKEN, // your access token. Needed if you using Mapbox maps
    mapStyle: 'mapbox://styles/mapbox/streets-v11', // your map style
    coordinates: [-79.207628, -4.003565],

    zoom: 12,
    minZoom: 0,
    maxZoom: 24,
  }),
  methods: {
    zoomImgCover(imageCover) {
      this.dialogCover = true
      this.zoomImageCover = imageCover
    },

    zoomImgProfile(imageProfile) {
      this.dialogProfile = true

      this.zoomImageProfile = imageProfile
    },

    zoomImg(img, name, description) {
      this.dialog = true
      this.imgZoom = img
      this.nameProductSelected = name
      this.descriptionProductSelected = description
    },
    sentToWhatsapp(allies) {
      const productSend = ``

      const phoneNumber = allies
      window.open(
        `https://web.whatsapp.com/send?phone=593${phoneNumber}&text=${productSend}`
      )
    },
    to() {
      this.$router.back()
    },

    products(allie) {
      this.$router.push({
        path: `/affiliates/product/${allie._id}`,
      })
    },
  },
}
</script>
