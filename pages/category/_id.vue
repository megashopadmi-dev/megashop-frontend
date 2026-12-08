<template>
  <div class="cat">
    <!-- Encabezado de la categoría -->
    <section class="cat-hero">
      <v-container class="pt-6 pb-2">
        <nav class="cat-crumbs">
          <button type="button" class="cat-back" @click="to">
            <v-icon small>mdi-arrow-left</v-icon>
          </button>
          <NuxtLink to="/">Inicio</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <span class="cat-crumbs__current">{{ category.name || 'Categoría' }}</span>
        </nav>

        <div class="cat-head">
          <div v-if="category.image" class="cat-head__img">
            <v-img :src="optimizeImage(category.image, 240)" aspect-ratio="1" />
          </div>
          <div>
            <span class="cat-eyebrow">Categoría</span>
            <h1 class="cat-title">{{ category.name || 'Productos' }}</h1>
            <p class="cat-sub">
              <template v-if="category.description"
                >{{ category.description }} ·
              </template>
              {{ products.length }}
              {{ products.length === 1 ? 'producto' : 'productos' }}
            </p>
          </div>
        </div>
      </v-container>
    </section>

    <v-container class="pt-4 pb-12">
      <v-row>
        <!-- Filtros -->
        <v-col cols="12" md="3">
          <v-btn
            block
            rounded
            outlined
            color="primary"
            class="text-none font-weight-bold d-md-none mb-3"
            @click="showFilters = !showFilters"
          >
            <v-icon left>mdi-tune-variant</v-icon>
            {{ showFilters ? 'Ocultar filtros' : 'Filtros' }}
            <span v-if="activeFilters" class="cat-count">{{ activeFilters }}</span>
          </v-btn>

          <aside
            class="cat-filters"
            :class="{ 'is-open': showFilters }"
            aria-label="Filtros"
          >
            <div class="cat-filters__head">
              <h2>Filtros</h2>
              <button
                v-if="activeFilters"
                type="button"
                class="cat-link"
                @click="clearFilters"
              >
                Limpiar
              </button>
            </div>

            <div v-if="brands.length" class="cat-group">
              <h3>Marca</h3>
              <div class="cat-chips">
                <button
                  v-for="b in brands"
                  :key="b.name"
                  type="button"
                  class="cat-chip"
                  :class="{ 'is-active': selectedBrands.includes(b.name) }"
                  :aria-pressed="selectedBrands.includes(b.name)"
                  @click="toggleBrand(b.name)"
                >
                  {{ b.name }}
                  <span>{{ b.count }}</span>
                </button>
              </div>
            </div>

            <div v-if="priceBounds.max > priceBounds.min" class="cat-group">
              <h3>Precio</h3>
              <v-range-slider
                v-model="range"
                :min="priceBounds.min"
                :max="priceBounds.max"
                :step="priceStep"
                color="primary"
                track-color="#dfe5f3"
                hide-details
                class="mt-2"
              />
              <div class="cat-range">
                <label>
                  <span>Mín.</span>
                  <div class="cat-input">
                    $<input
                      v-model.number="range[0]"
                      type="number"
                      inputmode="decimal"
                      :min="priceBounds.min"
                      :max="range[1]"
                      aria-label="Precio mínimo"
                    />
                  </div>
                </label>
                <span class="cat-range__sep">—</span>
                <label>
                  <span>Máx.</span>
                  <div class="cat-input">
                    $<input
                      v-model.number="range[1]"
                      type="number"
                      inputmode="decimal"
                      :min="range[0]"
                      :max="priceBounds.max"
                      aria-label="Precio máximo"
                    />
                  </div>
                </label>
              </div>
            </div>

            <div class="cat-group">
              <h3>Disponibilidad</h3>
              <v-switch
                v-model="onlyInStock"
                inset
                dense
                hide-details
                color="primary"
                label="Solo con stock"
                class="mt-0"
              />
              <v-switch
                v-model="onlyPromo"
                inset
                dense
                hide-details
                color="primary"
                label="Solo en promoción"
              />
            </div>
          </aside>
        </v-col>

        <!-- Resultados -->
        <v-col cols="12" md="9">
          <div class="cat-toolbar">
            <span class="cat-results">
              <strong>{{ filtered.length }}</strong>
              {{ filtered.length === 1 ? 'resultado' : 'resultados' }}
            </span>
            <v-select
              v-model="sort"
              :items="sortOptions"
              item-text="text"
              item-value="value"
              solo
              flat
              dense
              rounded
              hide-details
              background-color="white"
              prepend-inner-icon="mdi-sort"
              class="cat-sort"
              :menu-props="{ offsetY: true }"
            />
          </div>

          <div v-if="activeFilters" class="cat-active">
            <button
              v-for="b in selectedBrands"
              :key="'b-' + b"
              type="button"
              class="cat-tag"
              @click="toggleBrand(b)"
            >
              {{ b }} <v-icon x-small>mdi-close</v-icon>
            </button>
            <button
              v-if="priceFiltered"
              type="button"
              class="cat-tag"
              @click="range = [priceBounds.min, priceBounds.max]"
            >
              ${{ money(range[0]) }} – ${{ money(range[1]) }}
              <v-icon x-small>mdi-close</v-icon>
            </button>
            <button
              v-if="onlyInStock"
              type="button"
              class="cat-tag"
              @click="onlyInStock = false"
            >
              Con stock <v-icon x-small>mdi-close</v-icon>
            </button>
            <button
              v-if="onlyPromo"
              type="button"
              class="cat-tag"
              @click="onlyPromo = false"
            >
              En promoción <v-icon x-small>mdi-close</v-icon>
            </button>
          </div>

          <v-row v-if="productComponent && filtered.length" class="cat-grid">
            <v-col
              v-for="product in filtered"
              :key="product._id"
              cols="6"
              sm="4"
              lg="3"
            >
              <component
                :is="productComponent"
                :product="product"
                :router="'/product/' + product._id"
              />
            </v-col>
          </v-row>

          <div v-else class="cat-empty">
            <v-icon size="48" color="grey lighten-1">mdi-package-variant</v-icon>
            <p class="mt-3 mb-4">
              {{
                products.length
                  ? 'Ningún producto coincide con los filtros.'
                  : 'Aún no hay productos en esta categoría.'
              }}
            </p>
            <v-btn
              v-if="products.length"
              rounded
              depressed
              color="primary"
              class="text-none font-weight-bold"
              @click="clearFilters"
              >Limpiar filtros</v-btn
            >
            <v-btn
              v-else
              rounded
              depressed
              color="primary"
              class="text-none font-weight-bold"
              nuxt
              to="/"
              >Ver todos los productos</v-btn
            >
          </div>
        </v-col>
      </v-row>

      <!-- Otras categorías -->
      <section v-if="otherCategories.length" class="mt-12">
        <span class="cat-eyebrow">Sigue explorando</span>
        <h2 class="cat-section-title">Otras categorías</h2>
        <Category :categories="otherCategories" />
      </section>
    </v-container>
  </div>
