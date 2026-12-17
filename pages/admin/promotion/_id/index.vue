<template>
  <div class="pd">
    <v-container class="pt-4 pb-12">
      <!-- Migas -->
      <nav class="pd-crumbs">
        <button type="button" class="pd-back" aria-label="Volver a promociones" @click="toList">
          <v-icon small>mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/admin/promotion">Promociones</NuxtLink>
        <v-icon x-small>mdi-chevron-right</v-icon>
        <span class="pd-crumbs__current">{{ promotion._id ? promotion.name : 'Detalle' }}</span>
      </nav>

      <!-- No encontrada -->
      <div v-if="!promotion._id" class="pd-card pd-empty">
        <v-icon size="44" color="primary">mdi-tag-off-outline</v-icon>
        <h2>No encontramos esta promoción</h2>
        <p>Puede que se haya eliminado o que el enlace no sea correcto.</p>
        <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="toList">
          Volver a promociones
        </v-btn>
      </div>

      <template v-else>
        <!-- Encabezado -->
        <header class="pd-head">
          <div class="pd-head__text">
            <span class="pd-eyebrow">Promoción</span>
            <h1 class="pd-title">{{ promotion.name }}</h1>
            <p class="pd-sub">
              <v-icon x-small>mdi-calendar-range</v-icon>
              {{ formatDate(promotion.timeStart) }} – {{ formatDate(promotion.timeFinish) }}
              <span class="pd-sep">·</span>
              {{ typeText }}
            </p>
          </div>

          <div class="pd-head__actions">
            <span class="pd-state" :class="`is-${status.key}`">
              <span class="pd-dot" />{{ status.text }}
            </span>
            <v-btn
              rounded
              outlined
              color="primary"
              class="text-none font-weight-bold"
              :loading="toggling"
              @click="toggleState"
            >
              <v-icon left small>{{ promotion.state ? 'mdi-pause-circle-outline' : 'mdi-play-circle-outline' }}</v-icon>
              {{ promotion.state ? 'Deshabilitar' : 'Habilitar' }}
            </v-btn>
            <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="openEdit">
              <v-icon left small>mdi-pencil-outline</v-icon> Editar
            </v-btn>
            <v-btn icon class="pd-del" aria-label="Eliminar promoción" @click="deletePromotion">
              <v-icon>mdi-trash-can-outline</v-icon>
            </v-btn>
          </div>
        </header>

        <!-- Avisos -->
        <div v-for="h in hints" :key="h.text" class="pd-hint" :class="`is-${h.tone}`">
          <v-icon small>{{ h.icon }}</v-icon>
          <span>{{ h.text }}</span>
        </div>

        <v-row>
          <v-col cols="12" md="7">
            <!-- Imagen -->
            <section class="pd-card pd-banner">
              <button
                v-if="promotion.image"
                type="button"
                class="pd-banner__img"
                aria-label="Ampliar imagen"
                @click="imageDialog = true"
              >
                <v-img :src="optimizeImage(promotion.image, 900)" contain max-height="420">
                  <template #placeholder>
                    <div class="pd-banner__loading"><v-progress-circular indeterminate color="primary" size="28" /></div>
                  </template>
                </v-img>
                <span v-if="discountLabel" class="pd-badge">{{ discountLabel }}</span>
              </button>
              <div v-else class="pd-banner__none">
                <v-icon size="40" color="#b7bfd6">mdi-image-off-outline</v-icon>
                <span>Esta promoción no tiene imagen</span>
              </div>
            </section>

            <!-- Descripción -->
            <section class="pd-card">
              <h2 class="pd-card__title">
                <v-icon small color="primary">mdi-text-box-outline</v-icon>
                Descripción
              </h2>
              <p class="pd-desc">{{ promotion.description || 'Sin descripción.' }}</p>
              <dl class="pd-grid pd-meta">
                <div>
                  <dt>Creada</dt>
                  <dd>{{ formatDateTime(promotion.createdAt) }}</dd>
                </div>
                <div>
                  <dt>Última edición</dt>
                  <dd>{{ formatDateTime(promotion.updatedAt) }}</dd>
                </div>
              </dl>
            </section>
          </v-col>

          <v-col cols="12" md="5">
            <!-- Descuento -->
            <section class="pd-card">
              <h2 class="pd-card__title">
                <v-icon small color="primary">mdi-sale-outline</v-icon>
                Descuento
                <span class="pd-chip">{{ typeText }}</span>
              </h2>
              <div class="pd-discount">
                <span class="pd-discount__value">{{ discountLabel || '—' }}</span>
                <small>{{ isPercentage ? 'sobre el precio PVP' : 'de descuento por unidad' }}</small>
              </div>
              <div v-if="product && pvp" class="pd-totals">
                <div><span>Precio PVP</span><span>{{ money(pvp) }}</span></div>
                <div><span>Descuento</span><span class="pd-neg">−{{ money(pvp - finalPrice) }}</span></div>
                <div class="pd-totals__grand">
                  <span>Precio con promoción</span>
                  <span>{{ money(finalPrice) }}</span>
                </div>
              </div>
            </section>

            <!-- Vigencia -->
            <section class="pd-card">
              <h2 class="pd-card__title">
                <v-icon small color="primary">mdi-calendar-clock-outline</v-icon>
                Vigencia
              </h2>
              <dl class="pd-grid">
                <div>
                  <dt>Inicio</dt>
                  <dd>{{ formatDate(promotion.timeStart) }}</dd>
                </div>
                <div>
                  <dt>Fin</dt>
                  <dd>{{ formatDate(promotion.timeFinish) }}</dd>
                </div>
                <div>
                  <dt>Duración</dt>
                  <dd>{{ durationText }}</dd>
                </div>
                <div>
                  <dt>Tiempo</dt>
                  <dd>{{ timeLeftText }}</dd>
                </div>
              </dl>
              <div class="pd-progress" :class="`is-${status.key}`">
                <span :style="{ width: `${progress}%` }" />
              </div>
            </section>

            <!-- Producto -->
            <section class="pd-card">
              <h2 class="pd-card__title">
                <v-icon small color="primary">mdi-package-variant-closed</v-icon>
                Producto
              </h2>
              <div v-if="product" class="pd-product">
                <v-avatar size="64" rounded="lg" color="#f3f5fb">
                  <img v-if="productImage" :src="optimizeImage(productImage, 160)" :alt="product.name" />
                  <v-icon v-else color="#b7bfd6">mdi-package-variant</v-icon>
                </v-avatar>
                <div class="pd-product__info">
                  <b>{{ product.name }}</b>
                  <small>
                    {{ product.brand || 'Sin marca' }}
                    <span class="pd-sep">·</span>
                    Stock: {{ product.cant != null ? product.cant : '—' }}
                  </small>
                  <div class="pd-product__links">
                    <NuxtLink :to="`/admin/product/product_detail/${product._id}`">Ver en admin</NuxtLink>
                    <a :href="`/product/${product._id}`" target="_blank" rel="noopener">
                      Ver en tienda <v-icon x-small color="primary">mdi-open-in-new</v-icon>
                    </a>
                  </div>
                </div>
              </div>
              <div v-else class="pd-noproduct">
                <v-icon color="#e08a00">mdi-package-variant-remove</v-icon>
                <div>
                  <b>Sin producto asignado</b>
                  <small>El producto se eliminó o nunca se eligió. Edita la promoción para asignar uno.</small>
                </div>
              </div>
            </section>
          </v-col>
        </v-row>
      </template>
    </v-container>

    <!-- Imagen ampliada -->
    <v-dialog v-model="imageDialog" max-width="900">
      <v-card class="pd-dialog">
        <div class="pd-dialog__bar">
          <b>{{ promotion.name }}</b>
          <div>
            <v-btn small text color="primary" class="text-none" :href="promotion.image" target="_blank" rel="noopener">
              <v-icon left small>mdi-open-in-new</v-icon> Original
            </v-btn>
            <v-btn icon aria-label="Cerrar" @click="imageDialog = false"><v-icon>mdi-close</v-icon></v-btn>
          </div>
        </div>
        <v-img :src="promotion.image" contain max-height="80vh" />
      </v-card>
    </v-dialog>

    <!-- Editar -->
    <v-dialog v-model="dialog" persistent max-width="720px" scrollable>
      <v-card class="pd-dialog">
        <div class="pd-dialog__bar">
          <b>Editar promoción</b>
          <v-btn icon aria-label="Cerrar" :disabled="loading" @click="close"><v-icon>mdi-close</v-icon></v-btn>
        </div>

        <v-card-text class="pt-5">
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-row dense>
              <v-col cols="12">
                <v-autocomplete
                  v-model="form.idProduct"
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
                ></v-autocomplete>
              </v-col>
              <v-col cols="12">
                <v-text-field
                  v-model.trim="form.name"
                  :rules="nameRules"
                  counter="100"
                  outlined
                  dense
                  label="Nombre de la promoción *"
                ></v-text-field>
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
                ></v-textarea>
              </v-col>

              <v-col cols="12" sm="6">
                <v-menu
                  v-model="menuStartDate"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
                >
                  <template #activator="{ on, attrs }">
                    <v-text-field
                      :value="formatDate(form.startDate)"
                      label="Fecha de inicio *"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      outlined
                      dense
                      v-bind="attrs"
                      v-on="on"
                    ></v-text-field>
                  </template>
                  <v-date-picker v-model="form.startDate" no-title locale="es" @input="menuStartDate = false" />
                </v-menu>
              </v-col>
              <v-col cols="12" sm="6">
                <v-menu
                  v-model="menuDate"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
                >
                  <template #activator="{ on, attrs }">
                    <v-text-field
                      :value="formatDate(form.expireDate)"
                      :rules="[() => form.expireDate >= form.startDate || 'Debe ser igual o posterior al inicio']"
                      label="Fecha de fin *"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      outlined
                      dense
                      v-bind="attrs"
                      v-on="on"
                    ></v-text-field>
                  </template>
                  <v-date-picker
                    v-model="form.expireDate"
                    :min="form.startDate"
                    no-title
                    locale="es"
                    @input="menuDate = false"
                  />
                </v-menu>
              </v-col>

              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.typePromotion"
                  :items="typeItems"
                  :rules="[(v) => !!v || 'Elige el tipo']"
                  label="Tipo de descuento *"
                  dense
                  outlined
                ></v-select>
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
                ></v-text-field>
              </v-col>

              <v-col cols="12">
                <div class="pd-switch">
                  <div>
                    <b>Promoción habilitada</b>
                    <small>Si está deshabilitada no se muestra en la tienda aunque esté vigente.</small>
                  </div>
                  <v-switch v-model="form.state" inset color="success" hide-details class="mt-0" />
                </div>
              </v-col>

              <v-col cols="12">
                <div class="pd-upload">
                  <v-img
                    v-if="imagePreview"
                    :src="imagePreview"
                    contain
                    max-height="140"
                    max-width="220"
                    class="pd-upload__img"
                  />
                  <div class="pd-upload__field">
                    <v-file-input
                      v-model="imageFile"
                      :rules="imageRules"
                      accept="image/*"
                      outlined
                      dense
                      show-size
                      prepend-icon=""
                      prepend-inner-icon="mdi-image-outline"
                      label="Cambiar imagen (opcional)"
                      hint="Máximo 2 MB. Si no eliges una, se conserva la actual."
                      persistent-hint
                      @change="selectFile"
                    ></v-file-input>
                  </div>
                </div>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <small class="pd-muted">* Campos obligatorios</small>
          <v-spacer></v-spacer>
          <v-btn text rounded class="text-none" :disabled="loading" @click="close">Cancelar</v-btn>
          <v-btn rounded depressed color="primary" class="text-none font-weight-bold" :loading="loading" @click="updatePromotion">
            Guardar cambios
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '../../../../utils/cloudinary'

