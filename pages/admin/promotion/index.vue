<template>
  <div class="pl">
    <v-container class="pt-4 pb-12">
      <!-- Encabezado -->
      <header class="pl-head">
        <div class="pl-head__text">
          <button type="button" class="pl-back" aria-label="Volver" @click="to">
            <v-icon small>mdi-arrow-left</v-icon>
          </button>
          <div>
            <span class="pl-eyebrow">Marketing</span>
            <h1 class="pl-title">Promociones</h1>
            <p class="pl-sub">Descuentos que se muestran en la tienda mientras están vigentes.</p>
          </div>
        </div>
        <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="openCreate">
          <v-icon left>mdi-plus</v-icon> Nueva promoción
        </v-btn>
      </header>

      <!-- Indicadores -->
      <div class="pl-stats">
        <button
          v-for="s in stats"
          :key="s.key"
          type="button"
          class="pl-stat"
          :class="[`is-${s.key}`, { 'is-on': filter === s.key }]"
          @click="filter = filter === s.key ? 'all' : s.key"
        >
          <span class="pl-stat__icon"><v-icon small>{{ s.icon }}</v-icon></span>
          <span class="pl-stat__body">
            <b>{{ s.count }}</b>
            <small>{{ s.label }}</small>
          </span>
        </button>
      </div>

      <!-- Filtros -->
      <div class="pl-toolbar">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar por nombre, descripción o producto"
          hide-details
          dense
          outlined
          clearable
          class="pl-search"
        />
        <div class="pl-chips">
          <button
            v-for="f in filters"
            :key="f.key"
            type="button"
            class="pl-chip"
            :class="{ 'is-on': filter === f.key }"
            @click="filter = f.key"
          >
            {{ f.label }}
            <span>{{ f.count }}</span>
          </button>
        </div>
      </div>

      <!-- Vacío -->
      <div v-if="!promotions.length" class="pl-card pl-empty">
        <v-icon size="44" color="primary">mdi-sale-outline</v-icon>
        <h2>Aún no hay promociones</h2>
        <p>Crea la primera para destacar un producto con descuento en la tienda.</p>
        <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="openCreate">
          <v-icon left>mdi-plus</v-icon> Nueva promoción
        </v-btn>
      </div>
      <div v-else-if="!visible.length" class="pl-card pl-empty">
        <v-icon size="40" color="#b7bfd6">mdi-filter-remove-outline</v-icon>
        <h2>Sin resultados</h2>
        <p>Ninguna promoción coincide con la búsqueda o el filtro.</p>
        <v-btn rounded outlined color="primary" class="text-none" @click="resetFilters">Limpiar filtros</v-btn>
      </div>

      <!-- Tarjetas -->
      <div v-else class="pl-grid">
        <article v-for="p in visible" :key="p._id" class="pl-item" :class="`is-${p.$status}`">
          <NuxtLink :to="`/admin/promotion/${p._id}`" class="pl-item__media">
            <img v-if="p.image" :src="optimizeImage(p.image, 520)" :alt="p.name" loading="lazy" />
            <v-icon v-else size="36" color="#b7bfd6">mdi-image-off-outline</v-icon>
            <span v-if="p.$discount" class="pl-badge">{{ p.$discount }}</span>
            <span class="pl-state" :class="`is-${p.$status}`">
              <span class="pl-dot" />{{ statusText(p.$status) }}
            </span>
          </NuxtLink>

          <div class="pl-item__body">
            <h3 class="pl-item__title">
              <NuxtLink :to="`/admin/promotion/${p._id}`">{{ p.name }}</NuxtLink>
            </h3>
            <p class="pl-item__desc">{{ p.description }}</p>

            <div v-if="p.$product" class="pl-item__product">
              <v-icon x-small>mdi-package-variant-closed</v-icon>
              <span>{{ p.$product.name }}</span>
              <b v-if="p.$final != null">{{ money(p.$final) }}</b>
            </div>
            <div v-else class="pl-item__product is-missing">
              <v-icon x-small>mdi-alert-outline</v-icon>
              <span>Sin producto asignado</span>
            </div>

            <div class="pl-item__dates">
              <span><v-icon x-small>mdi-calendar-range</v-icon> {{ formatDate(p.timeStart) }} – {{ formatDate(p.timeFinish) }}</span>
              <span class="pl-item__left" :class="`is-${p.$status}`">{{ timeLeft(p) }}</span>
            </div>
          </div>

          <footer class="pl-item__actions">
            <v-btn small rounded depressed color="primary" class="text-none font-weight-bold" :to="`/admin/promotion/${p._id}`" nuxt>
              Ver detalle
            </v-btn>
            <v-spacer />
            <v-tooltip top>
              <template #activator="{ on, attrs }">
                <v-btn
                  icon
                  small
                  :loading="toggling === p._id"
                  :aria-label="p.state ? 'Deshabilitar' : 'Habilitar'"
                  v-bind="attrs"
                  v-on="on"
                  @click="toggleState(p)"
                >
                  <v-icon small>{{ p.state ? 'mdi-pause-circle-outline' : 'mdi-play-circle-outline' }}</v-icon>
                </v-btn>
              </template>
              <span>{{ p.state ? 'Deshabilitar' : 'Habilitar' }}</span>
            </v-tooltip>
            <v-tooltip top>
              <template #activator="{ on, attrs }">
                <v-btn icon small class="pl-del" aria-label="Eliminar" v-bind="attrs" v-on="on" @click="deletePromotion(p)">
                  <v-icon small>mdi-trash-can-outline</v-icon>
                </v-btn>
              </template>
              <span>Eliminar</span>
            </v-tooltip>
          </footer>
        </article>
      </div>
    </v-container>

    <!-- Nueva promoción -->
    <v-dialog v-model="dialog" persistent max-width="720px" scrollable>
      <v-card class="pl-dialog">
        <div class="pl-dialog__bar">
          <b>Nueva promoción</b>
          <v-btn icon aria-label="Cerrar" :disabled="loading" @click="close"><v-icon>mdi-close</v-icon></v-btn>
        </div>

        <v-card-text class="pt-5">
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-row dense>
              <v-col cols="12">
                <v-autocomplete
                  v-model="form.product"
                  :items="listProduct"
                  :loading="loadingProducts"
                  :rules="[(v) => !!v || 'Elige el producto de la promoción']"
                  item-text="name"
                  item-value="_id"
                  outlined
                  dense
                  label="Producto *"
                  prepend-inner-icon="mdi-package-variant-closed"
                  no-data-text="No hay productos"
                >
                  <template #item="{ item }">
                    <v-list-item-avatar size="32" rounded class="my-1">
                      <v-img v-if="firstImage(item)" :src="optimizeImage(firstImage(item), 80)" />
                      <v-icon v-else small>mdi-package-variant</v-icon>
                    </v-list-item-avatar>
                    <v-list-item-content>
                      <v-list-item-title>{{ item.name }}</v-list-item-title>
                      <v-list-item-subtitle>
                        PVP {{ money(item.pricePvp) }}
                      </v-list-item-subtitle>
                    </v-list-item-content>
                  </template>
                </v-autocomplete>
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model.trim="form.name"
                  :rules="nameRules"
                  counter="100"
                  outlined
                  dense
                  label="Nombre de la promoción *"
                  placeholder="Ej.: Black Friday"
                />
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model.trim="form.description"
                  :rules="descriptionRules"
                  counter="100"
                  outlined
                  dense
                  auto-grow
                  rows="2"
                  label="Descripción *"
                />
              </v-col>

              <v-col cols="12" sm="6">
                <v-menu v-model="menuStart" :close-on-content-click="false" offset-y min-width="auto">
                  <template #activator="{ on, attrs }">
                    <v-text-field
                      :value="formatDate(form.timeStart)"
                      label="Fecha de inicio *"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      outlined
                      dense
                      v-bind="attrs"
                      v-on="on"
                    />
                  </template>
                  <v-date-picker v-model="form.timeStart" no-title locale="es" @input="onStartPicked" />
                </v-menu>
              </v-col>
              <v-col cols="12" sm="6">
                <v-menu v-model="menuEnd" :close-on-content-click="false" offset-y min-width="auto">
                  <template #activator="{ on, attrs }">
                    <v-text-field
                      :value="formatDate(form.timeFinish)"
                      :rules="[() => form.timeFinish >= form.timeStart || 'Debe ser igual o posterior al inicio']"
                      label="Fecha de fin *"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      outlined
                      dense
                      v-bind="attrs"
                      v-on="on"
                    />
                  </template>
                  <v-date-picker
                    v-model="form.timeFinish"
                    :min="form.timeStart"
                    no-title
                    locale="es"
                    @input="menuEnd = false"
                  />
                </v-menu>
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.typePromotion"
                  :items="typeItems"
                  label="Tipo de descuento *"
                  dense
                  outlined
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.value"
                  :rules="valueRules"
                  :prefix="form.typePromotion === 'value' ? '$' : ''"
                  :suffix="form.typePromotion === 'percentage' ? '%' : ''"
                  type="number"
                  min="0"
                  step="any"
                  outlined
                  dense
                  label="Valor del descuento *"
                />
              </v-col>

              <v-col v-if="preview" cols="12">
                <div class="pl-preview">
                  <span>Vista previa del precio</span>
                  <s>{{ money(preview.pvp) }}</s>
                  <b>{{ money(preview.final) }}</b>
                  <em>{{ preview.label }}</em>
                </div>
              </v-col>

              <v-col cols="12">
                <div class="pl-upload">
                  <div v-if="imageSelected" class="pl-upload__img">
                    <img :src="imageSelected" alt="Vista previa" />
                  </div>
                  <div class="pl-upload__field">
                    <v-file-input
                      v-model="imageFile"
                      :rules="imageRules"
                      accept="image/*"
                      outlined
                      dense
                      show-size
                      prepend-icon=""
                      prepend-inner-icon="mdi-image-outline"
                      label="Imagen de la promoción *"
                      hint="JPG o PNG, máximo 2 MB."
                      persistent-hint
                      @change="selectFile"
                    />
                  </div>
                </div>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <small class="pl-muted">* Campos obligatorios</small>
          <v-spacer />
          <v-btn text rounded class="text-none" :disabled="loading" @click="close">Cancelar</v-btn>
          <v-btn rounded depressed color="primary" class="text-none font-weight-bold" :loading="loading" @click="newPromotion">
            Crear promoción
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '../../../utils/cloudinary'
import {
  PROMOTION_STATUS,
  dayKey,
  discountLabel,
  money,
  promotionProduct,
  promotionStatus,
} from '../../../utils/promotion'

