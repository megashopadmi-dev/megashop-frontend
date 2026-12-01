<template>
  <div>
    <v-carousel cycle interval="4000" hide-delimiters height="auto">
      <v-carousel-item v-for="(item, i) in banners" :key="i">
        <v-img
          :src="item.image"
          contain
          max-height="380"
          height="100%"
          lazy-src="https://res.cloudinary.com/megashop/image/upload/v1645918661/banners/onq82adsuncmiwskbwh2.webp"
        />
      </v-carousel-item>
    </v-carousel>

    <!-- Categories -->
    <v-container>
      <h2>Categorías</h2>
      <v-row class="mx-auto my-4">
        <v-sheet class="mx-auto" max-width="100%">
          <Category :categories="categories" />
        </v-sheet>
      </v-row>
    </v-container>

    <!-- Products -->
    <v-dialog v-model="dialogPoster" max-width="600">
      <img src="" />
    </v-dialog>
    <v-container>
      <div v-if="$auth.user === null">
        <v-row class="mx-4">
          <v-col
            v-for="product in products"
            :key="product._id"
            cols="12"
            sm="3"
          >
            <Product :product="product" :router="'/product/' + product._id" />
          </v-col>
        </v-row>
      </div>
      <div
        v-else-if="
          $auth.user === false ||
          $auth.user.role === 'administrador' ||
          $auth.user.role === 'cliente' ||
          $auth.user.role === 'aliado' ||
          $auth.user.role === 'distribuidor'
        "
      >
        <v-row class="mx-4">
          <v-col
            v-for="product in products"
            :key="product._id"
            cols="12"
            sm="3"
          >
            <Product :product="product" :router="'/product/' + product._id" />
          </v-col>
        </v-row>
      </div>
      <div v-else-if="$auth.user.role === 'vip'">
        <v-row class="mx-4">
          <v-col
            v-for="product in products"
            :key="product._id"
            cols="12"
            sm="3"
          >
            <ProductVip
              :product="product"
              :router="'/product/' + product._id"
            />
          </v-col>
        </v-row>
      </div>

      <div v-else-if="$auth.user.role === 'networking'">
        <v-row class="mx-4">
          <v-col
            v-for="product in products"
            :key="product._id"
            cols="12"
            sm="3"
          >
            <ProductNetwork
              :product="product"
              :router="'/product/' + product._id"
            />
          </v-col>
        </v-row>
      </div>

      <v-row class="my-4 d-flex justify-center">
        <div v-if="pagination.hasNextPage && aux === false">
          <v-btn :loading="loading" color="primary" @click="loadMoreProducts()"
            >Mostrar Más</v-btn
          >
        </div>
      </v-row>
    </v-container>
  </div>
</template>
<script>
import Category from '../components/Category.vue'
export default {
  components: { Category },
  async asyncData({ $axios, $auth }) {
    try {
      const categories = await $axios.$get(`/category/getAll`)
      const products = await $axios.$get('/product/getAll', {
        params: {
          limit: 16,
        },
      })
      const banners = await $axios.$get('/banner/getAll')
      const pagination = {
        hasNextPage: products.data.hasNextPage,
        hasPrevPage: products.data.hasPrevPage,
        nextPage: products.data.nextPage,
        page: products.data.page,
        pagingCounter: products.data.pagingCounter,
        prevPage: products.data.prevPage,
      }
      return {
        categories: categories.data,
        products: products.data.products,
        banners: banners.data,
        pagination,
      }
    } catch (error) {
      return {
        categories: [],
        products: [],
        banners: [],
        pagination: {},
      }
    }
  },
  data() {
    return {
      loading: false,
      categories: [],
      search: '',
      products: [],
      aux: false,
      dialogPoster: false,
      nextPage: 0,
      items: [
        {
          src: 'https://cdn.vuetifyjs.com/images/carousel/squirrel.jpg',
        },
        {
          src: 'https://cdn.vuetifyjs.com/images/carousel/sky.jpg',
        },
        {
          src: 'https://cdn.vuetifyjs.com/images/carousel/bird.jpg',
        },
        {
          src: 'https://cdn.vuetifyjs.com/images/carousel/planet.jpg',
        },
      ],
    }
  },
  computed: {},
  mounted() {
    const thisInstance = this
    this.$root.$on('searchProductAppBar', function () {
      thisInstance.searchProduct()
    })
  },

  methods: {
    async searchProduct() {
      try {
        this.search = this.$store.getters.getSearchProduct

        if (this.search.length >= 3) {
          const dataQuery = await this.$axios.$get(
            `/product/searchProduct/${this.search}`,
            { limit: 20 }
          )

          const pagination = {
            totalDocs: dataQuery.data.totalDocs,
            limit: dataQuery.data.limit,
            totalPages: dataQuery.data.totalPages,
            page: dataQuery.data.page,
            pagingCounter: dataQuery.data.pagingCounter,
            hasPrevPage: dataQuery.data.hasPrevPage,
            hasNextPage: dataQuery.data.hasNextPage,
            nextPage: dataQuery.data.nextPage,
            prevPage: dataQuery.data.prevPage,
          }
          this.aux = true
          this.pagination = pagination

          this.products = dataQuery.data.products
        } else {
          const products = await this.$axios.$get('/product/getAll', {
            params: {
              limit: 16,
            },
          })
          const pagination = {
            hasNextPage: products.data.hasNextPage,
            hasPrevPage: products.data.hasPrevPage,
            nextPage: products.data.nextPage,
            page: products.data.page,
            pagingCounter: products.data.pagingCounter,
            prevPage: products.data.prevPage,
          }
          this.aux = false
          this.products = products.data.products
          this.pagination = pagination
        }
      } catch (error) {
        console.log(error)
      }
    },

    async loadMoreProducts() {
      if (this.pagination.nextPage != null) {
        this.loading = true
        try {
          const result = await this.$axios.$get('/product/getAll', {
            params: {
              limit: 16,
              page: this.pagination.nextPage,
            },
          })

          this.pagination.hasNextPage = result.data.hasNextPage
          this.pagination.hasPrevPage = result.data.hasPrevPage
          this.pagination.nextPage = result.data.nextPage
          this.pagination.page = result.data.page
          this.pagination.pagingCounter = result.data.pagingCounter
          this.pagination.prevPage = result.data.prevPage

          result.data.products.forEach((product) => {
            this.products.push(product)
          })
          this.loading = false
        } catch (error) {
          console.log('error', error)
          this.loading = false
        }
      } else {
        console.log('no more products')
      }
    },
    redrawMasonry() {
      this.$redrawVueMasonry()
    },
  },
}
</script>