</template>

<script>
import Category from '../../components/Category.vue'
import Product from '../../components/Product.vue'
import ProductVip from '../../components/ProductVip.vue'
import ProductNetwork from '../../components/ProductNetwork.vue'
import { optimizeImage } from '../../utils/cloudinary'

export default {
  components: { Category },
  async asyncData({ $axios, params }) {
    const [categories, products, category] = await Promise.all([
      $axios.$get('/category/getAll').catch(() => ({ data: [] })),
      $axios.$get(`/product/getById/${params.id}`).catch(() => ({ data: [] })),
      $axios.$get(`/category/getOne/${params.id}`).catch(() => ({ data: {} })),
    ])
    return {
      categories: categories.data || [],
      products: products.data || [],
      category: category.data || {},
    }
  },
  data: () => ({
    categories: [],
    products: [],
    category: {},
    selectedBrands: [],
    range: [0, 0],
    onlyInStock: false,
    onlyPromo: false,
    sort: 'relevance',
    showFilters: false,
    sortOptions: [
      { text: 'Más relevantes', value: 'relevance' },
      { text: 'Menor precio', value: 'price-asc' },
      { text: 'Mayor precio', value: 'price-desc' },
      { text: 'Mayor descuento', value: 'discount' },
      { text: 'Nombre (A-Z)', value: 'name' },
    ],
  }),
  head() {
    return {
      title: this.category.name
        ? `${this.category.name} | Megashop`
        : 'Categoría | Megashop',
    }
  },
  computed: {
    // Tarjeta de producto según el rol del usuario (igual que el inicio)
    productComponent() {
      const user = this.$auth.user
      if (!user) return Product
      if (user.role === 'vip') return ProductVip
      if (user.role === 'networking') return ProductNetwork
      return Product
    },
    brands() {
      const counts = {}
      this.products.forEach((p) => {
        if (p.brand) counts[p.brand] = (counts[p.brand] || 0) + 1
      })
      return Object.keys(counts)
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ name, count: counts[name] }))
    },
    priceBounds() {
      const prices = this.products.map((p) => this.priceOf(p))
      if (!prices.length) return { min: 0, max: 0 }
      return {
        min: Math.floor(Math.min(...prices)),
        max: Math.ceil(Math.max(...prices)),
      }
    },
    priceStep() {
      const span = this.priceBounds.max - this.priceBounds.min
      return span > 1000 ? 10 : 1
    },
    priceFiltered() {
      return (
        this.priceBounds.max > this.priceBounds.min &&
        (this.range[0] > this.priceBounds.min ||
          this.range[1] < this.priceBounds.max)
      )
    },
    activeFilters() {
      return (
        this.selectedBrands.length +
        (this.priceFiltered ? 1 : 0) +
        (this.onlyInStock ? 1 : 0) +
        (this.onlyPromo ? 1 : 0)
      )
    },
    filtered() {
      const [min, max] = this.range
      const list = this.products.filter((p) => {
        if (this.selectedBrands.length && !this.selectedBrands.includes(p.brand))
          return false
        const price = this.priceOf(p)
        if (this.priceFiltered && (price < min || price > max)) return false
        if (this.onlyInStock && !(Number(p.cant) >= 1)) return false
        if (this.onlyPromo && !p.promotion) return false
        return true
      })
      const byPrice = (a, b) => this.priceOf(a) - this.priceOf(b)
      switch (this.sort) {
        case 'price-asc':
          return list.sort(byPrice)
        case 'price-desc':
          return list.sort((a, b) => byPrice(b, a))
        case 'discount':
          return list.sort((a, b) => this.discountOf(b) - this.discountOf(a))
        case 'name':
          return list.sort((a, b) => String(a.name).localeCompare(b.name))
        default:
          return list
      }
    },
    otherCategories() {
      return this.categories.filter((c) => c._id !== this.$route.params.id)
    },
  },
  watch: {
    priceBounds: {
      immediate: true,
      handler(b) {
        this.range = [b.min, b.max]
      },
    },
  },
  methods: {
    optimizeImage,
    to() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/')
    },
    // Precio que ve este usuario (misma regla que las tarjetas)
    priceOf(p) {
      const pvp = Number(p.pricePvp) || 0
      if (p.promotion && p.promotion.value) {
        return p.promotion.typePromotion === 'percentaje'
          ? pvp - pvp * (p.promotion.value / 100)
          : pvp - p.promotion.value
      }
      const role = this.$auth.user && this.$auth.user.role
      if (role === 'vip') return Number(p.priceVipValue) || pvp
      if (role === 'networking') return Number(p.pricePartnetValue) || pvp
      return pvp
    },
    discountOf(p) {
      const pvp = Number(p.pricePvp) || 0
      return pvp ? (pvp - this.priceOf(p)) / pvp : 0
    },
    money(value) {
      const num = Number(value)
      if (Number.isNaN(num)) return value
      return num.toLocaleString('en-US', { maximumFractionDigits: 2 })
    },
    toggleBrand(name) {
      const i = this.selectedBrands.indexOf(name)
      if (i === -1) this.selectedBrands.push(name)
      else this.selectedBrands.splice(i, 1)
    },
    clearFilters() {
      this.selectedBrands = []
      this.range = [this.priceBounds.min, this.priceBounds.max]
      this.onlyInStock = false
      this.onlyPromo = false
    },
  },
}
</script>

