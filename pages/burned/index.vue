<template>
  <div class="brn">
    <v-container class="pt-6 pb-12">
      <!-- Migas de pan -->
      <nav class="brn-crumbs" aria-label="Ruta de navegación">
        <button class="brn-back" aria-label="Volver" @click="to">
          <v-icon small color="#1c2340">mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/">Inicio</NuxtLink>
        <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
        <span class="brn-crumbs__current">Burned</span>
      </nav>

      <!-- Encabezado -->
      <section class="brn-hero">
        <div class="brn-hero__text">
          <span class="brn-eyebrow">Seminuevos · Burned</span>
          <h1 class="brn-title">Productos usados con estado calificado</h1>
          <p class="brn-sub">
            Equipos de segunda mano con su estado físico y funcional evaluado
            del 1 al 10, tiempo de uso y accesorios incluidos.
          </p>
        </div>
        <ul class="brn-perks">
          <li>
            <span class="brn-perks__icon"
              ><v-icon small color="#2b4ba3">mdi-star-half-full</v-icon></span
            >
            Estado del 1 al 10
          </li>
          <li>
            <span class="brn-perks__icon"
              ><v-icon small color="#2b4ba3">mdi-clock-outline</v-icon></span
            >
            Tiempo de uso declarado
          </li>
          <li>
            <span class="brn-perks__icon"
              ><v-icon small color="#2b4ba3">mdi-whatsapp</v-icon></span
            >
            Contacto directo
          </li>
        </ul>
      </section>

      <!-- Vender un seminuevo -->
      <section class="brn-sell">
        <span class="brn-sell__icon"><v-icon color="white">mdi-cash-plus</v-icon></span>
        <div class="brn-sell__text">
          <b>¿Tienes tecnología o un vehículo seminuevo para vender?</b>
          <small>
            <v-icon x-small color="#b86e00">mdi-file-document-check-outline</v-icon>
            Solo aceptamos productos con <strong>factura o documentos de propiedad</strong>.
            Revisamos cada solicitud antes de publicarla.
          </small>
        </div>
        <v-btn rounded depressed large color="primary" class="brn-sell__btn text-none font-weight-bold" nuxt to="/burned/vender">
          <v-icon left>mdi-upload-outline</v-icon>
          Vender mi seminuevo
        </v-btn>
      </section>

      <!-- Controles -->
      <section class="brn-controls">
        <label class="brn-search">
          <v-icon color="#6b7490">mdi-magnify</v-icon>
          <input
            v-model.trim="search"
            type="search"
            placeholder="Buscar producto usado"
            aria-label="Buscar producto usado"
          />
          <button
            v-if="search"
            class="brn-search__clear"
            aria-label="Limpiar búsqueda"
            @click="search = ''"
          >
            <v-icon small color="#6b7490">mdi-close</v-icon>
          </button>
        </label>
        <v-select
          v-model="sort"
          :items="sortOptions"
          item-text="text"
          item-value="value"
          prepend-inner-icon="mdi-sort"
          class="brn-sort"
          hide-details
          dense
          solo
          flat
          rounded
          aria-label="Ordenar"
        />
      </section>

      <div v-if="categories.length > 1" class="brn-chips">
        <button
          class="brn-chip"
          :class="{ 'is-active': !selectedCategory }"
          @click="selectedCategory = null"
        >
          Todos <span>{{ burned.length }}</span>
        </button>
        <button
          v-for="c in categories"
          :key="c.id"
          class="brn-chip"
          :class="{ 'is-active': selectedCategory === c.id }"
          @click="selectedCategory = c.id"
        >
          {{ c.name }} <span>{{ c.count }}</span>
        </button>
      </div>

      <div class="brn-toolbar">
        <p class="brn-count">
          <strong>{{ filtered.length }}</strong>
          {{ filtered.length === 1 ? 'producto' : 'productos' }}
        </p>
        <button
          v-if="selectedCategory || search"
          class="brn-link"
          @click="clearFilters"
        >
          Limpiar filtros
        </button>
      </div>

      <!-- Listado -->
      <v-row v-if="filtered.length">
        <v-col
          v-for="item in filtered"
          :key="item._id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <article class="brn-card">
            <NuxtLink
              :to="`/burned/${item._id}`"
              class="brn-card__link"
              :aria-label="`Ver ${item.name}`"
            >
              <div class="brn-card__media">
                <span class="brn-card__badge">Usado</span>
                <v-img
                  :src="optimizeImage(item.image, 500)"
                  :alt="item.name"
                  height="190"
                  contain
                />
              </div>
              <div class="brn-card__body">
                <span v-if="item.category && item.category.name" class="brn-card__tag">{{
                  item.category.name
                }}</span>
                <h2 class="brn-card__name">{{ item.name }}</h2>
                <p v-if="item.description" class="brn-card__desc">
                  {{ item.description }}
                </p>
                <p class="brn-card__price">{{ money(item.price) }}</p>

                <div class="brn-meters">
                  <div class="brn-meter">
                    <div class="brn-meter__label">
                      <span>Estado físico</span>
                      <strong>{{ score(item.stateFisico) }}/10</strong>
                    </div>
                    <div class="brn-meter__track">
                      <div
                        class="brn-meter__fill"
                        :class="levelClass(item.stateFisico)"
                        :style="{ width: `${score(item.stateFisico) * 10}%` }"
                      />
                    </div>
                  </div>
                  <div class="brn-meter">
                    <div class="brn-meter__label">
                      <span>Funcional</span>
                      <strong>{{ score(item.stateFunctional) }}/10</strong>
                    </div>
                    <div class="brn-meter__track">
                      <div
                        class="brn-meter__fill"
                        :class="levelClass(item.stateFunctional)"
                        :style="{
                          width: `${score(item.stateFunctional) * 10}%`,
                        }"
                      />
                    </div>
                  </div>
                </div>

                <ul class="brn-facts">
                  <li v-if="item.usageTime">
                    <v-icon x-small color="#6b7490">mdi-clock-outline</v-icon>
                    {{ item.usageTime }} de uso
                  </li>
                  <li v-if="item.include && item.include.trim()">
                    <v-icon x-small color="#6b7490">mdi-package-variant</v-icon>
                    Incluye: {{ item.include.trim() }}
                  </li>
                </ul>
              </div>
            </NuxtLink>
            <div class="brn-card__foot">
              <v-btn
                :to="`/burned/${item._id}`"
                small
                rounded
                depressed
                color="primary"
                class="text-none font-weight-bold"
              >
                Ver detalle
              </v-btn>
              <a
                v-if="whatsappLink(item)"
                :href="whatsappLink(item)"
                target="_blank"
                rel="noopener"
                class="brn-wa"
                :aria-label="`Consultar ${item.name} por WhatsApp`"
              >
                <v-icon small color="#25d366">mdi-whatsapp</v-icon>
                Consultar
              </a>
            </div>
          </article>
        </v-col>
      </v-row>

      <!-- Estado vacío -->
      <div v-else class="brn-empty">
        <div class="brn-empty__icon">
          <v-icon size="34" color="#2b4ba3">mdi-recycle</v-icon>
        </div>
        <h2>
          {{
            burned.length
              ? 'No encontramos productos con esos filtros'
              : 'Aún no hay productos usados publicados'
          }}
        </h2>
        <p>
          {{
            burned.length
              ? 'Prueba con otra categoría o cambia el texto de búsqueda.'
              : 'Vuelve pronto: aquí publicaremos equipos seminuevos con su estado calificado.'
          }}
        </p>
        <v-btn
          v-if="burned.length"
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold mt-2"
          @click="clearFilters"
        >
          Ver todos
        </v-btn>
        <v-btn
          v-else
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold mt-2"
          to="/"
        >
          Ir a la tienda
        </v-btn>
      </div>
    </v-container>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'

