<template>
  <v-container>
    <v-btn
      depressed
      color="blue darken-2"
      dark
      class="text-capitalize"
      nuxt
      @click="to"
    >
      <v-icon left> mdi-arrow-left </v-icon>
    </v-btn>

    <div class="row">
      <div class="col-md-3 col-sm-3 col-xs-12">
        <v-card outlined>
          <v-card-title>Precio</v-card-title>
          <v-range-slider
            v-model="range"
            :max="max"
            :min="min"
            :height="10"
            class="align-center"
            dense
            @click="getProductsByPrice(range)"
          ></v-range-slider>

          <v-row class="pa-2" dense>
            <v-col cols="12" sm="5">
              <v-text-field
                v-model="range[0]"
                label="Min"
                outlined
                dense
                @change="getProductsByPrice(range)"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="2">
              <p class="pt-2 text-center">A</p>
            </v-col>
            <v-col cols="12" sm="5">
              <v-text-field
                v-model="range[1]"
                label="Max"
                outlined
                dense
                @change="getProductsByPrice(range)"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-divider></v-divider>
          <v-divider></v-divider>
          <v-card-title>Marcas</v-card-title>
          <v-divider></v-divider>

          <v-card class="mx-auto" max-width="300" tile>
            <v-list shaped>
              <v-list-item-group color="primary">
                <v-list-item v-for="i in marks" :key="i._id">
                  <v-list-item-content>
                    <v-list-item-title @click="getProductsByBrand(i.name)">
                      {{ i.name }}</v-list-item-title
                    >
                  </v-list-item-content>
                </v-list-item>
              </v-list-item-group>
            </v-list>
          </v-card>

          <v-divider></v-divider>
        </v-card>
      </div>
      <div class="col-md-9 col-sm-9 col-xs-12">
        <v-row dense>
          <v-col cols="12" sm="8" class="pl-6 pt-6">
            <small>{{ nameCategories.name }}</small>
          </v-col>
          <v-col cols="12" sm="4">
            <v-select
              v-model="select"
              class="pa-0"
              :items="options"
              style="margin-bottom: -20px"
              outlined
              dense
              @change="getPriceMax(products)"
            ></v-select>
          </v-col>
        </v-row>

        <v-divider></v-divider>

        <div v-if="products.length >= 0" class="row text-center">
          <div
            v-for="product in products"
            :key="product._id"
            class="col-md-3 col-sm-6 col-xs-12"
          >
            <ProductCategory
              :product="product"
              :router="'/product/' + product._id"
            />
          </div>
        </div>
      </div>
    </div>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios, params }) {
    try {
      const categories = await $axios.$get(`/category/getAll`)
      const products = await $axios.$get(`/product/getById/${params.id}`)
      const marks = await $axios.$get(`/brand/getAll`)
      const nameCategories = await $axios.$get(`/category/getOne/${params.id}`)

      return {
        nameCategories: nameCategories.data,
        categories: categories.data,
        products: products.data,
        marks: marks.data,
      }
    } catch (error) {
      return {
        categories: [],
        products: [],
      }
    }
  },
  data: () => ({
    range: [0, 5000],
    select: 'Filtros',
    options: ['Filtros', 'Mayor Precio', 'Menor Precio'],
    page: 1,
    min: 0,
    max: 5000,
    idCategory: '',
    items: [],
    products: [],
    newData: [],
    maxProduct: [],
    minProducts: [],
  }),
  methods: {
    to() {
      this.$router.push(-1)
    },
    getId(aux) {
      for (const i in this.categories) {
        if (i._id === this.$route.params.id) {
          this.id = this.$route.params.id
        } else {
          this.id = aux
        }
      }
    },

    getPriceMax(prdt) {
      if (this.select === 'Mayor Precio') {
        return prdt.sort((a, b) => {
          if (a.pricePvp > b.pricePvp) return -1

          if (a.pricePvp < b.pricePvp) return 1

          return 0
        })
      }

      if (this.select === 'Menor Precio') {
        return prdt.sort((a, b) => {
          if (a.pricePvp < b.pricePvp) return -1
          if (a.pricePvp > b.pricePvp) return 1

          return 0
        })
      }
    },
    async getProductsByPrice(range) {
      let idCat = ''
      if (this.idCategory === '') {
        idCat = this.$route.params.id
      } else {
        idCat = this.idCategory
      }
      try {
        const productsFilter = await this.$axios({
          method: 'post',
          url: `/product/getByPrice/`,
          data: {
            id: idCat,
            pricePvpMin: range[0],
            pricePvpMax: range[1],
          },
        })

        this.products = productsFilter.data.data
      } catch (error) {
        this.products = []
      }
    },
    async getProductsByBrand(data) {
      try {
        const productsNew = await this.$axios.$get(
          `/product/getByIdBrand/${data}`
        )

        this.products = productsNew.data
        this.select = this.options[0]

        this.range = [0, 5000]
      } catch (error) {
        this.products = []
      }
    },
  },
}
</script>

<style>
.v-card--reveal {
  align-items: center;
  bottom: 0;
  justify-content: center;
  opacity: 0.8;
  position: absolute;
  width: 100%;
}
</style>
