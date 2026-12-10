<template>
  <div class="pr">
    <v-container class="pt-6 pb-14">
      <!-- Encabezado -->
      <header class="pr-hero">
        <div class="pr-hero__text">
          <span class="pr-hero__eyebrow">
            <v-icon x-small color="white">mdi-tag-heart-outline</v-icon>
            Ofertas Megashop
          </span>
          <h1 class="pr-hero__title">Promociones</h1>
          <p class="pr-hero__sub">
            Descuentos por tiempo limitado en productos seleccionados.
            Aprovéchalos antes de que terminen.
          </p>
        </div>
        <div v-if="active.length" class="pr-hero__count">
          <b>{{ active.length }}</b>
          <span>{{ active.length === 1 ? 'promoción activa' : 'promociones activas' }}</span>
        </div>
      </header>

      <!-- Filtros -->
      <div v-if="active.length > 1" class="pr-toolbar">
        <v-text-field
          v-model="query"
          class="pr-search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar promoción"
          solo
          flat
          dense
          rounded
          clearable
          hide-details
        />
        <v-btn-toggle v-model="sort" mandatory rounded dense class="pr-sort">
          <v-btn value="ending" small class="text-none">Terminan pronto</v-btn>
          <v-btn value="discount" small class="text-none">Mayor descuento</v-btn>
        </v-btn-toggle>
      </div>

      <!-- Listado -->
      <v-row v-if="visible.length">
        <v-col v-for="p in visible" :key="p._id" cols="12" sm="6" md="4" lg="3">
          <article class="pr-card">
            <component
              :is="p.product ? 'NuxtLink' : 'div'"
              :to="p.product ? `/product/${p.product._id}` : undefined"
              class="pr-card__media"
            >
              <img :src="optimizeImage(p.image, 600)" :alt="p.name" loading="lazy" />
              <span v-if="discountLabel(p)" class="pr-badge">{{ discountLabel(p) }}</span>
              <span class="pr-time" :class="{ 'is-urgent': daysLeft(p) <= 2 }">
                <v-icon x-small>mdi-clock-outline</v-icon>
                {{ timeLeftText(p) }}
              </span>
            </component>
            <div class="pr-card__body">
              <small v-if="p.product && p.product.name" class="pr-card__product">{{ p.product.name }}</small>
              <h2 class="pr-card__title">{{ p.name }}</h2>
              <p class="pr-card__desc">{{ p.description }}</p>
              <div class="pr-card__foot">
                <span class="pr-card__date">
                  <v-icon x-small color="#6b7490">mdi-calendar-outline</v-icon>
                  Hasta el {{ formatDate(p.timeFinish) }}
                </span>
                <v-btn
                  v-if="p.product"
                  small
                  rounded
                  depressed
                  color="primary"
                  class="text-none font-weight-bold"
                  nuxt
                  :to="`/product/${p.product._id}`"
                >
                  Ver producto
                  <v-icon right small>mdi-arrow-right</v-icon>
                </v-btn>
              </div>
            </div>
          </article>
        </v-col>
      </v-row>

      <!-- Sin resultados de búsqueda -->
      <div v-else-if="active.length" class="pr-empty">
        <v-icon size="40" color="primary">mdi-magnify-close</v-icon>
        <h2>No encontramos promociones con “{{ query }}”</h2>
        <v-btn rounded text color="primary" class="text-none font-weight-bold" @click="query = ''">
          Ver todas
        </v-btn>
      </div>

      <!-- Sin promociones -->
      <div v-else class="pr-empty">
        <span class="pr-empty__icon"><v-icon size="36" color="primary">mdi-tag-off-outline</v-icon></span>
        <h2>Por ahora no hay promociones activas</h2>
        <p>
          Estamos preparando nuevas ofertas. Mientras tanto, explora el catálogo
          o síguenos en redes para enterarte primero.
        </p>
        <div class="pr-empty__actions">
          <v-btn rounded depressed large color="primary" class="text-none font-weight-bold" nuxt to="/">
            <v-icon left>mdi-storefront-outline</v-icon>
            Ir a la tienda
          </v-btn>
          <v-btn
            rounded
            outlined
            large
            color="primary"
            class="text-none font-weight-bold"
            href="https://www.instagram.com/megashopec/"
            target="_blank"
            rel="noopener"
          >
            <v-icon left>mdi-instagram</v-icon>
            Seguir en Instagram
          </v-btn>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script>
import { optimizeImage } from '../../utils/cloudinary'

