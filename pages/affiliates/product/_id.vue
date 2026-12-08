<template>
  <div class="apub">
    <v-container class="pt-6 pb-12">
      <!-- Migas de pan -->
      <nav class="apub-crumbs" aria-label="Ruta de navegación">
        <button class="apub-back" aria-label="Volver" @click="to">
          <v-icon small color="#1c2340">mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/">Inicio</NuxtLink>
        <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
        <NuxtLink to="/affiliates">Aliados</NuxtLink>
        <template v-if="allies._id">
          <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
          <span class="apub-crumbs__current">{{ allies.name }}</span>
        </template>
      </nav>

      <div v-if="!allies._id" class="apub-empty">
        <v-icon size="40" color="#2b4ba3">mdi-store-off-outline</v-icon>
        <h2>No encontramos este aliado</h2>
        <p>Puede que ya no forme parte de nuestra red.</p>
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          to="/affiliates"
          >Ver aliados</v-btn
        >
      </div>

      <template v-else>
        <!-- Encabezado -->
        <section class="apub-hero">
          <div
            class="apub-hero__banner"
            :class="{ 'is-clickable': allies.imageProfile }"
            @click="allies.imageProfile && openZoom(allies.imageProfile)"
          >
            <v-img
              v-if="allies.imageProfile"
              :src="optimizeImage(allies.imageProfile, 1400)"
              height="100%"
              cover
            />
          </div>
          <div class="apub-hero__body">
            <button
              class="apub-logo"
              :aria-label="`Logo de ${allies.name}`"
              @click="allies.imageCover && openZoom(allies.imageCover)"
            >
              <v-img
                v-if="allies.imageCover"
                :src="optimizeImage(allies.imageCover, 300)"
                aspect-ratio="1"
                cover
              />
              <span v-else>{{ initials }}</span>
            </button>
            <div class="apub-hero__info">
              <span
                v-if="allies.category && allies.category.name"
                class="apub-chip"
                >{{ allies.category.name }}</span
              >
              <h1 class="apub-name">{{ allies.name }}</h1>
              <ul class="apub-meta">
                <li v-if="allies.direction">
                  <v-icon x-small color="#6b7490">mdi-map-marker-outline</v-icon>
                  {{ allies.direction }}
                </li>
                <li v-if="allies.schedule">
                  <v-icon x-small color="#6b7490">mdi-clock-outline</v-icon>
                  {{ allies.schedule }}
                </li>
              </ul>
            </div>
            <div class="apub-hero__cta">
              <v-btn
                v-if="whatsapp"
                :href="whatsapp"
                target="_blank"
                rel="noopener"
                rounded
                depressed
                large
                color="#25d366"
                class="text-none font-weight-bold white--text"
              >
                <v-icon left>mdi-whatsapp</v-icon>
                Escribir por WhatsApp
              </v-btn>
            </div>
          </div>
        </section>

        <v-row class="mt-2">
          <v-col cols="12" md="8">
            <!-- Sobre el negocio -->
            <section v-if="allies.description" class="apub-card">
              <h2 class="apub-card__title">Sobre nosotros</h2>
              <p class="apub-desc">{{ allies.description }}</p>
            </section>

            <!-- Productos -->
            <section class="apub-card">
              <div class="apub-card__head">
                <h2 class="apub-card__title">Productos</h2>
                <span class="apub-count">{{ products.length }}</span>
              </div>
              <v-row v-if="products.length">
                <v-col
                  v-for="item in products"
                  :key="item._id"
                  cols="6"
                  sm="4"
                >
                  <button class="apub-product" @click="openProduct(item)">
                    <div class="apub-product__media">
                      <v-img
                        v-if="item.image && item.image[0]"
                        :src="optimizeImage(item.image[0], 400)"
                        :alt="item.name"
                        aspect-ratio="1"
                        contain
                      />
                    </div>
                    <div class="apub-product__body">
                      <h3>{{ item.name }}</h3>
                      <strong v-if="item.pricePvp !== undefined">{{
                        money(item.pricePvp)
                      }}</strong>
                    </div>
                  </button>
                </v-col>
              </v-row>
              <p v-else class="apub-muted mb-0">
                Este aliado aún no publicó productos.
              </p>
            </section>
          </v-col>

          <v-col cols="12" md="4">
            <!-- Redes -->
            <section class="apub-card">
              <h2 class="apub-card__title">Síguenos</h2>
              <div v-if="socials.length" class="apub-socials">
                <a
                  v-for="s in socials"
                  :key="s.key"
                  :href="s.url"
                  target="_blank"
                  rel="noopener"
                  class="apub-social"
                  :class="`apub-social--${s.key}`"
                >
                  <span class="apub-social__icon">
                    <TikTokIcon v-if="s.key === 'tiktok'" :size="18" />
                    <v-icon v-else small>{{ s.icon }}</v-icon>
                  </span>
                  {{ s.label }}
                  <v-icon small class="ml-auto" color="#6b7490"
                    >mdi-chevron-right</v-icon
                  >
                </a>
              </div>
              <p v-else class="apub-muted mb-0">Sin redes registradas.</p>
            </section>

            <!-- Ubicaciones -->
            <section class="apub-card">
              <div class="apub-card__head">
                <h2 class="apub-card__title">Ubicaciones</h2>
                <span class="apub-count">{{ locations.length }}</span>
              </div>
              <div v-if="locations.length" class="apub-map">
                <client-only>
                  <MglMap
                    style="height: 220px"
                    :access-token="accessToken"
                    :map-style="mapStyle"
                    :zoom="12"
                    :center="mapCenter"
                  >
                    <MglMarker
                      v-for="loc in locations"
                      :key="loc._id"
                      :coordinates="[loc.longitude, loc.latitude]"
                      color="#2b4ba3"
                    />
                  </MglMap>
                </client-only>
              </div>
              <ul v-if="locations.length" class="apub-locations">
                <li v-for="loc in locations" :key="loc._id">
                  <v-icon small color="#2b4ba3">mdi-map-marker</v-icon>
                  <span>{{ loc.mainStreet || 'Ubicación' }}</span>
                  <a
                    :href="mapsUrl(loc)"
                    target="_blank"
                    rel="noopener"
                    class="apub-link"
                    >Cómo llegar</a
                  >
                </li>
              </ul>
              <p v-else class="apub-muted mb-0">
                {{ allies.direction || 'Sin ubicaciones registradas.' }}
              </p>
            </section>
          </v-col>
        </v-row>
      </template>
    </v-container>

    <!-- Zoom de imagen -->
    <v-dialog v-model="zoom.open" max-width="900">
      <div class="apub-zoom">
        <button class="apub-zoom__close" aria-label="Cerrar" @click="zoom.open = false">
          <v-icon>mdi-close</v-icon>
        </button>
        <img
          v-if="zoom.open && zoom.src"
          :src="optimizeImage(zoom.src, 1600)"
          :alt="zoom.title || allies.name"
        />
        <div v-if="zoom.title" class="apub-zoom__text">
          <h3>{{ zoom.title }}</h3>
          <p v-if="zoom.text">{{ zoom.text }}</p>
          <v-btn
            v-if="zoom.cta"
            :href="zoom.cta"
            target="_blank"
            rel="noopener"
            rounded
            depressed
            color="#25d366"
            class="text-none font-weight-bold white--text mt-2"
          >
            <v-icon left>mdi-whatsapp</v-icon>
            Preguntar por este producto
          </v-btn>
        </div>
      </div>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'