<style lang="scss" scoped>
$ink: #1c2340;
$muted: #6b7490;
$primary: #2b4ba3;
$accent: #4f7cff;
$line: #eef0f5;

.cat {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
}

/* Migas de pan */
.cat-crumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.82rem;
  color: $muted;
  margin-bottom: 20px;

  a {
    color: $muted;
    text-decoration: none;
    &:hover {
      color: $primary;
    }
  }
}
.cat-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.cat-back {
  width: 34px;
  height: 34px;
  margin-right: 6px;
  border-radius: 50%;
  background: #fff;
  border: 1px solid $line;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: box-shadow 0.2s ease;
  &:hover {
    box-shadow: 0 8px 18px -10px rgba(43, 75, 163, 0.6);
  }
}

/* Encabezado */
.cat-head {
  display: flex;
  align-items: center;
  gap: 18px;
}
.cat-head__img {
  flex: none;
  width: 76px;
  height: 76px;
  border-radius: 20px;
  overflow: hidden;
  background: #eaf0ff;
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.55);
}
.cat-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 4px;
}
.cat-title {
  font-size: clamp(1.7rem, 3.4vw, 2.4rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: $ink;
}
.cat-sub {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.92rem;
}
.cat-section-title {
  font-size: clamp(1.4rem, 2.4vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  margin-bottom: 14px;
}

/* Filtros */
.cat-filters {
  position: sticky;
  top: 84px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  padding: 18px 18px 6px;
}
.cat-filters__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;

  h2 {
    font-size: 1.05rem;
    font-weight: 800;
    color: $ink;
  }
}
.cat-link {
  font-size: 0.82rem;
  font-weight: 700;
  color: $primary;
}
.cat-group {
  padding: 14px 0;
  border-top: 1px solid $line;

  &:first-of-type {
    border-top: 0;
  }
  h3 {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: $muted;
    margin-bottom: 10px;
  }
}
.cat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #d8dde9;
  background: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  color: $ink;
  transition: all 0.2s ease;

  span {
    font-size: 0.72rem;
    color: $muted;
  }
  &:hover {
    border-color: $primary;
  }
  &.is-active {
    background: $primary;
    border-color: $primary;
    color: #fff;
    span {
      color: rgba(255, 255, 255, 0.75);
    }
  }
}
.cat-range {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  margin-top: 6px;

  label {
    flex: 1;
    font-size: 0.72rem;
    color: $muted;
  }
}
.cat-range__sep {
  padding-bottom: 10px;
  color: $muted;
}
.cat-input {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: 4px;
  padding: 0 12px;
  height: 40px;
  border: 1px solid #d8dde9;
  border-radius: 12px;
  color: $muted;
  font-size: 0.9rem;

  input {
    width: 100%;
    min-width: 0;
    outline: none;
    color: $ink;
    font-weight: 600;
  }
  &:focus-within {
    border-color: $primary;
  }
}
.cat-count {
  margin-left: 8px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: $primary;
  color: #fff;
  font-size: 0.72rem;
  line-height: 20px;
}

/* Barra de resultados */
.cat-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.cat-results {
  color: $muted;
  font-size: 0.92rem;
  strong {
    color: $ink;
  }
}
.cat-sort {
  max-width: 230px;
  border: 1px solid #d8dde9;
  border-radius: 999px;
}
.cat-active {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.cat-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px 5px 12px;
  border-radius: 999px;
  background: #eaf0ff;
  color: $primary;
  font-size: 0.8rem;
  font-weight: 600;

  .v-icon {
    color: $primary;
  }
}

/* Estado vacío */
.cat-empty {
  text-align: center;
  color: $muted;
  padding: 56px 16px;
  border: 1px dashed #d8dde9;
  border-radius: 20px;
  background: #fff;
}

@media (max-width: 960px) {
  .cat-filters {
    display: none;
    position: static;
    margin-bottom: 8px;
    &.is-open {
      display: block;
    }
  }
}

@media (max-width: 600px) {
  .cat-head__img {
    width: 60px;
    height: 60px;
    border-radius: 16px;
  }
  .cat-grid {
    margin: 0 -6px;
  }
  .cat-grid > .col {
    padding: 6px;
  }
  .cat-sort {
    max-width: 190px;
  }
}
</style>