export default {
  async asyncData({ $axios }) {
    try {
      const res = await $axios.$get('/promotion/getAll')
      return { promotions: (res && Array.isArray(res.data) && res.data) || [] }
    } catch (error) {
      return { promotions: [] }
    }
  },
  data: () => ({
    promotions: [],
    query: '',
    sort: 'ending',
  }),
  head() {
    return {
      title: 'Promociones',
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: 'Promociones y descuentos por tiempo limitado en Megashop.',
        },
      ],
    }
  },
  computed: {
    // El backend ya filtra por fechas; aquí se descartan las que vencieron hoy
    active() {
      return this.promotions.filter((p) => p && p.state !== false && this.daysLeft(p) >= 0)
    },
    visible() {
      const q = (this.query || '').trim().toLowerCase()
      const list = this.active.filter((p) => {
        if (!q) return true
        const text = `${p.name} ${p.description} ${(p.product && p.product.name) || ''}`
        return text.toLowerCase().includes(q)
      })
      const byEnd = (a, b) => this.endTime(a) - this.endTime(b)
      const byDiscount = (a, b) => this.discountScore(b) - this.discountScore(a)
      return [...list].sort(this.sort === 'discount' ? byDiscount : byEnd)
    },
  },
  methods: {
    optimizeImage,
    endTime(p) {
      // timeFinish es "YYYY-MM-DD": la promoción vale todo ese día
      const d = this.$dayjs(String(p.timeFinish || '').slice(0, 10))
      return d.isValid() ? d.endOf('day').valueOf() : Infinity
    },
    // Días de calendario hasta el último día: 0 = termina hoy, 1 = mañana
    daysLeft(p) {
      const end = this.$dayjs(String(p.timeFinish || '').slice(0, 10))
      if (!end.isValid()) return Infinity
      return end.startOf('day').diff(this.$dayjs().startOf('day'), 'day')
    },
    timeLeftText(p) {
      const days = this.daysLeft(p)
      if (days === Infinity) return 'Por tiempo limitado'
      if (days <= 0) return 'Termina hoy'
      if (days === 1) return 'Termina mañana'
      return `Quedan ${days} días`
    },
    discountLabel(p) {
      const v = Number(p.value) || 0
      if (v <= 0) return ''
      if (p.typePromotion === 'percentage') return `-${v}%`
      return `-$${v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
    },
    // Para ordenar: el porcentaje se compara contra el precio del producto si lo hay
    discountScore(p) {
      const v = Number(p.value) || 0
      if (p.typePromotion === 'percentage') return v
      const price = Number(p.product && p.product.pricePvp) || 0
      return price ? (v / price) * 100 : v
    },
    formatDate(value) {
      const d = this.$dayjs(String(value || '').slice(0, 10))
      return d.isValid() ? d.format('DD/MM/YYYY') : value || '—'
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

.pr {
  background: #f7f8fc;
  min-height: 70vh;
}

/* Encabezado */
.pr-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  padding: 34px 36px;
  margin-bottom: 22px;
  border-radius: 28px;
  color: #fff;
  background: radial-gradient(110% 150% at 100% 0%, rgba(255, 180, 60, 0.45) 0%, rgba(255, 180, 60, 0) 50%),
    radial-gradient(90% 120% at 0% 100%, rgba(79, 124, 255, 0.6) 0%, rgba(79, 124, 255, 0) 60%),
    linear-gradient(135deg, #1f347a 0%, $primary 100%);
  box-shadow: 0 26px 48px -32px rgba(28, 35, 64, 0.75);
}
.pr-hero__text {
  max-width: 560px;
}
.pr-hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.pr-hero__title {
  font-size: clamp(1.9rem, 4vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  margin: 12px 0 8px;
}
.pr-hero__sub {
  margin: 0;
  opacity: 0.88;
  font-size: 1rem;
}
.pr-hero__count {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 22px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.22);
  b {
    font-size: 2rem;
    font-weight: 800;
    line-height: 1;
  }
  span {
    font-size: 0.8rem;
    opacity: 0.85;
    margin-top: 4px;
  }
}

/* Filtros */
.pr-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
}
.pr-search {
  max-width: 360px;
  ::v-deep .v-input__control > .v-input__slot {
    border: 1px solid $line;
  }
}
.pr-sort {
  border: 1px solid $line;
}

/* Tarjeta */
.pr-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid $line;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
  transition: transform 0.2s, box-shadow 0.2s;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 26px 44px -28px rgba(28, 35, 64, 0.5);
    .pr-card__media img {
      transform: scale(1.04);
    }
  }
}
.pr-card__media {
  position: relative;
  display: block;
  aspect-ratio: 4 / 3;
  background: #f2f4fa;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    transition: transform 0.35s;
  }
}
.pr-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #e5484d;
  color: #fff;
  font-weight: 800;
  font-size: 0.95rem;
  box-shadow: 0 8px 18px -8px rgba(229, 72, 77, 0.8);
}
.pr-time {
  position: absolute;
  bottom: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  color: $ink;
  font-size: 0.75rem;
  font-weight: 700;
  .v-icon {
    color: inherit !important;
  }
  &.is-urgent {
    background: #fff4e0;
    color: #b86e00;
  }
}
.pr-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px 18px 18px;
}
.pr-card__product {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: $accent;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pr-card__title {
  font-size: 1.05rem;
  font-weight: 800;
  color: $ink;
  line-height: 1.3;
  margin-bottom: 6px;
}
.pr-card__desc {
  color: $muted;
  font-size: 0.88rem;
  margin-bottom: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pr-card__foot {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
.pr-card__date {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  color: $muted;
}

/* Vacío */
.pr-empty {
  text-align: center;
  padding: 56px 20px;
  background: #fff;
  border: 1px dashed #d8dde9;
  border-radius: 24px;
  h2 {
    font-size: 1.3rem;
    font-weight: 800;
    color: $ink;
    margin-top: 14px;
  }
  p {
    color: $muted;
    max-width: 460px;
    margin: 8px auto 22px;
  }
}
.pr-empty__icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #eef2ff;
  display: inline-grid;
  place-items: center;
}
.pr-empty__actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

@media (max-width: 600px) {
  .pr-hero {
    padding: 24px 20px;
  }
  .pr-hero__count {
    flex-direction: row;
    gap: 8px;
    padding: 10px 16px;
    b {
      font-size: 1.3rem;
    }
  }
  .pr-search {
    max-width: none;
    width: 100%;
  }
}
</style>
