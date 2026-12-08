<template>
  <div class="ca">
    <v-container class="pt-6 pb-12">
      <!-- Encabezado -->
      <header class="ca-head">
        <div class="d-flex align-center">
          <button type="button" class="ca-back" aria-label="Volver" @click="to">
            <v-icon small>mdi-arrow-left</v-icon>
          </button>
          <div>
            <span class="ca-eyebrow">Aliados</span>
            <h1 class="ca-title">Categorías de aliados</h1>
            <p class="ca-sub">
              {{ categories.length }}
              {{ categories.length === 1 ? 'categoría' : 'categorías' }} ·
              {{ allies.length }} {{ allies.length === 1 ? 'aliado' : 'aliados' }}
            </p>
          </div>
        </div>
        <div class="ca-head__actions">
          <v-text-field
            v-model="search"
            prepend-inner-icon="mdi-magnify"
            placeholder="Buscar categoría o aliado"
            hide-details
            dense
            outlined
            rounded
            clearable
            class="ca-search"
          />
          <v-btn
            rounded
            depressed
            color="primary"
            class="ca-cta text-none font-weight-bold"
            @click="dialog = true"
          >
            <v-icon left>mdi-plus</v-icon>
            Nueva categoría
          </v-btn>
        </div>
      </header>

      <!-- Aviso de aliados sin categoría válida -->
      <div v-if="orphans.length" class="ca-alert">
        <v-icon color="#d97706">mdi-alert-circle-outline</v-icon>
        <div class="flex-grow-1">
          <b>{{ orphans.length }}
            {{ orphans.length === 1 ? 'aliado no tiene' : 'aliados no tienen' }}
            una categoría válida.</b>
          Asígnales una categoría para que aparezcan en la web.
        </div>
      </div>

      <!-- Vacío -->
      <div v-if="!categories.length" class="ca-empty">
        <div class="ca-empty__icon">
          <v-icon size="40" color="primary">mdi-shape-outline</v-icon>
        </div>
        <h2>Aún no hay categorías</h2>
        <p>Crea la primera categoría (por ejemplo, Food &amp; Drink).</p>
        <v-btn
          rounded
          depressed
          color="primary"
          class="ca-cta text-none font-weight-bold"
          @click="dialog = true"
        >
          <v-icon left>mdi-plus</v-icon>
          Nueva categoría
        </v-btn>
      </div>

      <p v-else-if="!filteredGroups.length && !filteredOrphans.length" class="ca-noresults">
        No hay resultados para “{{ search }}”.
      </p>

      <!-- Categorías con sus aliados -->
      <div class="ca-grid">
        <section
          v-for="group in filteredGroups"
          :key="group.category._id"
          class="ca-card"
        >
          <NuxtLink
            :to="`/admin/categoryAllies/${group.category._id}`"
            class="ca-card__cover"
          >
            <v-img
              :src="optimizeImage(group.category.image, 640)"
              :alt="group.category.name"
              height="130"
              gradient="to bottom, rgba(28,35,64,0) 30%, rgba(28,35,64,.75)"
            >
              <div class="ca-card__cover-inner">
                <span
                  class="ca-state"
                  :class="group.category.available ? 'is-on' : 'is-off'"
                  >{{ group.category.available ? 'Activa' : 'Oculta' }}</span
                >
                <h2>{{ group.category.name }}</h2>
              </div>
            </v-img>
          </NuxtLink>

          <div class="ca-card__body">
            <p v-if="group.category.description" class="ca-card__desc">
              {{ group.category.description }}
            </p>

            <div class="ca-card__label">
              <span>
                <v-icon small color="primary">mdi-storefront-outline</v-icon>
                {{ group.allies.length }}
                {{ group.allies.length === 1 ? 'aliado' : 'aliados' }}
              </span>
              <button
                type="button"
                class="ca-link"
                @click="openAdd(group.category._id)"
              >
                <v-icon x-small color="primary">mdi-plus</v-icon>
                Agregar aliado
              </button>
            </div>

            <ul v-if="group.allies.length" class="ca-allies">
              <li v-for="ally in group.allies" :key="ally._id" class="ca-ally">
                <NuxtLink :to="`/admin/affiliate/${ally._id}`" class="ca-ally__main">
                  <v-avatar size="36" color="#eef2fd">
                    <v-img v-if="ally.imageProfile" :src="optimizeImage(ally.imageProfile, 96)" />
                    <span v-else class="ca-ally__initial">{{ initial(ally.name) }}</span>
                  </v-avatar>
                  <span class="ca-ally__name">{{ ally.name }}</span>
                  <span
                    class="ca-dot"
                    :class="ally.state ? 'is-on' : 'is-off'"
                    :title="ally.state ? 'Activo' : 'Inactivo'"
                  />
                </NuxtLink>
                <button
                  type="button"
                  class="ca-ally__move"
                  title="Mover a otra categoría"
                  @click="openMove(ally)"
                >
                  <v-icon small>mdi-swap-horizontal</v-icon>
                </button>
              </li>
            </ul>
            <div v-else class="ca-allies-empty">
              Esta categoría todavía no tiene aliados.
            </div>

            <NuxtLink
              :to="`/admin/categoryAllies/${group.category._id}`"
              class="ca-card__more"
            >
              Ver y editar categoría
              <v-icon x-small color="primary">mdi-chevron-right</v-icon>
            </NuxtLink>
          </div>
        </section>

        <!-- Aliados sin categoría -->
        <section v-if="filteredOrphans.length" class="ca-card is-orphan">
          <div class="ca-card__body">
            <span class="ca-eyebrow ca-eyebrow--warn">Revisar</span>
            <h2 class="ca-orphan-title">Sin categoría</h2>
            <p class="ca-card__desc">
              Su categoría fue eliminada o no existe.
            </p>
            <ul class="ca-allies">
              <li v-for="ally in filteredOrphans" :key="ally._id" class="ca-ally">
                <NuxtLink :to="`/admin/affiliate/${ally._id}`" class="ca-ally__main">
                  <v-avatar size="36" color="#fff4e5">
                    <v-img v-if="ally.imageProfile" :src="optimizeImage(ally.imageProfile, 96)" />
                    <span v-else class="ca-ally__initial">{{ initial(ally.name) }}</span>
                  </v-avatar>
                  <span class="ca-ally__name">{{ ally.name }}</span>
                </NuxtLink>
                <v-btn
                  x-small
                  rounded
                  depressed
                  color="primary"
                  class="text-none font-weight-bold"
                  @click="openMove(ally)"
                  >Asignar</v-btn
                >
              </li>
            </ul>
          </div>
        </section>
      </div>
    </v-container>

    <!-- Mover / agregar aliado -->
    <ally-category-dialog
      v-model="moveDialog"
      :allies="allies"
      :categories="categories"
      :fixed-ally="moveAlly"
      :target-category="moveTarget"
      @saved="refresh"
    />

    <!-- Nueva categoría -->
    <v-dialog v-model="dialog" max-width="560" persistent>
      <v-card class="ca-dialog">
        <div class="ca-dialog__head">
          <span class="ca-eyebrow">Aliados</span>
          <h3>Nueva categoría</h3>
        </div>
        <v-card-text class="pt-2">
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-text-field
              v-model="name"
              :rules="nameRules"
              counter="100"
              outlined
              dense
              required
              label="Nombre de la categoría"
              placeholder="Ej: Food & Drink"
            ></v-text-field>
            <v-text-field
              v-model="description"
              outlined
              dense
              :rules="descriptionRules"
              counter="200"
              required
              label="Descripción"
              placeholder="Ej: Restaurantes, bares y cafeterías"
            ></v-text-field>
            <v-file-input
              :rules="rulesImage"
              required
              dense
              outlined
              accept="image/*"
              prepend-icon=""
              prepend-inner-icon="mdi-image-outline"
              label="Imagen de la categoría"
              @change="selectFile"
            ></v-file-input>
            <v-img
              v-if="imageSelected"
              :src="imageSelected"
              height="140"
              class="ca-preview"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-5">
          <v-spacer></v-spacer>
          <v-btn text rounded class="text-none" @click="close">Cancelar</v-btn>
          <v-btn
            rounded
            depressed
            color="primary"
            class="text-none font-weight-bold px-5"
            :disabled="!valid"
            :loading="loading"
            @click="newCategory()"
            >Crear categoría</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '../../../utils/cloudinary'
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    const [categories, allies] = await Promise.all([
      $axios.$get('/categoryAllies/getAllAdmin').catch(() => null),
      $axios.$get('/allies/getAllAdmin').catch(() => null),
    ])
    return {
      categories: (categories && categories.data) || [],
      allies: (allies && allies.data) || [],
    }
  },
  data: () => ({
    categories: [],
    allies: [],
    search: '',
    dialog: false,
    moveDialog: false,
    moveAlly: null,
    moveTarget: '',
    valid: true,
    loading: false,
    // Reglas
    nameRules: [
      (v) => !!v || 'El nombre de la categoría es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripción de la categoría es requerida',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    // Formulario
    name: '',
    description: '',
    image: '',
    imageSelected: null,
  }),
  head() {
    return { title: 'Categorías de aliados' }
  },
  computed: {
    sortedCategories() {
      return [...this.categories].sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', 'es')
      )
    },
    groups() {
      return this.sortedCategories.map((category) => ({
        category,
        allies: this.allies
          .filter((a) => this.catId(a.category) === category._id)
          .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'es')),
      }))
    },
    orphans() {
      const ids = new Set(this.categories.map((c) => c._id))
      return this.allies.filter((a) => !ids.has(this.catId(a.category)))
    },
    term() {
      return (this.search || '').trim().toLowerCase()
    },
    filteredGroups() {
      if (!this.term) return this.groups
      return this.groups
        .map((g) => {
          const catMatch = [g.category.name, g.category.description]
            .join(' ')
            .toLowerCase()
            .includes(this.term)
          if (catMatch) return g
          const allies = g.allies.filter((a) => this.matches(a))
          return allies.length ? { ...g, allies } : null
        })
        .filter(Boolean)
    },
    filteredOrphans() {
      if (!this.term) return this.orphans
      return this.orphans.filter((a) => this.matches(a))
    },
  },
  methods: {
    optimizeImage,
    catId(category) {
      return category && typeof category === 'object'
        ? category._id
        : category || ''
    },
    matches(ally) {
      return (ally.name || '').toLowerCase().includes(this.term)
    },
    initial(name) {
      return (name || '?').trim().charAt(0).toUpperCase()
    },
    to() {
      this.$router.back()
    },
    openMove(ally) {
      this.moveAlly = ally
      this.moveTarget = ''
      this.moveDialog = true
    },
    openAdd(categoryId) {
      this.moveAlly = null
      this.moveTarget = categoryId
      this.moveDialog = true
    },
    async refresh() {
      const [categories, allies] = await Promise.all([
        this.$axios.$get('/categoryAllies/getAllAdmin').catch(() => null),
        this.$axios.$get('/allies/getAllAdmin').catch(() => null),
      ])
      if (categories) this.categories = categories.data || []
      if (allies) this.allies = allies.data || []
    },
    async newCategory() {
      if (!this.$refs.form.validate()) return
      try {
        this.loading = true
        const instanceResult = await this.$cloudinary.upload(
          this.imageSelected,
          {
            folder: 'categoriesAllies',
            uploadPreset: 'megashop_unsigned',
          }
        )
        this.image = instanceResult.secure_url

        await this.$axios.$post(`/categoryAllies/create`, {
          name: this.name.trim(),
          description: this.description.trim(),
          image: this.image,
        })

        this.$swal({
          icon: 'success',
          title: 'Categoría creada',
          text: 'Ahora puedes agregarle aliados.',
          timer: 2200,
          showConfirmButton: false,
        })
        this.close()
        this.refresh()
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'Error al crear la categoría',
          text: 'Verifique los campos e inténtelo nuevamente',
        })
      } finally {
        this.loading = false
      }
    },
    close() {
      this.dialog = false
      this.name = ''
      this.description = ''
      this.image = ''
      this.imageSelected = null
      if (this.$refs.form) this.$refs.form.resetValidation()
    },
    selectFile(file) {
      if (!file) {
        this.imageSelected = null
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        this.imageSelected = e.target.result
      }
      reader.readAsDataURL(file)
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

.ca {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}
.ca-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 22px;
}
.ca-head__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.ca-search {
  width: 260px;
  background: #fff;
}
.ca-back {
  width: 34px;
  height: 34px;
  margin-right: 14px;
  flex: none;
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
.ca-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 4px;
  &--warn {
    color: #d97706;
  }
}
.ca-title {
  font-size: clamp(1.5rem, 2.6vw, 2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
}
.ca-sub {
  margin: 4px 0 0;
  font-size: 0.88rem;
  color: $muted;
}
.ca-cta {
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.9) !important;
}
.ca-alert {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  margin-bottom: 20px;
  border-radius: 16px;
  background: #fff7eb;
  border: 1px solid #fde2b8;
  color: #7a4a06;
  font-size: 0.9rem;
}
.ca-noresults {
  color: $muted;
  text-align: center;
  padding: 32px 0;
}

