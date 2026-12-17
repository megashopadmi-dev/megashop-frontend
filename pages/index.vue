<template>
  <div class="home">
    <!-- Hero -->
    <section v-if="banners.length" class="home-hero">
      <v-container class="pt-3 pt-sm-6 pb-1 pb-sm-2">
        <div
          class="home-hero__frame"
          :style="heroRatio ? { '--hero-ratio': heroRatio } : null"
        >
          <v-carousel
            cycle
            interval="5000"
            height="420"
            hide-delimiter-background
            :hide-delimiters="banners.length < 2"
            delimiter-icon="mdi-circle"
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
    <v-container ref="results" class="py-6 home-results">
      <div class="home-section-head">
        <div>
          <span class="home-eyebrow">{{
            aux ? 'Resultados de búsqueda' : 'Para ti'
          }}</span>
          <h2 class="home-title">
            <template v-if="aux">“{{ search }}”</template>
            <template v-else>Productos destacados</template>
          </h2>
          <p v-if="aux && !searching" class="home-results__count">
            {{ resultsText }}
          </p>
        </div>
        <v-btn
          v-if="aux"
          text
          rounded
          color="primary"
          class="text-none font-weight-bold"
          @click="clearSearch"
        >
          <v-icon left small>mdi-close</v-icon>
          Limpiar búsqueda
        </v-btn>
        <v-btn
          v-else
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

      <div v-if="searching" class="home-searching">
        <v-progress-circular indeterminate color="primary" size="32" />
        <span>Buscando productos…</span>
      </div>

      <v-row v-else-if="productComponent && products.length" class="home-grid">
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
        <v-icon size="48" color="grey lighten-1">{{
          aux ? 'mdi-magnify-remove-outline' : 'mdi-package-variant'
        }}</v-icon>
        <p class="mt-3 mb-0">
          {{
            searchError
              ? 'No pudimos buscar en este momento. Inténtalo de nuevo.'
              : aux
              ? 'No encontramos productos para tu búsqueda.'
              : 'Aún no hay productos disponibles.'
          }}
        </p>
        <p v-if="aux && !searchError" class="home-empty__hint">
          Revisa la ortografía o prueba con otra palabra, como la marca.
        </p>
        <v-btn
          v-if="aux"
          rounded
          outlined
          color="primary"
          class="text-none mt-4"
          @click="clearSearch"
        >
          Ver todos los productos
        </v-btn>
      </div>

      <div
        v-if="!searching && pagination.hasNextPage"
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

const PAGE_SIZE = 16
const MIN_SEARCH = 2

function normalizeQuery(value) {
  const v = Array.isArray(value) ? value[0] : value
  return String(v || '').trim().replace(/\s+/g, ' ').slice(0, 60)
}
function searchUrl(q) {
  return `/product/searchProduct/${encodeURIComponent(q)}`
}
function toPagination(page) {
  return {
    totalDocs: page.totalDocs || 0,
    hasNextPage: !!page.hasNextPage,
    hasPrevPage: !!page.hasPrevPage,
    nextPage: page.nextPage || null,
    page: page.page || 1,
    pagingCounter: page.pagingCounter,
    prevPage: page.prevPage || null,
  }
}

