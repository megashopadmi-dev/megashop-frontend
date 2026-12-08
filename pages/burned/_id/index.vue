<template>
  <div class="bd">
    <v-container class="pt-6 pb-12">
      <!-- Migas de pan -->
      <nav class="bd-crumbs" aria-label="Ruta de navegación">
        <button class="bd-back" aria-label="Volver" @click="to">
          <v-icon small color="#1c2340">mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/">Inicio</NuxtLink>
        <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
        <NuxtLink to="/burned">Burned</NuxtLink>
        <template v-if="burned._id">
          <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
          <span class="bd-crumbs__current">{{ burned.name }}</span>
        </template>
      </nav>

      <!-- No encontrado -->
      <div v-if="!burned._id" class="bd-empty">
        <div class="bd-empty__icon">
          <v-icon size="34" color="#2b4ba3">mdi-recycle</v-icon>
        </div>
        <h2>No encontramos este producto usado</h2>
        <p>Puede que ya se haya vendido o que el enlace no sea correcto.</p>
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold mt-2"
          to="/burned"
        >
          Ver productos usados
        </v-btn>
      </div>

      <template v-else>
        <v-row>
          <!-- Imagen -->
          <v-col cols="12" md="6">
            <div class="bd-gallery">
              <span class="bd-badge">Usado</span>
              <button
                class="bd-zoom"
                aria-label="Ampliar imagen"
                @click="zoom = true"
              >
                <v-icon small color="#1c2340">mdi-magnify-plus-outline</v-icon>
              </button>
              <v-img
                :src="optimizeImage(burned.image, 1200)"
                :alt="burned.name"
                aspect-ratio="1"
                contain
                eager
                class="bd-gallery__img"
                @click="zoom = true"
              >
                <template #placeholder>
                  <div class="bd-skeleton" />
                </template>
              </v-img>
            </div>
          </v-col>

          <!-- Información -->
          <v-col cols="12" md="6">
            <div class="bd-info">
              <span class="bd-eyebrow">
                Seminuevo
                <template v-if="burned.category && burned.category.name">
                  · {{ burned.category.name }}
                </template>
              </span>
              <h1 class="bd-title">{{ burned.name }}</h1>
              <p v-if="burned.description" class="bd-desc">
                {{ burned.description }}
              </p>

              <div class="bd-price">{{ money(burned.price) }}</div>

              <!-- Estado -->
              <section class="bd-condition" aria-label="Estado del producto">
                <div class="bd-condition__head">
                  <div>
                    <span class="bd-condition__label">Estado general</span>
                    <strong class="bd-condition__grade" :class="levelClass(overall)">
                      {{ gradeText(overall) }}
                    </strong>
                  </div>
                  <div class="bd-condition__score">
                    {{ overallText }}<span>/10</span>
                  </div>
                </div>
                <div class="bd-meter">
                  <div class="bd-meter__label">
                    <span>
                      <v-icon x-small color="#6b7490">mdi-cellphone</v-icon>
                      Estado físico
                    </span>
                    <strong>{{ score(burned.stateFisico) }}/10</strong>
                  </div>
                  <div class="bd-meter__track">
                    <div
                      class="bd-meter__fill"
                      :class="levelClass(burned.stateFisico)"
                      :style="{ width: `${score(burned.stateFisico) * 10}%` }"
                    />
                  </div>
                </div>
                <div class="bd-meter">
                  <div class="bd-meter__label">
                    <span>
                      <v-icon x-small color="#6b7490">mdi-cog-outline</v-icon>
                      Estado funcional
                    </span>
                    <strong>{{ score(burned.stateFunctional) }}/10</strong>
                  </div>
                  <div class="bd-meter__track">
                    <div
                      class="bd-meter__fill"
                      :class="levelClass(burned.stateFunctional)"
                      :style="{
                        width: `${score(burned.stateFunctional) * 10}%`,
                      }"
                    />
                  </div>
                </div>
              </section>

              <!-- Datos -->
              <ul class="bd-facts">
                <li v-if="burned.usageTime">
                  <span class="bd-facts__icon">
                    <v-icon small color="#2b4ba3">mdi-clock-outline</v-icon>
                  </span>
                  <div>
                    <small>Tiempo de uso</small>
                    <strong>{{ burned.usageTime }}</strong>
                  </div>
                </li>
                <li v-if="burned.category && burned.category.name">
                  <span class="bd-facts__icon">
                    <v-icon small color="#2b4ba3">mdi-tag-outline</v-icon>
                  </span>
                  <div>
                    <small>Categoría</small>
                    <strong>{{ burned.category.name }}</strong>
                  </div>
                </li>
                <li v-if="includes.length" class="bd-facts__wide">
                  <span class="bd-facts__icon">
                    <v-icon small color="#2b4ba3">mdi-package-variant</v-icon>
                  </span>
                  <div>
                    <small>Incluye</small>
                    <div class="bd-includes">
                      <span v-for="(inc, i) in includes" :key="i">{{ inc }}</span>
                    </div>
                  </div>
                </li>
              </ul>

              <!-- Acciones -->
              <div class="bd-actions">
                <v-btn
                  :href="whatsappLink"
                  target="_blank"
                  rel="noopener"
                  x-large
                  rounded
                  depressed
                  color="#25d366"
                  class="text-none font-weight-bold white--text bd-actions__wa"
                >
                  <v-icon left>mdi-whatsapp</v-icon>
                  Comprar por WhatsApp
                </v-btn>
                <v-btn
                  x-large
                  rounded
                  outlined
                  color="primary"
                  class="text-none font-weight-bold"
                  :aria-label="copied ? 'Enlace copiado' : 'Copiar enlace'"
                  @click="copyLink"
                >
                  <v-icon left>{{ copied ? 'mdi-check' : 'mdi-link-variant' }}</v-icon>
                  {{ copied ? 'Copiado' : 'Compartir' }}
                </v-btn>
              </div>

              <p class="bd-note">
                <v-icon x-small color="#6b7490">mdi-information-outline</v-icon>
                Producto de segunda mano, unidad única. Confirma disponibilidad
                y detalles por WhatsApp antes de comprar.
              </p>
            </div>
          </v-col>
        </v-row>

        <!-- Otros usados -->
        <section v-if="related.length" class="bd-related">
          <span class="bd-eyebrow">Sigue explorando</span>
          <h2 class="bd-section-title">Otros productos usados</h2>
          <v-row>
            <v-col
              v-for="item in related"
              :key="item._id"
              cols="6"
              md="3"
            >
              <NuxtLink :to="`/burned/${item._id}`" class="bd-mini">
                <div class="bd-mini__media">
                  <v-img
                    :src="optimizeImage(item.image, 400)"
                    :alt="item.name"
                    aspect-ratio="1"
                    contain
                  />
                </div>
                <div class="bd-mini__body">
                  <h3>{{ item.name }}</h3>
                  <div class="bd-mini__row">
                    <strong>{{ money(item.price) }}</strong>
                    <span :class="levelClass(avg(item))">
                      {{ avgText(item) }}/10
                    </span>
                  </div>
                </div>
              </NuxtLink>
            </v-col>
          </v-row>
        </section>
      </template>
    </v-container>

    <v-dialog v-model="zoom" max-width="900">
      <div class="bd-zoom-dialog">
        <button class="bd-zoom-dialog__close" aria-label="Cerrar" @click="zoom = false">
          <v-icon>mdi-close</v-icon>
        </button>
        <img
          v-if="burned.image && zoom"
          class="bd-zoom-dialog__img"
          :src="optimizeImage(burned.image, 1600)"
          :alt="burned.name"
        />
      </div>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'