/* Vacío */
.ca-empty {
  text-align: center;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 56px 24px;
  box-shadow: 0 24px 48px -32px rgba(28, 35, 64, 0.45);
  h2 {
    font-size: 1.35rem;
    font-weight: 800;
    color: $ink;
    margin-top: 16px;
  }
  p {
    color: $muted;
    margin: 6px 0 22px;
  }
}
.ca-empty__icon {
  width: 84px;
  height: 84px;
  margin: 0 auto;
  border-radius: 50%;
  background: #eef2fd;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Tarjetas */
.ca-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  align-items: start;
}
.ca-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 24px 48px -32px rgba(28, 35, 64, 0.45);
  &.is-orphan {
    border-color: #fde2b8;
    background: #fffdf8;
  }
}
.ca-card__cover {
  display: block;
  text-decoration: none;
}
.ca-card__cover-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  padding: 14px 18px;
  h2 {
    color: #fff;
    font-size: 1.3rem;
    font-weight: 800;
    letter-spacing: -0.01em;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  }
}
.ca-state {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  &.is-on {
    color: #16a34a;
  }
  &.is-off {
    color: #dc2626;
  }
}
.ca-card__body {
  padding: 16px 18px 18px;
}
.ca-card__desc {
  font-size: 0.88rem;
  color: #3f4763;
  margin-bottom: 12px !important;
}
.ca-card__label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 700;
  color: $ink;
  margin-bottom: 8px;
  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}