export default {
  async asyncData({ $axios }) {
    try {
      const burned = await $axios.$get('/burned/getAll')
      return { burned: (burned && burned.data) || [] }
    } catch (error) {
      return { burned: [] }
    }
  },
  data() {
    return {
      burned: [],
      search: '',
      selectedCategory: null,
      sort: 'recent',
      sortOptions: [
        { text: 'Más recientes', value: 'recent' },
        { text: 'Precio: menor a mayor', value: 'price-asc' },
        { text: 'Precio: mayor a menor', value: 'price-desc' },
        { text: 'Mejor estado', value: 'condition' },
      ],
    }
  },
  head() {
    return { title: 'Burned · Productos usados | Megashop' }
  },
  computed: {
    categories() {
      const map = {}
      this.burned.forEach((b) => {
        const c = b.category
        if (!c || !c._id) return
        if (!map[c._id]) map[c._id] = { id: c._id, name: c.name, count: 0 }
        map[c._id].count++
      })
      return Object.values(map).sort((a, b) => a.name.localeCompare(b.name))
    },
    filtered() {
      const q = this.normalize(this.search)
      const list = this.burned.filter((b) => {
        if (
          this.selectedCategory &&
          !(b.category && b.category._id === this.selectedCategory)
        )
          return false
        if (!q) return true
        return this.normalize(
          `${b.name} ${b.description || ''} ${
            (b.category && b.category.name) || ''
          }`
        ).includes(q)
      })
      const by = {
        'price-asc': (a, b) => Number(a.price) - Number(b.price),
        'price-desc': (a, b) => Number(b.price) - Number(a.price),
        condition: (a, b) =>
          this.score(b.stateFisico) +
          this.score(b.stateFunctional) -
          (this.score(a.stateFisico) + this.score(a.stateFunctional)),
        recent: (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      }
      return list.slice().sort(by[this.sort] || by.recent)
    },
  },
  methods: {
    optimizeImage,
    normalize(text) {
      return String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
    },
    score(value) {
      const n = Math.round(Number(value) || 0)
      return Math.min(10, Math.max(0, n))
    },
    levelClass(value) {
      const n = this.score(value)
      if (n >= 8) return 'is-high'
      if (n >= 5) return 'is-mid'
      return 'is-low'
    },
    money(value) {
      const n = Number(value) || 0
      return `$${n.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
        maximumFractionDigits: 2,
      })}`
    },
    whatsappLink(item) {
      let digits = String(item.whatsapp || '').replace(/\D/g, '')
      if (!digits) return ''
      if (digits.startsWith('0')) digits = digits.slice(1)
      if (!digits.startsWith('593')) digits = `593${digits}`
      const text = `Hola, me interesa el producto usado "${item.name}" (${this.money(
        item.price
      )}) que vi en Megashop.`
      return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    },
    clearFilters() {
      this.selectedCategory = null
      this.search = ''
    },
    to() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/')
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

.brn {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}

/* Migas de pan */
.brn-crumbs {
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
.brn-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.brn-back {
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
/* Vender un seminuevo */
.brn-sell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 18px 20px;
  margin-bottom: 22px;
  border-radius: 22px;
  background: linear-gradient(135deg, #eef2ff 0%, #f7f9ff 100%);
  border: 1px solid #d9e2fb;
}
.brn-sell__icon {
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #2b4ba3, #4f7cff);
  box-shadow: 0 10px 20px -12px rgba(43, 75, 163, 0.9);
}
.brn-sell__text {
  flex: 1 1 280px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  b {
    color: #1c2340;
    font-size: 1.02rem;
    font-weight: 800;
  }
  small {
    color: #6b7490;
    font-size: 0.85rem;
  }
  strong {
    color: #b86e00;
  }
}

.brn-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 24px;
}
.brn-hero__text {
  max-width: 640px;
}
.brn-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 4px;
}
.brn-title {
  font-size: clamp(1.6rem, 3.2vw, 2.3rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.12;
  color: $ink;
}
.brn-sub {
  margin: 8px 0 0;
  color: $muted;
  font-size: 0.95rem;
}
.brn-perks {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  li {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px 6px 6px;
    background: #fff;
    border: 1px solid $line;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    color: $ink;
  }
}
.brn-perks__icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #eef2fd;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Controles */
.brn-controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.brn-search {
  flex: 1 1 280px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 46px;
  padding: 0 14px;
  background: #fff;
  border: 1px solid #d8dde9;
  border-radius: 999px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus-within {
    border-color: $accent;
    box-shadow: 0 0 0 4px rgba(79, 124, 255, 0.12);
  }
  input {
    flex: 1;
    min-width: 0;
    outline: none;
    font-size: 0.92rem;
    color: $ink;
  }
  input::-webkit-search-cancel-button {
    display: none;
  }
}
.brn-search__clear {
  display: inline-flex;
}
.brn-sort {
  flex: 0 1 240px;
  ::v-deep .v-input__control {
    min-height: 46px !important;
  }
  ::v-deep .v-input__slot {
    border: 1px solid #d8dde9 !important;
    background: #fff !important;
  }
  ::v-deep .v-select__selection {
    font-size: 0.88rem;
    font-weight: 600;
    color: $ink;
  }
}

.brn-chips {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 6px;
  margin-bottom: 8px;
}
.brn-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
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

.brn-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.brn-count {
  margin: 0;
  color: $muted;
  font-size: 0.9rem;
  strong {
    color: $ink;
  }
}
.brn-link {
  font-size: 0.82rem;
  font-weight: 700;
  color: $primary;
}

/* Tarjeta */
.brn-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid $line;
  border-radius: 22px;
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 24px 40px -24px rgba(28, 35, 64, 0.35);
  }
}
.brn-card__link {
  flex: 1;
  display: block;
  text-decoration: none;
  color: inherit;
}
.brn-card__media {
  position: relative;
  padding: 14px;
  background: #f6f8fc;
}
.brn-card__badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1;
  padding: 4px 10px;
  border-radius: 999px;
  background: $ink;
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.brn-card__body {
  padding: 14px 18px 4px;
}
.brn-card__tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.brn-card__name {
  margin-top: 8px;
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.3;
  color: $ink;
}
.brn-card__desc {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: $muted;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.brn-card__price {
  margin: 8px 0 0;
  font-size: 1.35rem;
  font-weight: 800;
  color: $primary;
}

.brn-meters {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}
.brn-meter__label {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: $muted;
  margin-bottom: 4px;

  strong {
    color: $ink;
  }
}
.brn-meter__track {
  height: 6px;
  border-radius: 999px;
  background: $line;
  overflow: hidden;
}
.brn-meter__fill {
  height: 100%;
  border-radius: 999px;
  &.is-high {
    background: linear-gradient(90deg, #22b07d, #3ccf91);
  }
  &.is-mid {
    background: linear-gradient(90deg, $primary, $accent);
  }
  &.is-low {
    background: linear-gradient(90deg, #f0a43a, #f5c26b);
  }
}

.brn-facts {
  list-style: none;
  padding: 0;
  margin: 12px 0 0;
  display: grid;
  gap: 4px;

  li {
    font-size: 0.78rem;
    color: $muted;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

.brn-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px 16px;
  margin-top: 10px;
  border-top: 1px solid $line;
}
.brn-wa {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #e7f8ee;
  color: #15803d;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s ease;
  &:hover {
    transform: translateY(-2px);
  }
}

/* Vacío */
.brn-empty {
  text-align: center;
  padding: 56px 20px;
  background: #fff;
  border: 1px dashed #d8dde9;
  border-radius: 24px;

  h2 {
    font-size: 1.2rem;
    font-weight: 800;
    color: $ink;
    margin-top: 14px;
  }
  p {
    max-width: 440px;
    margin: 6px auto 0;
    color: $muted;
    font-size: 0.92rem;
  }
}
.brn-empty__icon {
  width: 72px;
  height: 72px;
  margin: 0 auto;
  border-radius: 50%;
  background: #eef2fd;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 600px) {
  .brn-sell__btn {
    width: 100%;
  }
  .brn-perks {
    flex-wrap: nowrap;
    overflow-x: auto;
    width: 100%;
    padding-bottom: 4px;
    li {
      flex: none;
    }
  }
  .brn-sort {
    flex: 1 1 100%;
  }
}
</style>