const STATUS_ORDER = { active: 0, scheduled: 1, expired: 2, off: 3 }

export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ $axios }) {
    try {
      const res = await $axios.$get(`/promotion/getAllAdmin`)
      return { promotions: (res && res.data) || [] }
    } catch (error) {
      return { promotions: [] }
    }
  },

  data() {
    return {
      promotions: [],
      search: '',
      filter: 'all',
      toggling: null,
      dialog: false,
      valid: true,
      loading: false,
      listProduct: [],
      loadingProducts: false,
      menuStart: false,
      menuEnd: false,
      imageFile: null,
      imageSelected: null,
      form: this.emptyForm(),
      typeItems: [
        { text: 'Porcentaje (%)', value: 'percentage' },
        { text: 'Valor fijo ($)', value: 'value' },
      ],
      nameRules: [
        (v) => !!v || 'El nombre es obligatorio',
        (v) => (v && v.length <= 100) || 'Máximo 100 caracteres',
      ],
      descriptionRules: [
        (v) => !!v || 'La descripción es obligatoria',
        (v) => (v && v.length <= 100) || 'Máximo 100 caracteres',
      ],
      imageRules: [
        (f) => !!f || 'La imagen es obligatoria',
        (f) => !f || f.size < 2000000 || 'La imagen debe pesar menos de 2 MB',
      ],
    }
  },

  head() {
    return { title: 'Promociones' }
  },

  computed: {
    today() {
      return this.$dayjs().format('YYYY-MM-DD')
    },
    enriched() {
      return this.promotions
        .filter(Boolean)
        .map((p) => {
          const product = promotionProduct(p)
          const pvp = Number(product && product.pricePvp) || 0
          const v = Number(p.value) || 0
          let final = null
          if (pvp) {
            final = Math.max(p.typePromotion === 'percentage' ? pvp * (1 - v / 100) : pvp - v, 0)
          }
          return {
            ...p,
            $status: promotionStatus(p, this.today),
            $discount: discountLabel(p),
            $product: product,
            $final: final,
          }
        })
        .sort(
          (a, b) =>
            STATUS_ORDER[a.$status] - STATUS_ORDER[b.$status] ||
            dayKey(a.timeFinish).localeCompare(dayKey(b.timeFinish))
        )
    },
    counts() {
      const c = { all: this.enriched.length, active: 0, scheduled: 0, expired: 0, off: 0 }
      this.enriched.forEach((p) => c[p.$status]++)
      return c
    },
    stats() {
      return [
        { key: 'active', label: 'Activas', icon: 'mdi-check-decagram-outline', count: this.counts.active },
        { key: 'scheduled', label: 'Programadas', icon: 'mdi-clock-outline', count: this.counts.scheduled },
        { key: 'expired', label: 'Vencidas', icon: 'mdi-calendar-remove-outline', count: this.counts.expired },
        { key: 'off', label: 'Deshabilitadas', icon: 'mdi-pause-circle-outline', count: this.counts.off },
      ]
    },
    filters() {
      return [
        { key: 'all', label: 'Todas', count: this.counts.all },
        ...this.stats.map((s) => ({ key: s.key, label: s.label, count: s.count })),
      ]
    },
    visible() {
      const q = (this.search || '').trim().toLowerCase()
      return this.enriched.filter((p) => {
        if (this.filter !== 'all' && p.$status !== this.filter) return false
        if (!q) return true
        return [p.name, p.description, p.$product && p.$product.name]
          .filter(Boolean)
          .some((t) => String(t).toLowerCase().includes(q))
      })
    },
    valueRules() {
      return [
        (v) => (v !== '' && v != null) || 'El valor es obligatorio',
        (v) => Number(v) > 0 || 'Debe ser mayor que 0',
        (v) => this.form.typePromotion !== 'percentage' || Number(v) <= 100 || 'Un porcentaje no puede superar 100',
      ]
    },
    preview() {
      const product = this.listProduct.find((x) => x._id === this.form.product)
      const pvp = Number(product && product.pricePvp) || 0
      const v = Number(this.form.value) || 0
      if (!pvp || v <= 0) return null
      const isPct = this.form.typePromotion === 'percentage'
      return {
        pvp,
        final: Math.max(isPct ? pvp * (1 - v / 100) : pvp - v, 0),
        label: isPct ? `-${v}%` : `-${money(v)}`,
      }
    },
  },

  methods: {
    optimizeImage,
    money,

    emptyForm() {
      const today = this.$dayjs ? this.$dayjs().format('YYYY-MM-DD') : new Date().toISOString().slice(0, 10)
      return {
        product: null,
        name: '',
        description: '',
        timeStart: today,
        timeFinish: today,
        typePromotion: 'percentage',
        value: '',
      }
    },
    statusText(key) {
      return PROMOTION_STATUS[key] || ''
    },
    formatDate(value) {
      const d = this.$dayjs(dayKey(value))
      return value && d.isValid() ? d.format('DD/MM/YYYY') : '—'
    },
    timeLeft(p) {
      const today = this.$dayjs().startOf('day')
      const start = this.$dayjs(dayKey(p.timeStart))
      const end = this.$dayjs(dayKey(p.timeFinish))
      if (!start.isValid() || !end.isValid()) return ''
      if (p.$status === 'off') return 'Oculta en la tienda'
      if (p.$status === 'scheduled') {
        const d = start.diff(today, 'day')
        return d === 1 ? 'Empieza mañana' : `Empieza en ${d} días`
      }
      if (p.$status === 'expired') {
        const d = today.diff(end, 'day')
        return d === 1 ? 'Venció ayer' : `Venció hace ${d} días`
      }
      const left = end.diff(today, 'day')
      if (left === 0) return 'Termina hoy'
      return left === 1 ? 'Termina mañana' : `Quedan ${left} días`
    },
    firstImage(product) {
      const img = product && product.image
      return Array.isArray(img) ? img[0] : img
    },
    resetFilters() {
      this.search = ''
      this.filter = 'all'
    },

    to() {
      // Vuelve a la página anterior; si se abrió directo, va al inicio
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/admin')
    },

    async getPromotions() {
      try {
        const res = await this.$axios.$get(`/promotion/getAllAdmin`)
        this.promotions = (res && res.data) || []
      } catch (error) {}
    },

    async loadProducts() {
      if (this.listProduct.length) return
      this.loadingProducts = true
      try {
        const res = await this.$axios.$get(`/product/getAllAdmin/`)
        this.listProduct = (res && res.data) || []
      } catch (error) {
        this.listProduct = []
      } finally {
        this.loadingProducts = false
      }
    },

    openCreate() {
      this.form = this.emptyForm()
      this.imageFile = null
      this.imageSelected = null
      this.dialog = true
      this.$nextTick(() => this.$refs.form && this.$refs.form.resetValidation())
      this.loadProducts()
    },

    close() {
      this.dialog = false
      this.imageFile = null
      this.imageSelected = null
    },

    onStartPicked() {
      this.menuStart = false
      if (this.form.timeFinish < this.form.timeStart) this.form.timeFinish = this.form.timeStart
    },

    selectFile(file) {
      this.imageSelected = null
      if (!file) return
      const reader = new FileReader()
      reader.onload = (e) => {
        this.imageSelected = e.target.result
      }
      reader.readAsDataURL(file)
    },

    async newPromotion() {
      if (!this.$refs.form.validate()) return
      if (!this.imageSelected) return
      this.loading = true
      try {
        const uploaded = await this.$cloudinary.upload(this.imageSelected, {
          folder: 'promotions',
          uploadPreset: 'megashop_unsigned',
        })
        await this.$axios.$post(`/promotion/create`, {
          product: this.form.product,
          name: this.form.name,
          description: this.form.description,
          timeStart: this.form.timeStart,
          timeFinish: this.form.timeFinish,
          typePromotion: this.form.typePromotion,
          value: Number(this.form.value),
          image: uploaded.secure_url,
          state: true,
        })
        this.close()
        await this.getPromotions()
        this.resetFilters()
        this.$swal({ icon: 'success', title: 'Promoción creada', showConfirmButton: false, timer: 1800 })
      } catch (error) {
        const data = error.response && error.response.data
        this.$swal({
          icon: 'error',
          title: 'No se pudo crear la promoción',
          text:
            (data && data.errors && data.errors[0] && data.errors[0].msg) ||
            (data && data.message) ||
            'Verifica los campos e inténtalo nuevamente.',
        })
      } finally {
        this.loading = false
      }
    },

    async toggleState(p) {
      const next = !p.state
      this.toggling = p._id
      try {
        await this.$axios.$put(`/promotion/update/${p._id}`, {
          idProduct: p.$product ? p.$product._id : null,
          name: p.name,
          description: p.description,
          image: p.image,
          timeStart: dayKey(p.timeStart),
          timeFinish: dayKey(p.timeFinish),
          state: next,
          typePromotion: p.typePromotion,
          value: p.value,
        })
        const target = this.promotions.find((x) => x && x._id === p._id)
        if (target) target.state = next
      } catch (error) {
        this.$swal({ icon: 'error', title: 'No se pudo cambiar el estado', text: 'Por favor inténtalo nuevamente.' })
      } finally {
        this.toggling = null
      }
    },

    deletePromotion(p) {
      this.$swal({
        title: '¿Eliminar esta promoción?',
        html: `Se eliminará <b>${this.escape(p.name)}</b> de forma definitiva.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#c62828',
        cancelButtonColor: '#6b7490',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        reverseButtons: true,
      }).then(async (result) => {
        if (!result.isConfirmed) return
        try {
          await this.$axios.$delete(`/promotion/delete/${p._id}`)
          this.promotions = this.promotions.filter((x) => x && x._id !== p._id)
          this.$swal({ icon: 'success', title: 'Promoción eliminada', showConfirmButton: false, timer: 1500 })
        } catch (error) {
          this.$swal({ icon: 'error', title: 'No se pudo eliminar', text: 'Por favor inténtalo nuevamente.' })
        }
      })
    },

    escape(text) {
      return String(text || '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
      )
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

$c-active: #15925f;
$c-scheduled: #2b6fd6;
$c-expired: #6b7490;
$c-off: #c62828;
$c-warn: #e08a00;

/* Encabezado */
.pl-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 18px;
}
.pl-head__text {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.pl-back {
  flex: none;
  width: 34px;
  height: 34px;
  margin-top: 4px;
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
.pl-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.pl-title {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.1;
}
.pl-sub {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.9rem;
}

/* Indicadores */
.pl-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.pl-stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 20px;
  background: #fff;
  border: 1px solid $line;
  text-align: left;
  box-shadow: 0 18px 36px -32px rgba(28, 35, 64, 0.45);
  transition: border-color 0.2s ease, transform 0.2s ease;
  &:hover {
    transform: translateY(-1px);
  }
}
.pl-stat__icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .v-icon {
    color: inherit;
  }
}
.pl-stat__body {
  display: flex;
  flex-direction: column;
  b {
    font-size: 1.45rem;
    font-weight: 800;
    color: $ink;
    line-height: 1.1;
  }
  small {
    color: $muted;
    font-weight: 600;
  }
}
@each $name, $color in (active: $c-active, scheduled: $c-scheduled, expired: $c-expired, off: $c-off) {
  .pl-stat.is-#{$name} .pl-stat__icon {
    color: $color;
    background: rgba($color, 0.1);
  }
  .pl-stat.is-#{$name}.is-on {
    border-color: rgba($color, 0.55);
    box-shadow: 0 0 0 3px rgba($color, 0.12);
  }
  .pl-state.is-#{$name} {
    color: $color;
  }
  .pl-item__left.is-#{$name} {
    color: $color;
  }
}

/* Filtros */
.pl-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}
.pl-search {
  flex: 1 1 280px;
  max-width: 420px;
  ::v-deep fieldset {
    border-radius: 999px;
    border-color: $line;
  }
  ::v-deep .v-input__slot {
    background: #fff !important;
  }
}
.pl-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pl-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid $line;
  background: #fff;
  color: #3f4763;
  font-size: 0.85rem;
  font-weight: 600;
  span {
    min-width: 20px;
    padding: 0 6px;
    border-radius: 999px;
    background: #eef2fd;
    color: $primary;
    font-size: 0.72rem;
    font-weight: 800;
    text-align: center;
  }
  &.is-on {
    background: $primary;
    border-color: $primary;
    color: #fff;
    span {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
  }
}

/* Tarjetas base */
.pl-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 20px 22px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.pl-empty {
  text-align: center;
  padding: 48px 24px;
  h2 {
    font-size: 1.3rem;
    font-weight: 800;
    color: $ink;
    margin-top: 12px;
  }
  p {
    color: $muted;
    margin: 6px 0 20px;
  }
}
.pl-muted {
  color: $muted;
}

/* Rejilla */
.pl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 18px;
}
.pl-item {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid $line;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 22px 40px -26px rgba(28, 35, 64, 0.5);
  }
  &.is-expired,
  &.is-off {
    .pl-item__media img {
      filter: grayscale(0.6);
      opacity: 0.8;
    }
  }
}
.pl-item__media {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 170px;
  background: #f7f8fc;
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}
.pl-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #e11d48;
  color: #fff;
  font-weight: 800;
  font-size: 0.85rem;
  box-shadow: 0 8px 18px -8px rgba(225, 29, 72, 0.7);
}
.pl-state {
  position: absolute;
  top: 10px;
  right: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  font-size: 0.75rem;
  font-weight: 700;
  box-shadow: 0 6px 14px -10px rgba(28, 35, 64, 0.6);
}
.pl-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
}
.pl-item__body {
  flex: 1;
  padding: 14px 16px 8px;
  min-width: 0;
}
.pl-item__title {
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.25;
  a {
    color: $ink;
    text-decoration: none;
    &:hover {
      color: $primary;
    }
  }
}
.pl-item__desc {
  margin: 4px 0 10px;
  color: $muted;
  font-size: 0.85rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pl-item__product {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  margin-bottom: 10px;
  border-radius: 12px;
  background: #f6f8fe;
  font-size: 0.82rem;
  color: $ink;
  .v-icon {
    color: $primary;
  }
  span {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 600;
  }
  b {
    color: $primary;
  }
  &.is-missing {
    background: rgba($c-warn, 0.1);
    color: $c-warn;
    .v-icon {
      color: inherit;
    }
  }
}
.pl-item__dates {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.8rem;
  color: $muted;
  .v-icon {
    color: inherit;
  }
}
.pl-item__left {
  font-weight: 700;
}
.pl-item__actions {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px 12px 16px;
  border-top: 1px solid $line;
}
.pl-del {
  color: $c-off !important;
}

/* Diálogo */
.pl-dialog {
  border-radius: 20px !important;
  overflow: hidden;
}
.pl-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px 10px 20px;
  border-bottom: 1px solid $line;
  color: $ink;
}
.pl-preview {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 14px;
  background: linear-gradient(135deg, #fff1f4, #fff7ed);
  border: 1px solid #fde2e8;
  span {
    color: $muted;
    font-size: 0.82rem;
    margin-right: auto;
  }
  s {
    color: $muted;
  }
  b {
    font-size: 1.2rem;
    color: $ink;
  }
  em {
    font-style: normal;
    font-weight: 800;
    color: #e11d48;
  }
}
.pl-upload {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
}
.pl-upload__img {
  width: 160px;
  height: 110px;
  border-radius: 12px;
  overflow: hidden;
  background: #f7f8fc;
  border: 1px solid $line;
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}
.pl-upload__field {
  flex: 1;
  min-width: 220px;
}

@media (max-width: 960px) {
  .pl-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .pl-search {
    max-width: none;
  }
}
</style>
