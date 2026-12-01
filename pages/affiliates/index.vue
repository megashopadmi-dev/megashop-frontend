<template>
  <v-container>
    <!-- Categories -->
    <v-container>
      <h2>Categorías</h2>
      <v-row class="mx-auto my-4">
        <v-sheet class="mx-auto" max-width="100%">
          <v-slide-group multiple show-arrows>
            <v-slide-item
              v-for="category in categories"
              :key="category._id"
              v-slot="{ active }"
            >
              <v-hover v-slot="{ hover }" open-delay="200">
                <div @click="getAlliesByCategory(category._id)">
                  <v-card
                    :input-value="active"
                    outlined
                    rounded
                    align="center"
                    class="rounded-circle mx-4 my-5 primary"
                    height="80"
                    width="80"
                    :elevation="hover ? 16 : 2"
                    :class="{ 'on-hover': hover }"
                  >
                    <v-card-title
                      ><v-img
                        class="mx-0"
                        height="40"
                        width="40"
                        contain
                        :src="category.image"
                      >
                      </v-img
                    ></v-card-title>
                  </v-card>
                  <v-row class="d-flex justify-center pb-2">
                    <p class="text-capitalize text-body-2">
                      {{ category.name }}
                    </p>
                  </v-row>
                </div>
              </v-hover>
            </v-slide-item>
          </v-slide-group>
        </v-sheet>
      </v-row>
    </v-container>
    <v-row class="mx-4">
      <v-col v-for="allie in allies" :key="allie._id" cols="12" sm="3">
        <v-card
          :loading="loading"
          class="mx-auto my-2"
          max-width="400"
          height="100%"
          outlined
          rounded
        >
          <NuxtLink :to="`/affiliates/product/${allie._id}`" class="routerLink">
            <v-img contain :src="allie.imageCover"></v-img>
            <v-card-title class="d-flex justify-center">{{
              allie.name
            }}</v-card-title>
            <v-divider class="mx-4"></v-divider>
          </NuxtLink>
          <v-card-text class="d-flex justify-center py-0">
            <v-btn
              class="mx-4 white--text"
              icon
              :href="allie.facebook"
              target="_blank"
            >
              <v-icon size="24px" color="blue"> mdi-facebook </v-icon>
            </v-btn>
            <v-btn
              class="mx-4 white--text"
              icon
              :href="allie.whatsapp"
              target="_blank"
              @click="sentToWhatsapp(allie.whatsapp)"
            >
              <v-icon size="24px" color="green"> mdi-whatsapp </v-icon>
            </v-btn>
            <v-btn
              class="mx-4 white--text"
              icon
              :href="allie.instagram"
              target="_blank"
            >
              <v-icon size="24px" color="pink"> mdi-instagram </v-icon>
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios }) {
    try {
      const allies = await $axios.$get(`/allies/getAll`)
      const categories = await $axios.$get(`/categoryAllies/getAll`)
      return {
        allies: allies.data,
        categories: categories.data,
      }
    } catch (error) {
      return {
        allies: [],
        categories: [],
      }
    }
  },
  data() {
    return {
      loading: false,
      allies: [],
    }
  },
  methods: {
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
    async getAlliesByCategory(idCategory) {
      try {
        const { data } = await this.$axios.get(
          `/allies/getByIdCategory/${idCategory}`
        )

        this.allies = data.data
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'Error al obtener los aliado',
          text: 'Por favor intentelo nuevamente',
        })
      }
    },
  },
}
</script>

<style>
.routerLink {
  text-decoration: none;
}
.v-card {
  border-color: #032353;
}
.v-card:not(.on-hover) {
  opacity: 0.9;
  border-color: #08449c;
}
.routerLink {
  text-decoration: none;
}
</style>