export default {
  components: { Category },
  async asyncData({ $axios, query }) {
    const q = normalizeQuery(query.q)
    const searching = q.length >= MIN_SEARCH
    const [categories, products, banners] = await Promise.all([
      $axios.$get(`/category/getAll`).catch(() => null),
      $axios
        .$get(searching ? searchUrl(q) : '/product/getAll', {
          params: { limit: PAGE_SIZE },
        })
        .catch(() => null),
      $axios.$get('/banner/getAll').catch(() => null),
    ])
    const page = (products && products.data) || {}
    return {
      categories: (categories && categories.data) || [],
      banners: (banners && banners.data) || [],
      products: page.products || [],
      pagination: toPagination(page),
      search: searching ? q : '',
      aux: searching,
    }
  },
  data() {
    return {
      loading: false,
      categories: [],
      search: '',
      products: [],
      aux: false,
      searching: false,
      searchError: false,
      searchId: 0,
      pagination: {},
      dialogPoster: false,
      // Proporción (ancho / alto) del banner más alto: en el celular el
      // carrusel toma esa forma para que el banner llene el recuadro
      heroRatio: null,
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
    resultsText() {
      const n = this.pagination.totalDocs || this.products.length
      if (!n) return ''
      return n === 1 ? '1 producto encontrado' : `${n} productos encontrados`
    },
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
  watch: {
    '$route.query.q'(value) {
      this.runSearch(normalizeQuery(value), true)
    },
  },
  mounted() {
    this.measureBanners()
    this.$root.$on('home:scroll-to-results', this.scrollToResults)
    // Si se llegó con ?q= desde otra página, mostrar los resultados
    // (después de que Nuxt restablezca el scroll al cambiar de página)
    if (this.aux) this.scrollTimer = setTimeout(this.scrollToResults, 450)
  },
  beforeDestroy() {
    clearTimeout(this.scrollTimer)
    this.$root.$off('home:scroll-to-results', this.scrollToResults)
  },

  methods: {
    optimizeImage,
    measureBanners() {
      const ratios = []
      const list = this.banners.filter((b) => b && b.image)
      list.forEach((b) => {
        const img = new Image()
        img.onload = () => {
          if (img.naturalWidth && img.naturalHeight) {
            ratios.push(img.naturalWidth / img.naturalHeight)
            this.heroRatio = Math.min(...ratios).toFixed(3)
          }
        }
        img.src = optimizeImage(b.image, 200)
      })
    },
    // Busca (o vuelve al listado normal) cuando cambia ?q= en la URL.
    // Solo se aplica la respuesta de la última búsqueda pedida.
    async runSearch(q, scroll) {
      const searching = q.length >= MIN_SEARCH
      if (searching === this.aux && q === this.search && !this.searchError) return
      const id = ++this.searchId
      this.searching = true
      this.searchError = false
      this.search = searching ? q : ''
      this.aux = searching
      if (scroll && searching) this.$nextTick(this.scrollToResults)
      try {
        const res = await this.$axios.$get(
          searching ? searchUrl(q) : '/product/getAll',
          { params: { limit: PAGE_SIZE } }
        )
        if (id !== this.searchId) return
        const page = (res && res.data) || {}
        this.products = page.products || []
        this.pagination = toPagination(page)
      } catch (error) {
        if (id !== this.searchId) return
        this.products = []
        this.pagination = {}
        this.searchError = true
      } finally {
        if (id === this.searchId) this.searching = false
      }
    },

    clearSearch() {
      const query = { ...this.$route.query }
      delete query.q
      this.$router.replace({ path: '/', query }).catch(() => {})
    },

    scrollToResults() {
      const el = this.$refs.results && (this.$refs.results.$el || this.$refs.results)
      if (!el || !el.getBoundingClientRect) return
      // Deja espacio para la barra superior fija
      const top = el.getBoundingClientRect().top + window.pageYOffset - 72
      window.scrollTo({ top, behavior: 'smooth' })
    },

    async loadMoreProducts() {
      if (this.pagination.nextPage == null || this.loading) return
      const id = this.searchId
      this.loading = true
      try {
        const res = await this.$axios.$get(
          this.aux ? searchUrl(this.search) : '/product/getAll',
          { params: { limit: PAGE_SIZE, page: this.pagination.nextPage } }
        )
        if (id !== this.searchId) return
        const page = (res && res.data) || {}
        const seen = new Set(this.products.map((p) => p._id))
        ;(page.products || []).forEach((p) => {
          if (!seen.has(p._id)) this.products.push(p)
        })
        this.pagination = toPagination(page)
      } catch (error) {
        this.$swal &&
          this.$swal({
            icon: 'error',
            title: 'No se pudieron cargar más productos',
            text: 'Inténtalo de nuevo.',
            timer: 2500,
            showConfirmButton: false,
          })
      } finally {
        this.loading = false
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
    /* Alto según la forma real del banner (ancho del recuadro / proporción) */
    height: clamp(
      120px,
      calc((100vw - 24px) / var(--hero-ratio, 1.6)),
      260px
    ) !important;
  }
}

.home-hero ::v-deep .v-carousel__controls {
  height: 32px;
}
.home-hero ::v-deep .v-carousel__controls .v-btn {
  color: #fff !important;
  width: 20px;
  height: 20px;
  margin: 0 2px !important;
}
.home-hero ::v-deep .v-carousel__controls .v-btn .v-icon {
  font-size: 9px !important;
  opacity: 0.55;
}
.home-hero ::v-deep .v-carousel__controls .v-btn--active .v-icon {
  opacity: 1;
}
.home-hero ::v-deep .v-carousel__controls .v-btn::before {
  display: none;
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
.home-empty__hint {
  margin: 4px 0 0;
  font-size: 0.85rem;
}

/* Resultados de búsqueda */
.home-results {
  scroll-margin-top: 72px;
}
.home-results__count {
  margin: 4px 0 0;
  color: #6b7490;
  font-size: 0.9rem;
}
.home-searching {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 56px 16px;
  color: #6b7490;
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
  .home-hero ::v-deep .v-carousel__controls {
    height: 24px;
  }
  .home-perk__text {
    display: none;
  }
  /* Beneficios: más compactos para que el texto no toque el borde */
  .home-perks {
    gap: 8px;
    padding: 12px;
  }
  .home-perk {
    gap: 10px;
    padding: 4px;
    min-width: 0;
  }
  .home-perk__icon {
    width: 38px;
    height: 38px;
    border-radius: 12px;
  }
  .home-perk__title {
    font-size: 0.8rem;
    line-height: 1.3;
    overflow-wrap: anywhere;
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