import { socialUrl, websiteUrl, whatsappUrl, mapsUrl } from '~/utils/social'

export default {
  async asyncData({ $axios, params }) {
    const one = await $axios
      .$get(`/allies/getOne/${params.id}`)
      .catch(() => null)
    const allies = (one && one.data) || {}
    let products = []
    if (allies._id) {
      const res = await $axios
        .$get(`/productAllies/getAllAllies/${allies._id}`)
        .catch(() => null)
      products = (res && Array.isArray(res.data) && res.data) || []
    }
    return { allies, products }
  },
  data: () => ({
    allies: {},
    products: [],
    zoom: { open: false, src: '', title: '', text: '', cta: '' },
    accessToken: process.env.MAPBOX_TOKEN,
    mapStyle: 'mapbox://styles/mapbox/streets-v11',
  }),
  head() {
    return {
      title: this.allies.name
        ? `${this.allies.name} · Aliados | Megashop`
        : 'Aliado | Megashop',
    }
  },
  computed: {
    initials() {
      return String(this.allies.name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('')
    },
    whatsapp() {
      return whatsappUrl(
        this.allies.whatsapp,
        `Hola ${this.allies.name}, te encontré en Megashop.`
      )
    },
    socials() {
      const a = this.allies
      return [
        {
          key: 'facebook',
          label: 'Facebook',
          icon: 'mdi-facebook',
          url: socialUrl('facebook', a.facebook),
        },
        {
          key: 'instagram',
          label: 'Instagram',
          icon: 'mdi-instagram',
          url: socialUrl('instagram', a.instagram),
        },
        {
          key: 'tiktok',
          label: 'TikTok',
          icon: '',
          url: socialUrl('tiktok', a.tiktok),
        },
        {
          key: 'website',
          label: 'Sitio web',
          icon: 'mdi-web',
          url: websiteUrl(a.website),
        },
      ].filter((s) => s.url)
    },
    locations() {
      return (this.allies.location || []).filter(
        (l) => l && typeof l === 'object' && l.latitude && l.longitude
      )
    },
    mapCenter() {
      const l = this.locations[0]
      return l ? [l.longitude, l.latitude] : [-79.207628, -4.003565]
    },
  },
  methods: {
    optimizeImage,
    mapsUrl,
    money(value) {
      const n = Number(value) || 0
      return `$${n.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
        maximumFractionDigits: 2,
      })}`
    },
    openZoom(src) {
      this.zoom = { open: true, src, title: '', text: '', cta: '' }
    },
    openProduct(item) {
      this.zoom = {
        open: true,
        src: (item.image && item.image[0]) || '',
        title: item.name,
        text: item.description,
        cta: whatsappUrl(
          this.allies.whatsapp,
          `Hola ${this.allies.name}, me interesa "${item.name}" que vi en Megashop.`
        ),
      }
    },
    to() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/affiliates')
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

.apub {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}
.apub-crumbs {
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
.apub-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.apub-back {
  width: 34px;
  height: 34px;
  margin-right: 6px;
  border-radius: 50%;
  background: #fff;
  border: 1px solid $line;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover {
    box-shadow: 0 8px 18px -10px rgba(43, 75, 163, 0.6);
  }
}

/* Encabezado */
.apub-hero {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 30px 60px -45px rgba(28, 35, 64, 0.45);
}
.apub-hero__banner {
  height: 240px;
  background: linear-gradient(135deg, $primary, $accent);
  &.is-clickable {
    cursor: zoom-in;
  }
}
.apub-hero__body {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 18px;
  padding: 0 24px 22px;
}
.apub-logo {
  width: 124px;
  height: 124px;
  margin-top: -62px;
  border-radius: 50%;
  overflow: hidden;
  background: #eaf0ff;
  border: 5px solid #fff;
  box-shadow: 0 16px 30px -18px rgba(28, 35, 64, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $primary;
  font-size: 2.1rem;
  font-weight: 800;
  flex: none;

  .v-image {
    width: 100%;
    height: 100%;
  }
}
.apub-hero__info {
  flex: 1 1 260px;
  padding-top: 12px;
}
.apub-chip {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.apub-name {
  margin-top: 6px;
  font-size: clamp(1.6rem, 3vw, 2.3rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.1;
}
.apub-meta {
  list-style: none;
  padding: 0;
  margin: 6px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;

  li {
    font-size: 0.88rem;
    color: $muted;
  }
}
.apub-hero__cta {
  padding-bottom: 4px;
}

/* Tarjetas */
.apub-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  padding: 18px 20px;
  margin-bottom: 16px;
}
.apub-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  .apub-card__title {
    margin-bottom: 0;
  }
}
.apub-card__title {
  font-size: 1.1rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 10px;
}
.apub-count {
  min-width: 26px;
  text-align: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.75rem;
  font-weight: 700;
}
.apub-desc {
  margin: 0;
  color: $ink;
  line-height: 1.6;
  white-space: pre-line;
}
.apub-muted {
  color: $muted;
  font-size: 0.9rem;
}
.apub-link {
  font-size: 0.8rem;
  font-weight: 700;
  color: $primary;
  text-decoration: none;
  white-space: nowrap;
}

/* Productos */
.apub-product {
  display: block;
  width: 100%;
  height: 100%;
  text-align: left;
  border: 1px solid $line;
  border-radius: 18px;
  overflow: hidden;
  background: #fff;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 20px 34px -22px rgba(28, 35, 64, 0.35);
  }
}
.apub-product__media {
  padding: 10px;
  background: #f6f8fc;
}
.apub-product__body {
  padding: 10px 12px 12px;

  h3 {
    font-size: 0.88rem;
    font-weight: 700;
    color: $ink;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  strong {
    display: block;
    margin-top: 4px;
    color: $primary;
    font-weight: 800;
  }
}

/* Redes */
.apub-socials {
  display: grid;
  gap: 8px;
}
.apub-social {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid $line;
  border-radius: 14px;
  color: $ink;
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: $primary;
    transform: translateY(-1px);
  }
}
.apub-social__icon {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.apub-social--facebook .apub-social__icon {
  background: #e8f0fe;
  .v-icon {
    color: #1877f2;
  }
}
.apub-social--instagram .apub-social__icon {
  background: #fdecf3;
  .v-icon {
    color: #e1306c;
  }
}
.apub-social--tiktok .apub-social__icon {
  background: #111;
  color: #fff;
}
.apub-social--website .apub-social__icon {
  background: #eef2fd;
  .v-icon {
    color: $primary;
  }
}

/* Ubicaciones */
.apub-map {
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 10px;
}
.apub-locations {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 8px;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.86rem;
    color: $ink;
    span {
      flex: 1;
    }
  }
}

/* Zoom */
.apub-zoom {
  position: relative;
  background: #fff;
  border-radius: 20px;
  padding: 20px;

  img {
    display: block;
    width: 100%;
    max-height: 70vh;
    object-fit: contain;
  }
}
.apub-zoom__close {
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
.apub-zoom__text {
  padding-top: 12px;
  text-align: center;

  h3 {
    font-size: 1.1rem;
    font-weight: 800;
    color: $ink;
  }
  p {
    margin: 4px 0 0;
    color: $muted;
    white-space: pre-line;
  }
}

.apub-empty {
  text-align: center;
  padding: 56px 20px;
  background: #fff;
  border: 1px dashed #d8dde9;
  border-radius: 24px;

  h2 {
    font-size: 1.2rem;
    font-weight: 800;
    color: $ink;
    margin-top: 10px;
  }
  p {
    color: $muted;
  }
}

@media (max-width: 600px) {
  .apub-hero__banner {
    height: 160px;
  }
  .apub-hero__body {
    padding: 0 16px 18px;
  }
  .apub-logo {
    width: 100px;
    height: 100px;
    margin-top: -50px;
  }
  .apub-hero__cta {
    width: 100%;
    .v-btn {
      width: 100%;
    }
  }
}
</style>