.ca-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 0.8rem;
  font-weight: 700;
  color: $primary;
  &:hover {
    text-decoration: underline;
  }
}
.ca-allies {
  list-style: none;
  padding: 0 !important;
  display: grid;
  gap: 6px;
}
.ca-ally {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 14px;
  background: #f7f8fc;
  border: 1px solid $line;
}
.ca-ally__main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  &:hover .ca-ally__name {
    color: $primary;
  }
}
.ca-ally__initial {
  font-weight: 800;
  color: $primary;
}
.ca-ally__name {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  font-size: 0.92rem;
  color: $ink;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ca-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  &.is-on {
    background: #16a34a;
    box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.15);
  }
  &.is-off {
    background: #dc2626;
    box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.15);
  }
}
.ca-ally__move {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $muted;
  &:hover {
    background: #eef2fd;
    .v-icon {
      color: $primary !important;
    }
  }
}
.ca-allies-empty {
  font-size: 0.85rem;
  color: $muted;
  padding: 14px;
  text-align: center;
  border: 1px dashed #d8dde9;
  border-radius: 14px;
}
.ca-card__more {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 14px;
  font-size: 0.82rem;
  font-weight: 700;
  color: $primary;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}
.ca-orphan-title {
  font-size: 1.2rem;
  font-weight: 800;
  color: $ink;
}

/* Diálogo */
.ca-dialog {
  border-radius: 24px !important;
}
.ca-dialog__head {
  padding: 24px 24px 8px;
  h3 {
    font-size: 1.3rem;
    font-weight: 800;
    color: $ink;
  }
}
.ca-preview {
  border-radius: 14px;
  border: 1px solid $line;
}

@media (max-width: 600px) {
  .ca-search {
    width: 100%;
  }
  .ca-head__actions {
    width: 100%;
  }
}
</style>
