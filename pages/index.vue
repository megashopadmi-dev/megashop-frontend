<template>
  <div class="home">
    <!-- Hero -->
    <section v-if="banners.length" class="home-hero">
      <v-container class="pt-6 pb-2">
        <div class="home-hero__frame">
          <v-carousel
            cycle
            interval="5000"
            height="420"
            hide-delimiter-background
            :hide-delimiters="banners.length < 2"
            delimiter-icon="mdi-minus"
            :show-arrows="banners.length > 1"
            show-arrows-on-hover
          >
            <v-carousel-item v-for="(item, i) in banners" :key="i">
              <!-- Fondo difuminado: el banner se ve completo sea cual sea su formato -->
              <div
                class="home-hero__backdrop"
                :style="{
                  backgroundImage: `url(${optimizeImage(item.image, 200)})`,
                }"
              />
              <v-img
                :src="optimizeImage(item.image, 1600)"
                height="100%"
                width="100%"
                contain
                eager
                class="home-hero__img"
              >
                <template #placeholder>
                  <div class="home-hero__placeholder" />
                </template>
              </v-img>
            </v-carousel-item>
          </v-carousel>
        </div>
      </v-container>
    </section>

    <!-- Beneficios -->
    <v-container class="py-4">
      <div class="home-perks">
        <div v-for="perk in perks" :key="perk.title" class="home-perk">
          <div class="home-perk__icon">
            <v-icon color="primary">{{ perk.icon }}</v-icon>
          </div>
          <div>
            <div class="home-perk__title">{{ perk.title }}</div>
            <div class="home-perk__text">{{ perk.text }}</div>
          </div>
        </div>
      </div>
    </v-container>

    <!-- Categorías -->
    <v-container v-if="categories.length" class="py-6">
      <div class="home-section-head">
        <div>
          <span class="home-eyebrow">Explora</span>
          <h2 class="home-title">Compra por categoría</h2>
        </div>
      </div>
      <Category :categories="categories" />
    </v-container>

    <!-- Productos -->
    <v-container class="py-6">
      <div class="home-section-head">
        <div>
          <span class="home-eyebrow">{{
            aux ? 'Resultados de búsqueda' : 'Para ti'
          }}</span>
          <h2 class="home-title">
            <template v-if="aux">“{{ search }}”</template>
            <template v-else>Productos destacados</template>
          </h2>
        </div>
        <v-btn
          v-if="!aux"
          text
          rounded
          color="primary"
          class="text-none font-weight-bold"
          nuxt
          to="/promotions"
        >
          Ver promociones
          <v-icon right small>mdi-arrow-right</v-icon>
        </v-btn>
      </div>

      <v-row v-if="productComponent && products.length" class="home-grid">
        <v-col
          v-for="product in products"
          :key="product._id"
          cols="6"
          sm="4"
          md="3"
        >
          <component
            :is="productComponent"
            :product="product"
            :router="'/product/' + product._id"
          />
        </v-col>
      </v-row>

      <div v-else class="home-empty">
        <v-icon size="48" color="grey lighten-1">mdi-package-variant</v-icon>
        <p class="mt-3 mb-0">
          {{
            aux
              ? 'No encontramos productos para tu búsqueda.'
              : 'Aún no hay productos disponibles.'
          }}
        </p>
      </div>

      <div
        v-if="pagination.hasNextPage && aux === false"
        class="d-flex justify-center mt-8"
      >
        <v-btn
          :loading="loading"
          color="primary"
          rounded
          x-large
          depressed
          class="text-none font-weight-bold px-10"
          @click="loadMoreProducts()"
        >
          Mostrar más productos
        </v-btn>
      </div>
    </v-container>

    <!-- CTA -->
    <v-container class="pt-4 pb-12">
      <div class="home-cta">
        <div>
          <h3 class="home-cta__title">¿Quieres vender con Megashop?</h3>
          <p class="home-cta__text">
            Únete a nuestra red de aliados y lleva tus productos a más clientes.
          </p>
        </div>
        <div class="d-flex flex-wrap" style="gap: 12px">
          <v-btn
            rounded
            large
            depressed
            color="white"
            class="primary--text text-none font-weight-bold"
            nuxt
            to="/affiliates"
          >
            Conoce a nuestros aliados
          </v-btn>
          <v-btn
            rounded
            large
            outlined
            color="white"
            class="text-none font-weight-bold"
            nuxt
            to="/promotions"
          >
            Ver promociones
          </v-btn>
        </div>
      </div>
    </v-container>
  </div>