export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ params, $axios }) {
    try {
      const res = await $axios.$get(`/promotion/getOneAdmin/${params.id}`)
      return { promotion: res.data || {} }
    } catch (error) {
      return { promotion: {} }
    }
  },

  data() {
    return {
      promotion: {},
      valid: true,
      loading: false,
      toggling: false,
      dialog: false,
      imageDialog: false,
      listProduct: [],
      loadingProducts: false,
      menuDate: false,
      menuStartDate: false,
      imageFile: null,
      imageSelected: null,
      form: {
        idProduct: null,
        name: '',
        description: '',
        startDate: '',
        expireDate: '',
        typePromotion: 'percentage',
        value: '',
        state: true,
      },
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
      imageRules: [(f) => !f || f.size < 2000000 || 'La imagen debe pesar menos de 2 MB'],
    }
  },

  head() {
    return { title: this.promotion.name ? `Promoción · ${this.promotion.name}` : 'Promoción' }
  },

  computed: {
    product() {
      const p = this.promotion.product
      return p && typeof p === 'object' && p._id ? p : null
    },
    productImage() {
      const img = this.product && this.product.image
      return Array.isArray(img) ? img[0] : img
    },
    isPercentage() {
      return this.promotion.typePromotion === 'percentage'
    },
    typeText() {
      return this.isPercentage ? 'Porcentaje' : 'Valor fijo'
    },
    discountLabel() {
      const v = Number(this.promotion.value) || 0
      if (v <= 0) return ''
      return this.isPercentage ? `-${v}%` : `-${this.money(v)}`
    },
    pvp() {
      return Number(this.product && this.product.pricePvp) || 0
    },
    finalPrice() {
      const v = Number(this.promotion.value) || 0
      const price = this.isPercentage ? this.pvp * (1 - v / 100) : this.pvp - v
      return Math.max(price, 0)
    },
    start() {
      return this.day(this.promotion.timeStart)
    },
    end() {
      return this.day(this.promotion.timeFinish)
    },
    status() {
      const today = this.$dayjs().startOf('day')
      if (!this.promotion.state) return { key: 'off', text: 'Deshabilitada' }
      if (this.start && today.isBefore(this.start)) return { key: 'scheduled', text: 'Programada' }
      if (this.end && today.isAfter(this.end)) return { key: 'expired', text: 'Vencida' }
      return { key: 'active', text: 'Activa' }
    },
    durationText() {
      if (!this.start || !this.end) return '—'
      const days = this.end.diff(this.start, 'day') + 1
      return days === 1 ? '1 día' : `${days} días`
    },
    timeLeftText() {
      if (!this.start || !this.end) return '—'
      const today = this.$dayjs().startOf('day')
      if (today.isBefore(this.start)) {
        const d = this.start.diff(today, 'day')
        return d === 1 ? 'Empieza mañana' : `Empieza en ${d} días`
      }
      if (today.isAfter(this.end)) {
        const d = today.diff(this.end, 'day')
        return d === 1 ? 'Venció ayer' : `Venció hace ${d} días`
      }
      const left = this.end.diff(today, 'day')
      if (left === 0) return 'Termina hoy'
      return left === 1 ? 'Termina mañana' : `Quedan ${left} días`
    },
    progress() {
      if (!this.start || !this.end) return 0
      const total = this.end.diff(this.start, 'day') + 1
      const done = this.$dayjs().startOf('day').diff(this.start, 'day') + 1
      return Math.min(Math.max((done / total) * 100, 0), 100)
    },
    hints() {
      const list = []
      if (!this.product) {
        list.push({
          tone: 'warn',
          icon: 'mdi-alert-outline',
          text: 'Esta promoción no tiene un producto asignado, así que los clientes no verán el descuento.',
        })
      }
      if (this.status.key === 'expired') {
        list.push({
          tone: 'muted',
          icon: 'mdi-calendar-remove-outline',
          text: 'La promoción ya venció y no se muestra en la tienda. Edita las fechas para volver a publicarla.',
        })
      } else if (this.status.key === 'off') {
        list.push({
          tone: 'muted',
          icon: 'mdi-eye-off-outline',
          text: 'La promoción está deshabilitada y no se muestra en la tienda.',
        })
      } else if (this.status.key === 'scheduled') {
        list.push({
          tone: 'info',
          icon: 'mdi-clock-outline',
          text: `Se publicará automáticamente el ${this.formatDate(this.promotion.timeStart)}.`,
        })
      }
      return list
    },
    valueRules() {
      return [
        (v) => (v !== '' && v != null) || 'El valor es obligatorio',
        (v) => Number(v) > 0 || 'Debe ser mayor que 0',
        (v) => this.form.typePromotion !== 'percentage' || Number(v) <= 100 || 'Un porcentaje no puede superar 100',
      ]
    },
    imagePreview() {
      return this.imageSelected || this.promotion.image || ''
    },
  },

  methods: {
    optimizeImage,

    day(value) {
      const d = this.$dayjs(String(value || '').slice(0, 10))
      return d.isValid() ? d.startOf('day') : null
    },
    formatDate(value) {
      const d = this.day(value)
      return d ? d.format('DD/MM/YYYY') : '—'
    },
    formatDateTime(value) {
      const d = this.$dayjs(value)
      return value && d.isValid() ? d.format('DD/MM/YYYY HH:mm') : '—'
    },
    money(n) {
      return `$${(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },

    toList() {
      this.$router.push('/admin/promotion')
    },

    async loadProducts() {
      if (this.listProduct.length) return
      this.loadingProducts = true
      try {
        const res = await this.$axios.$get(`/product/getAllAdmin/`)
        this.listProduct = res.data || []
      } catch (error) {
        this.listProduct = []
      } finally {
        this.loadingProducts = false
      }
    },

    openEdit() {
      const p = this.promotion
      this.form = {
        idProduct: this.product ? this.product._id : null,
        name: p.name || '',
        description: p.description || '',
        startDate: String(p.timeStart || '').slice(0, 10),
        expireDate: String(p.timeFinish || '').slice(0, 10),
        typePromotion: p.typePromotion || 'percentage',
        value: p.value,
        state: !!p.state,
      }
      // Que el producto actual aparezca aunque la lista todavía no cargue
      if (this.product && !this.listProduct.some((x) => x._id === this.product._id)) {
        this.listProduct = [this.product, ...this.listProduct]
      }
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

    selectFile(file) {
      this.imageSelected = null
      if (!file) return
      const reader = new FileReader()
      reader.onload = (e) => {
        this.imageSelected = e.target.result
      }
      reader.readAsDataURL(file)
    },

    async refresh() {
      try {
        const res = await this.$axios.$get(`/promotion/getOneAdmin/${this.$route.params.id}`)
        this.promotion = res.data || {}
      } catch (error) {}
    },

    payload(overrides = {}) {
      const p = this.promotion
      return {
        idProduct: this.product ? this.product._id : null,
        name: p.name,
        description: p.description,
        image: p.image,
        timeStart: String(p.timeStart || '').slice(0, 10),
        timeFinish: String(p.timeFinish || '').slice(0, 10),
        state: !!p.state,
        typePromotion: p.typePromotion,
        value: p.value,
        ...overrides,
      }
    },

    async updatePromotion() {
      if (!this.$refs.form.validate()) return
      this.loading = true
      try {
        let image = this.promotion.image
        if (this.imageSelected) {
          const uploaded = await this.$cloudinary.upload(this.imageSelected, {
            folder: 'promotion',
            uploadPreset: 'megashop_unsigned',
          })
          image = uploaded.secure_url
        }
        await this.$axios.$put(
          `/promotion/update/${this.promotion._id}`,
          this.payload({
            idProduct: this.form.idProduct,
            name: this.form.name,
            description: this.form.description,
            image,
            timeStart: this.form.startDate,
            timeFinish: this.form.expireDate,
            state: this.form.state,
            typePromotion: this.form.typePromotion,
            value: Number(this.form.value),
          })
        )
        await this.refresh()
        this.close()
        this.$swal({
          icon: 'success',
          title: 'Promoción actualizada',
          showConfirmButton: false,
          timer: 1800,
        })
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo actualizar la promoción',
          text: 'Por favor inténtalo nuevamente.',
        })
      } finally {
        this.loading = false
      }
    },

    async toggleState() {
      const next = !this.promotion.state
      this.toggling = true
      try {
        await this.$axios.$put(`/promotion/update/${this.promotion._id}`, this.payload({ state: next }))
        this.promotion = { ...this.promotion, state: next }
        this.$swal({
          icon: 'success',
          title: next ? 'Promoción habilitada' : 'Promoción deshabilitada',
          showConfirmButton: false,
          timer: 1500,
        })
      } catch (error) {
        this.$swal({ icon: 'error', title: 'No se pudo cambiar el estado', text: 'Por favor inténtalo nuevamente.' })
      } finally {
        this.toggling = false
      }
    },

    deletePromotion() {
      this.$swal({
        title: '¿Eliminar esta promoción?',
        html: `Se eliminará <b>${this.escape(this.promotion.name)}</b> de forma definitiva.`,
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
          await this.$axios.$delete(`/promotion/delete/${this.promotion._id}`)
          this.$swal({ icon: 'success', title: 'Promoción eliminada', showConfirmButton: false, timer: 1500 })
          this.toList()
        } catch (error) {
          this.$swal({ icon: 'error', title: 'No se pudo eliminar', text: 'Por favor inténtalo nuevamente.' })
        }
      })
    },

    escape(text) {
      return String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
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

/* Migas */
.pd-crumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.82rem;
  color: $muted;
  margin-bottom: 16px;
  a {
    color: $muted;
    text-decoration: none;
    &:hover {
      color: $primary;
    }
  }
}
.pd-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.pd-back {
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
.pd-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 16px;
}
.pd-head__text {
  min-width: 0;
}
.pd-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.pd-title {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.1;
  word-break: break-word;
}
.pd-sub {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.9rem;
  .v-icon {
    color: inherit;
  }
}
.pd-sep {
  margin: 0 4px;
}
.pd-head__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.pd-del {
  color: $c-off !important;
  background: rgba($c-off, 0.08);
}

/* Estados */
.pd-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
}
.pd-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
}
@each $name, $color in (active: $c-active, scheduled: $c-scheduled, expired: $c-expired, off: $c-off) {
  .pd-state.is-#{$name} {
    color: $color;
    background: rgba($color, 0.1);
  }
  .pd-progress.is-#{$name} span {
    background: $color;
  }
}
.pd-hint {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  margin-bottom: 12px;
  border-radius: 16px;
  font-size: 0.9rem;
  font-weight: 600;
  .v-icon {
    color: inherit;
  }
}
@each $name, $color in (warn: $c-warn, muted: $c-expired, info: $c-scheduled) {
  .pd-hint.is-#{$name} {
    color: $color;
    background: rgba($color, 0.1);
  }
}

/* Tarjetas */
.pd-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 20px 22px 16px;
  margin-bottom: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.pd-card__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.02rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
}
.pd-chip {
  margin-left: auto;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.75rem;
  font-weight: 700;
}
.pd-empty {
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
.pd-muted {
  color: $muted;
}

/* Imagen */
.pd-banner {
  padding: 12px;
}
.pd-banner__img {
  position: relative;
  display: block;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: #f7f8fc;
  cursor: zoom-in;
}
.pd-banner__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
.pd-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #e11d48;
  color: #fff;
  font-weight: 800;
  font-size: 0.95rem;
  box-shadow: 0 8px 18px -8px rgba(225, 29, 72, 0.7);
}
.pd-banner__none {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 56px 16px;
  border-radius: 16px;
  background: #f7f8fc;
  color: $muted;
  font-size: 0.9rem;
}

/* Descripción */
.pd-desc {
  color: #3f4763;
  white-space: pre-line;
  margin-bottom: 16px;
}
.pd-meta {
  padding-top: 14px;
  border-top: 1px solid $line;
}

/* Datos */
.pd-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 20px;
  margin-bottom: 6px;
  dt {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $muted;
  }
  dd {
    margin: 2px 0 0;
    font-weight: 600;
    color: $ink;
  }
}

/* Descuento */
.pd-discount {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, #fff1f4, #fff7ed);
  border: 1px solid #fde2e8;
  small {
    color: $muted;
  }
}
.pd-discount__value {
  font-size: 2.2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #e11d48;
  line-height: 1;
}
.pd-totals {
  margin-top: 12px;
  > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 5px 0;
    font-size: 0.92rem;
    color: #3f4763;
  }
}
.pd-neg {
  color: #e11d48;
  font-weight: 600;
}
.pd-totals__grand {
  margin-top: 6px;
  padding-top: 12px !important;
  border-top: 1px dashed #d8dde9;
  font-weight: 800;
  color: $ink !important;
  span:last-child {
    font-size: 1.4rem;
    letter-spacing: -0.02em;
    color: $primary;
  }
}

/* Vigencia */
.pd-progress {
  height: 8px;
  margin: 12px 0 6px;
  border-radius: 999px;
  background: $line;
  overflow: hidden;
  span {
    display: block;
    height: 100%;
    border-radius: inherit;
    transition: width 0.4s ease;
  }
}

/* Producto */
.pd-product {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 6px;
}
.pd-product__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  b {
    color: $ink;
  }
  small {
    color: $muted;
  }
}
.pd-product__links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
  font-size: 0.85rem;
  font-weight: 600;
  a {
    color: $primary;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
}
.pd-noproduct {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  margin-bottom: 6px;
  border-radius: 16px;
  background: rgba($c-warn, 0.07);
  border: 1px solid rgba($c-warn, 0.25);
  div {
    display: flex;
    flex-direction: column;
  }
  b {
    color: $ink;
  }
  small {
    color: $muted;
  }
}

/* Diálogos */
.pd-dialog {
  border-radius: 20px !important;
  overflow: hidden;
}
.pd-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px 10px 20px;
  border-bottom: 1px solid $line;
  color: $ink;
}
.pd-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 14px;
  background: #f6f8fe;
  border: 1px solid #dbe3fb;
  div {
    display: flex;
    flex-direction: column;
  }
  b {
    color: $ink;
    font-size: 0.92rem;
  }
  small {
    color: $muted;
  }
}
.pd-upload {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
}
.pd-upload__img {
  border-radius: 12px;
  background: #f7f8fc;
  border: 1px solid $line;
}
.pd-upload__field {
  flex: 1;
  min-width: 220px;
}

@media (max-width: 600px) {
  .pd-card {
    padding: 16px 14px 12px;
  }
  .pd-head__actions {
    width: 100%;
  }
}
</style>
