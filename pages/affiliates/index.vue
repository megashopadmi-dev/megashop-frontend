<template>
  <div class="aff">
    <v-container class="pt-6 pb-12">
      <!-- Migas de pan -->
      <nav class="aff-crumbs" aria-label="Ruta de navegación">
        <button class="aff-back" aria-label="Volver" @click="to">
          <v-icon small color="#1c2340">mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/">Inicio</NuxtLink>
        <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
        <span class="aff-crumbs__current">Aliados</span>
      </nav>

      <!-- Encabezado -->
      <section class="aff-hero">
        <div class="aff-hero__text">
          <span class="aff-eyebrow">Red de aliados</span>
          <h1 class="aff-title">Aliados Megashop</h1>
          <p class="aff-sub">
            Descubre los negocios que forman parte de nuestra red y contáctalos
            directamente por sus redes sociales.
          </p>
        </div>
        <label class="aff-search">
          <v-icon color="#6b7490">mdi-magnify</v-icon>
          <input
            v-model.trim="search"
            type="search"
            placeholder="Buscar aliado o dirección"
            aria-label="Buscar aliado"
          />
          <button
            v-if="search"
            class="aff-search__clear"
            aria-label="Limpiar búsqueda"
            @click="search = ''"
          >
            <v-icon small color="#6b7490">mdi-close</v-icon>
          </button>
        </label>
      </section>

      <!-- Categorías -->
      <section v-if="categories.length" class="aff-cats">
        <button
          class="aff-cat"
          :class="{ 'is-active': !selectedCategory }"
          @click="selectedCategory = null"
        >
          <span class="aff-cat__img aff-cat__img--all">
            <v-icon color="#fff">mdi-store-outline</v-icon>
          </span>
          <span class="aff-cat__name">Todos</span>
          <span class="aff-cat__count">{{ activeAllies.length }}</span>
        </button>
        <button
          v-for="category in categories"
          :key="category._id"
          class="aff-cat"
          :class="{ 'is-active': selectedCategory === category._id }"
          :title="category.description"
          @click="selectedCategory = category._id"
        >
          <span class="aff-cat__img">
            <v-img
              v-if="category.image"
              :src="optimizeImage(category.image, 120)"
              :alt="category.name"
              aspect-ratio="1"
              cover
            />
            <v-icon v-else color="#2b4ba3">mdi-tag-outline</v-icon>
          </span>
          <span class="aff-cat__name">{{ category.name }}</span>
          <span class="aff-cat__count">{{ countByCategory[category._id] || 0 }}</span>
        </button>
      </section>

      <!-- Barra de resultados -->
      <div class="aff-toolbar">
        <p class="aff-count">
          <strong>{{ filteredAllies.length }}</strong>
          {{ filteredAllies.length === 1 ? 'aliado' : 'aliados' }}
          <template v-if="selectedCategoryName">
            en <strong>{{ selectedCategoryName }}</strong>
          </template>
        </p>
        <button
          v-if="selectedCategory || search"
          class="aff-link"
          @click="clearFilters"
        >
          Limpiar filtros
        </button>
      </div>

      <!-- Listado -->
      <v-row v-if="filteredAllies.length">
        <v-col
          v-for="ally in filteredAllies"
          :key="ally._id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <article class="aff-card">
            <NuxtLink
              :to="`/affiliates/product/${ally._id}`"
              class="aff-card__link"
              :aria-label="`Ver perfil de ${ally.name}`"
            >
              <div class="aff-card__banner">
                <v-img
                  v-if="ally.imageProfile"
                  :src="optimizeImage(ally.imageProfile, 600)"
                  height="120"
                  cover
                />
              </div>
              <div class="aff-card__logo">
                <v-img
                  v-if="ally.imageCover"
                  :src="optimizeImage(ally.imageCover, 200)"
                  :alt="ally.name"
                  aspect-ratio="1"
                  cover
                />
                <span v-else>{{ initials(ally.name) }}</span>
              </div>
              <div class="aff-card__body">
                <span
                  v-if="categoryName(ally.category)"
                  class="aff-card__tag"
                  >{{ categoryName(ally.category) }}</span
                >
                <h2 class="aff-card__name">{{ ally.name }}</h2>
                <p v-if="ally.direction" class="aff-card__addr">
                  <v-icon x-small color="#6b7490">mdi-map-marker-outline</v-icon>
                  {{ ally.direction }}
                </p>
              </div>
            </NuxtLink>
            <div class="aff-card__foot">
              <div class="aff-social">
                <a
                  v-if="ally.facebook"
                  :href="socialUrl('facebook', ally.facebook)"
                  target="_blank"
                  rel="noopener"
                  class="aff-social__btn aff-social__btn--fb"
                  aria-label="Facebook"
                >
                  <v-icon small>mdi-facebook</v-icon>
                </a>
                <a
                  v-if="ally.instagram"
                  :href="socialUrl('instagram', ally.instagram)"
                  target="_blank"
                  rel="noopener"
                  class="aff-social__btn aff-social__btn--ig"
                  aria-label="Instagram"
                >
                  <v-icon small>mdi-instagram</v-icon>
                </a>
                <a
                  v-if="ally.tiktok"
                  :href="socialUrl('tiktok', ally.tiktok)"
                  target="_blank"
                  rel="noopener"
                  class="aff-social__btn aff-social__btn--tt"
                  aria-label="TikTok"
                >
                  <TikTokIcon :size="15" color="#fff" />
                </a>
                <a
                  v-if="whatsappLink(ally)"
                  :href="whatsappLink(ally)"
                  target="_blank"
                  rel="noopener"
                  class="aff-social__btn aff-social__btn--wa"
                  aria-label="WhatsApp"
                >
                  <v-icon small>mdi-whatsapp</v-icon>
                </a>
              </div>
              <v-btn
                :to="`/affiliates/product/${ally._id}`"
                small
                rounded
                depressed
                color="primary"
                class="text-none font-weight-bold"
              >
                Ver perfil
              </v-btn>
            </div>
          </article>
        </v-col>
      </v-row>

      <!-- Estado vacío -->
      <div v-else class="aff-empty">
        <div class="aff-empty__icon">
          <v-icon size="34" color="#2b4ba3">mdi-handshake-outline</v-icon>
        </div>
        <h2>
          {{
            activeAllies.length
              ? 'No encontramos aliados con esos filtros'
              : 'Pronto tendremos aliados aquí'
          }}
        </h2>
        <p>
          {{
            activeAllies.length
              ? 'Prueba con otra categoría o cambia el texto de búsqueda.'
              : 'Estamos sumando negocios a nuestra red. Vuelve a visitarnos muy pronto.'
          }}
        </p>
        <v-btn
          v-if="activeAllies.length"
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold mt-2"
          @click="clearFilters"
        >
          Ver todos los aliados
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
import { socialUrl } from '~/utils/social'