const DEFAULT_PHONE = '979606138'

export default {
  async asyncData({ params, $axios }) {
    const [one, all] = await Promise.all([
      $axios.$get(`/burned/getOne/${params.id}`).catch(() => null),
      $axios.$get('/burned/getAll').catch(() => null),
    ])
    const burned = (one && one.data) || {}
    const list = (all && all.data) || []
    const sameCat = (b) =>
      burned.category &&
      b.category &&
      b.category._id === burned.category._id
    const others = list.filter((b) => b._id !== burned._id)
    const related = [
      ...others.filter(sameCat),
      ...others.filter((b) => !sameCat(b)),
    ].slice(0, 4)
    return { burned, related }
  },
  data() {
    return {
      burned: {},
      related: [],
      zoom: false,
      copied: false,
    }
  },
  head() {
    return {
      title: this.burned.name
        ? `${this.burned.name} · Usado | Megashop`
        : 'Producto usado | Megashop',
    }
  },
  computed: {
    overall() {
      return this.avg(this.burned)
    },
    overallText() {
      return this.avgText(this.burned)
    },
    includes() {
      return String(this.burned.include || '')
        .split(/[,&+/]|\s-\s|\by\b/i)
        .map((s) => s.replace(/^[\s-]+|[\s-]+$/g, ''))
        .filter(Boolean)
    },
    pageUrl() {
      const base = (this.$config && this.$config.baseURL) || ''
      return `${base.replace(/\/$/, '')}${this.$route.fullPath}`
    },
    whatsappLink() {
      let digits = String(this.burned.whatsapp || DEFAULT_PHONE).replace(
        /\D/g,
        ''
      )
      if (digits.startsWith('0')) digits = digits.slice(1)
      if (!digits.startsWith('593')) digits = `593${digits}`
      const text = [
        'Hola, quiero comprar este producto usado:',
        '',
        `*${this.burned.name}*`,
        `*Precio:* ${this.money(this.burned.price)}`,
        `*Estado:* físico ${this.score(this.burned.stateFisico)}/10, funcional ${this.score(this.burned.stateFunctional)}/10`,
        `*Enlace:* ${this.pageUrl}`,
        '',
        'Gracias.',
      ].join('\n')
      return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    },
  },
  methods: {
    optimizeImage,
    score(value) {
      const n = Math.round(Number(value) || 0)
      return Math.min(10, Math.max(0, n))
    },
    avg(item) {
      return (this.score(item.stateFisico) + this.score(item.stateFunctional)) / 2
    },
    avgText(item) {
      const n = this.avg(item)
      return Number.isInteger(n) ? String(n) : n.toFixed(1)
    },
    levelClass(value) {
      const n = Number(value) || 0
      if (n >= 8) return 'is-high'
      if (n >= 5) return 'is-mid'
      return 'is-low'
    },
    gradeText(value) {
      if (value >= 9) return 'Excelente'
      if (value >= 7) return 'Muy bueno'
      if (value >= 5) return 'Bueno'
      return 'Con detalles'
    },
    money(value) {
      const n = Number(value) || 0
      return `$${n.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
        maximumFractionDigits: 2,
      })}`
    },
    async copyLink() {
      const url = window.location.href
      try {
        if (navigator.share) {
          await navigator.share({ title: this.burned.name, url })
          return
        }
        await navigator.clipboard.writeText(url)
        this.copied = true
        setTimeout(() => (this.copied = false), 2000)
      } catch (e) {
        // El usuario canceló o el navegador no permite copiar
      }
    },
    to() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/burned')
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

.bd {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}

/* Migas de pan */
.bd-crumbs {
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
.bd-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.bd-back {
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

/* Imagen */
.bd-gallery {
  position: relative;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 30px 60px -40px rgba(28, 35, 64, 0.35);
}
.bd-gallery__img {
  cursor: zoom-in;
}
.bd-skeleton {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #f3f6fd, #e9eefb, #f3f6fd);
}
.bd-badge {
  position: absolute;
  top: 18px;
  left: 18px;
  z-index: 2;
  padding: 5px 12px;
  border-radius: 999px;
  background: $ink;
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.bd-zoom {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #fff;
  border: 1px solid $line;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px -12px rgba(28, 35, 64, 0.5);
}

/* Información */
.bd-info {
  padding-left: 8px;
}
.bd-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 4px;
}
.bd-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
}
.bd-desc {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.95rem;
}
.bd-price {
  margin-top: 14px;
  font-size: clamp(1.9rem, 3.4vw, 2.4rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $primary;
}

/* Estado */
.bd-condition {
  margin-top: 18px;
  padding: 18px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  display: grid;
  gap: 12px;
}
.bd-condition__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bd-condition__label {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $muted;
}
.bd-condition__grade {
  font-size: 1.1rem;
  font-weight: 800;
  &.is-high {
    color: #15925f;
  }
  &.is-mid {
    color: $primary;
  }
  &.is-low {
    color: #c77a12;
  }
}
.bd-condition__score {
  font-size: 2rem;
  font-weight: 800;
  color: $ink;
  letter-spacing: -0.02em;
  span {
    font-size: 0.95rem;
    color: $muted;
    font-weight: 600;
  }
}
.bd-meter__label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  color: $muted;
  margin-bottom: 6px;
  strong {
    color: $ink;
  }
}
.bd-meter__track {
  height: 8px;
  border-radius: 999px;
  background: $line;
  overflow: hidden;
}
.bd-meter__fill {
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

/* Datos */
.bd-facts {
  list-style: none;
  padding: 0;
  margin: 14px 0 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;

  li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 14px;
    background: #f6f8fc;
    border-radius: 16px;
  }
  small {
    display: block;
    font-size: 0.72rem;
    color: $muted;
  }
  strong {
    font-size: 0.9rem;
    color: $ink;
  }
}
.bd-facts__wide {
  grid-column: 1 / -1;
}
.bd-facts__icon {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.bd-includes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;

  span {
    padding: 3px 10px;
    border-radius: 999px;
    background: #fff;
    border: 1px solid #dfe4f0;
    font-size: 0.78rem;
    font-weight: 600;
    color: $ink;
    text-transform: capitalize;
  }
}

/* Acciones */
.bd-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}
.bd-actions__wa {
  flex: 1 1 240px;
  box-shadow: 0 16px 30px -18px rgba(37, 211, 102, 0.9) !important;
}
.bd-note {
  display: flex;
  gap: 6px;
  align-items: flex-start;
  margin: 14px 0 0;
  font-size: 0.8rem;
  color: $muted;
}

/* Relacionados */
.bd-related {
  margin-top: 48px;
}
.bd-section-title {
  font-size: clamp(1.4rem, 2.4vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  margin-bottom: 14px;
}
.bd-mini {
  display: block;
  height: 100%;
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 24px 40px -24px rgba(28, 35, 64, 0.35);
  }
}
.bd-mini__media {
  padding: 12px;
  background: #f6f8fc;
}
.bd-mini__body {
  padding: 12px 14px 14px;

  h3 {
    font-size: 0.9rem;
    font-weight: 700;
    color: $ink;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
.bd-mini__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6px;

  strong {
    color: $primary;
    font-weight: 800;
  }
  span {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    &.is-high {
      background: #e6f7ef;
      color: #15925f;
    }
    &.is-mid {
      background: #eef2fd;
      color: $primary;
    }
    &.is-low {
      background: #fdf3e4;
      color: #c77a12;
    }
  }
}

/* Vacío */
.bd-empty {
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
    max-width: 420px;
    margin: 6px auto 0;
    color: $muted;
    font-size: 0.92rem;
  }
}
.bd-empty__icon {
  width: 72px;
  height: 72px;
  margin: 0 auto;
  border-radius: 50%;
  background: #eef2fd;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Zoom */
.bd-zoom-dialog {
  position: relative;
  background: #fff;
  border-radius: 20px;
  padding: 20px;
}
.bd-zoom-dialog__img {
  display: block;
  width: 100%;
  max-height: 80vh;
  object-fit: contain;
}
.bd-zoom-dialog__close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #fff;
  border: 1px solid $line;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 960px) {
  .bd-info {
    padding-left: 0;
  }
}
@media (max-width: 600px) {
  .bd-gallery {
    padding: 14px;
  }
  .bd-facts {
    grid-template-columns: 1fr;
  }
  .bd-actions .v-btn {
    flex: 1 1 100%;
  }
}
</style>