</template>
<script>
import Category from '../components/Category.vue'
import Product from '../components/Product.vue'
import ProductVip from '../components/ProductVip.vue'
import ProductNetwork from '../components/ProductNetwork.vue'
import { optimizeImage } from '../utils/cloudinary'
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
      perks: [
        {
          icon: 'mdi-truck-fast-outline',
          title: 'Envíos a todo el país',
          text: 'Recibe tus compras en casa',
        },
        {
          icon: 'mdi-shield-check-outline',
          title: 'Compra segura',
          text: 'Tus pagos protegidos',
        },
        {
          icon: 'mdi-tag-heart-outline',
          title: 'Las mejores promociones',
          text: 'Descuentos todas las semanas',
        },
        {
          icon: 'mdi-headset',
          title: 'Soporte personalizado',
          text: 'Te ayudamos cuando lo necesites',
        },
      ],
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
  computed: {
    // Tarjeta de producto según el rol del usuario
    productComponent() {
      const user = this.$auth.user
      if (!user) return Product
      if (user.role === 'vip') return ProductVip
      if (user.role === 'networking') return ProductNetwork
      if (
        ['administrador', 'cliente', 'aliado', 'distribuidor'].includes(
          user.role
        )
      )
        return Product
      return null
    },
  },
  mounted() {
    const thisInstance = this
    this.$root.$on('searchProductAppBar', function () {
      thisInstance.searchProduct()
    })
  },

  methods: {
    optimizeImage,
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

<style lang="scss" scoped>
.home {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
}

/* Hero */
.home-hero__frame {
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 24px 48px -28px rgba(28, 35, 64, 0.55);
  background: #0f1d4a;
}

.home-hero__backdrop {
  position: absolute;
  inset: -24px;
  background-size: cover;
  background-position: center;
  filter: blur(22px) brightness(0.7) saturate(1.2);
  transform: scale(1.1);
}

.home-hero__img {
  position: relative;
}

.home-hero__placeholder {
  width: 100%;
  height: 100%;
  min-height: 180px;
  background: linear-gradient(120deg, #1f3a8a, #2b4ba3, #4f7cff);
}

/* Altura del banner según el ancho de pantalla */
.home-hero ::v-deep .v-carousel,
.home-hero ::v-deep .v-carousel__item {
  height: 420px !important;
}

@media (max-width: 960px) {
  .home-hero ::v-deep .v-carousel,
  .home-hero ::v-deep .v-carousel__item {
    height: 320px !important;
  }
}

@media (max-width: 600px) {
  .home-hero ::v-deep .v-carousel,
  .home-hero ::v-deep .v-carousel__item {
    height: 220px !important;
  }
}

.home-hero ::v-deep .v-carousel__controls .v-btn {
  color: #fff !important;
}

/* Beneficios */
.home-perks {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  background: #fff;
  border: 1px solid #eef0f5;
  border-radius: 20px;
  padding: 16px;
}

.home-perk {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px;
}

.home-perk__icon {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #eaf0ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-perk__title {
  font-size: 0.88rem;
  font-weight: 700;
  color: #1c2340;
}

.home-perk__text {
  font-size: 0.78rem;
  color: #6b7490;
}

/* Encabezados de sección */
.home-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.home-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #4f7cff;
  margin-bottom: 4px;
}

.home-title {
  font-size: clamp(1.4rem, 2.4vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: #1c2340;
}

/* Estado vacío */
.home-empty {
  text-align: center;
  color: #6b7490;
  padding: 56px 16px;
  border: 1px dashed #d8dde9;
  border-radius: 20px;
  background: #fff;
}

/* CTA */
.home-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  padding: 36px 40px;
  border-radius: 24px;
  color: #fff;
  background: radial-gradient(
      circle at 85% 20%,
      rgba(79, 124, 255, 0.55),
      transparent 45%
    ),
    linear-gradient(135deg, #1a2f73, #2b4ba3);
  box-shadow: 0 24px 48px -28px rgba(43, 75, 163, 0.8);
}

.home-cta__title {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.home-cta__text {
  margin: 6px 0 0;
  opacity: 0.85;
}

@media (max-width: 960px) {
  .home-perks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .home-hero__frame {
    border-radius: 16px;
  }
  .home-perk__text {
    display: none;
  }
  .home-grid {
    margin: 0 -6px;
  }
  .home-grid > .col {
    padding: 6px;
  }
  .home-cta {
    padding: 28px 22px;
  }
}
</style>