export default {
  async asyncData({ $axios }) {
    const [allies, categories] = await Promise.all([
      $axios.$get('/allies/getAll').catch(() => ({ data: [] })),
      $axios.$get('/categoryAllies/getAll').catch(() => ({ data: [] })),
    ])
    return {
      allies: (allies && allies.data) || [],
      categories: ((categories && categories.data) || []).filter(
        (c) => c.available !== false
      ),
    }
  },
  data() {
    return {
      allies: [],
      categories: [],
      selectedCategory: null,
      search: '',
    }
  },
  head() {
    return { title: 'Aliados | Megashop' }
  },
  computed: {
    activeAllies() {
      return this.allies.filter((a) => a.state !== false)
    },
    countByCategory() {
      return this.activeAllies.reduce((acc, a) => {
        const id = this.categoryId(a.category)
        acc[id] = (acc[id] || 0) + 1
        return acc
      }, {})
    },
    selectedCategoryName() {
      const c = this.categories.find((c) => c._id === this.selectedCategory)
      return c ? c.name : ''
    },
    filteredAllies() {
      const q = this.normalize(this.search)
      return this.activeAllies.filter((a) => {
        if (
          this.selectedCategory &&
          this.categoryId(a.category) !== this.selectedCategory
        )
          return false
        if (!q) return true
        return this.normalize(`${a.name} ${a.direction || ''}`).includes(q)
      })
    },
  },
  methods: {
    optimizeImage,
    socialUrl,
    normalize(text) {
      return String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
    },
    categoryId(category) {
      return category && typeof category === 'object' ? category._id : category
    },
    categoryName(category) {
      if (category && typeof category === 'object' && category.name)
        return category.name
      const c = this.categories.find((c) => c._id === category)
      return c ? c.name : ''
    },
    initials(name) {
      return String(name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('')
    },
    whatsappLink(ally) {
      const raw = String(ally.whatsapp || '')
      if (!raw) return ''
      if (/^https?:\/\//i.test(raw)) return raw
      let digits = raw.replace(/\D/g, '')
      if (!digits) return ''
      if (digits.startsWith('0')) digits = digits.slice(1)
      if (!digits.startsWith('593')) digits = `593${digits}`
      return `https://wa.me/${digits}`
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

.aff {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}

/* Migas de pan */
.aff-crumbs {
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
.aff-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.aff-back {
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
.aff-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 26px;
}
.aff-hero__text {
  max-width: 620px;
}
.aff-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 4px;
}
.aff-title {
  font-size: clamp(1.7rem, 3.4vw, 2.4rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: $ink;
}
.aff-sub {
  margin: 8px 0 0;
  color: $muted;
  font-size: 0.95rem;
}
.aff-search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 340px;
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
.aff-search__clear {
  display: inline-flex;
}

/* Categorías */
.aff-cats {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 2px 14px;
  margin-bottom: 8px;
  scrollbar-width: thin;
}
.aff-cat {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 6px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 999px;
  color: $ink;
  transition: all 0.2s ease;

  &:hover {
    border-color: $primary;
    box-shadow: 0 10px 22px -16px rgba(43, 75, 163, 0.7);
  }
  &.is-active {
    background: $primary;
    border-color: $primary;
    color: #fff;
    box-shadow: 0 14px 26px -16px rgba(43, 75, 163, 0.9);

    .aff-cat__count {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
  }
}
.aff-cat__img {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  overflow: hidden;
  background: #eaf0ff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.aff-cat__img--all {
  background: linear-gradient(135deg, $primary, $accent);
}
.aff-cat__name {
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
}
.aff-cat__count {
  min-width: 24px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.72rem;
  font-weight: 700;
}

/* Barra */
.aff-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.aff-count {
  margin: 0;
  color: $muted;
  font-size: 0.9rem;
  strong {
    color: $ink;
  }
}
.aff-link {
  font-size: 0.82rem;
  font-weight: 700;
  color: $primary;
}

/* Tarjeta */
.aff-card {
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
.aff-card__link {
  flex: 1;
  text-decoration: none;
  color: inherit;
  display: block;
}
.aff-card__banner {
  height: 120px;
  background: linear-gradient(135deg, $primary, $accent);
}
.aff-card__logo {
  width: 78px;
  height: 78px;
  margin: -39px auto 0;
  position: relative;
  border-radius: 50%;
  overflow: hidden;
  background: #eaf0ff;
  border: 4px solid #fff;
  box-shadow: 0 12px 24px -14px rgba(28, 35, 64, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $primary;
  font-weight: 800;
  font-size: 1.3rem;

  .v-image {
    width: 100%;
    height: 100%;
  }
}
.aff-card__body {
  padding: 12px 18px 6px;
  text-align: center;
}
.aff-card__tag {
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
.aff-card__name {
  margin-top: 8px;
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: $ink;
  line-height: 1.25;
}
.aff-card__addr {
  margin: 6px 0 0;
  font-size: 0.8rem;
  color: $muted;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.aff-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px 16px;
  margin-top: 8px;
  border-top: 1px solid $line;
}
.aff-social {
  display: flex;
  gap: 6px;
}
.aff-social__btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
  &--fb {
    background: #e8f0fe;
    .v-icon {
      color: #1877f2;
    }
  }
  &--ig {
    background: #fdecf3;
    .v-icon {
      color: #e1306c;
    }
  }
  &--tt {
    background: #111;
  }
  &--wa {
    background: #e7f8ee;
    .v-icon {
      color: #25d366;
    }
  }
}

/* Vacío */
.aff-empty {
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
.aff-empty__icon {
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
  .aff-search {
    max-width: none;
  }
}
</style>
