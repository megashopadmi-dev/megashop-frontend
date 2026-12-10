<template>
  <div class="ab">
    <v-container class="pt-4 pb-12">
      <!-- Encabezado -->
      <header class="ab-top">
        <div>
          <span class="ab-eyebrow">Seminuevos · Burned</span>
          <h1 class="ab-title">Productos Burned</h1>
          <p class="ab-sub">Publica equipos y vehículos usados con su estado calificado del 1 al 10.</p>
        </div>
        <div class="ab-top__actions">
          <v-btn rounded outlined color="primary" class="text-none font-weight-bold" nuxt to="/admin/order?tab=burned">
            <v-icon left small>mdi-inbox-arrow-down-outline</v-icon>
            Solicitudes de usuarios
          </v-btn>
          <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="openCreate">
            <v-icon left small>mdi-plus</v-icon>
            Nuevo Burned
          </v-btn>
        </div>
      </header>

      <!-- Indicadores -->
      <div class="ab-kpis">
        <div v-for="k in kpis" :key="k.label" class="ab-kpi" :class="`is-${k.tone}`">
          <span class="ab-kpi__icon"><v-icon small>{{ k.icon }}</v-icon></span>
          <div>
            <small>{{ k.label }}</small>
            <b>{{ k.value }}</b>
          </div>
        </div>
      </div>

      <!-- Listado -->
      <section class="ab-panel">
        <div class="ab-filters">
          <label class="ab-search">
            <v-icon color="#6b7490">mdi-magnify</v-icon>
            <input v-model.trim="search" type="search" placeholder="Buscar por nombre, categoría o descripción" aria-label="Buscar Burned" />
          </label>
          <v-btn-toggle v-model="availability" mandatory rounded dense>
            <v-btn value="all" small class="text-none">Todos</v-btn>
            <v-btn value="active" small class="text-none">Activos</v-btn>
            <v-btn value="inactive" small class="text-none">Inactivos</v-btn>
          </v-btn-toggle>
        </div>

        <div v-if="!filtered.length" class="ab-empty">
          <v-icon size="36" color="#c9d1e6">mdi-recycle</v-icon>
          <p>{{ burned.length ? 'No hay productos con ese filtro.' : 'Aún no hay productos Burned.' }}</p>
        </div>

        <ul v-else class="ab-list">
          <li v-for="b in filtered" :key="b._id" class="ab-item">
            <button type="button" class="ab-item__img" :aria-label="`Ver ${b.name}`" @click="detailBurner(b)">
              <img v-if="b.image" :src="thumb(b.image)" :alt="b.name" loading="lazy" />
              <v-icon v-else color="#c9d1e6">mdi-image-outline</v-icon>
            </button>
            <div class="ab-item__main">
              <span class="ab-item__cat">{{ (b.category && b.category.name) || 'Sin categoría' }}</span>
              <b class="ab-item__name">{{ b.name }}</b>
              <small class="ab-item__desc">{{ b.description }}</small>
              <span v-if="b.documents && b.documents.length" class="ab-docs">
                <v-icon x-small color="#15925f">mdi-file-document-check-outline</v-icon>
                {{ b.documentType || 'Documentos' }}:
                <a v-for="(u, i) in b.documents" :key="u" :href="u" target="_blank" rel="noopener">ver {{ i + 1 }}</a>
              </span>
              <span v-else class="ab-docs is-missing">
                <v-icon x-small color="#b86e00">mdi-file-document-alert-outline</v-icon>
                Sin documentos de propiedad
              </span>
            </div>
            <div class="ab-item__scores">
              <span v-for="sc in scoresOf(b)" :key="sc.label">
                {{ sc.label }}
                <span class="ab-bar"><i :style="{ width: `${sc.value * 10}%`, background: scoreColor(sc.value) }" /></span>
                <b :style="{ color: scoreColor(sc.value) }">{{ sc.value }}</b>
              </span>
            </div>
            <b class="ab-item__price">{{ money(b.price) }}</b>
            <span class="ab-chip" :class="b.available ? 'is-on' : 'is-off'">{{ b.available ? 'Activo' : 'Inactivo' }}</span>
            <div class="ab-item__actions">
              <v-btn icon small :aria-label="`Editar ${b.name}`" @click="detailBurner(b)">
                <v-icon small color="#2b4ba3">mdi-pencil-outline</v-icon>
              </v-btn>
              <v-btn icon small :aria-label="`Eliminar ${b.name}`" @click="deleteBurned(b)">
                <v-icon small color="#c62828">mdi-delete-outline</v-icon>
              </v-btn>
            </div>
          </li>
        </ul>
      </section>
    </v-container>

    <!-- Nuevo Burned -->
    <v-dialog v-model="dialog" max-width="880" persistent scrollable>
      <v-card class="ab-dialog">
        <div class="ab-dialog__bar">
          <div>
            <span class="ab-eyebrow">Seminuevos · Burned</span>
            <b>Nuevo producto Burned</b>
          </div>
          <v-btn icon small aria-label="Cerrar" :disabled="loading" @click="close">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>

        <v-card-text class="ab-dialog__body">
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-row>
              <v-col cols="12" md="7">
                <!-- 1. Producto -->
                <section class="ab-card">
                  <h2 class="ab-card__title"><span class="ab-num">1</span> Datos del producto</h2>
                  <div class="ab-types" role="radiogroup" aria-label="Tipo de producto">
                    <button
                      v-for="t in types"
                      :key="t.value"
                      type="button"
                      role="radio"
                      :aria-checked="String(formProduct.type === t.value)"
                      class="ab-type"
                      :class="{ 'is-active': formProduct.type === t.value }"
                      @click="formProduct.type = t.value"
                    >
                      <v-icon small :color="formProduct.type === t.value ? 'primary' : '#6b7490'">{{ t.icon }}</v-icon>
                      {{ t.label }}
                    </button>
                  </div>
                  <v-select
                    v-model="categoryId"
                    :items="category"
                    item-text="name"
                    item-value="_id"
                    label="Categoría"
                    :loading="loadingCategories"
                    :rules="[(v) => !!v || 'Selecciona una categoría']"
                    outlined
                    dense
                  />
                  <v-text-field
                    v-model.trim="formProduct.name"
                    label="Nombre (ej. iPhone 12 mini 128 GB)"
                    :rules="nameRules"
                    counter="100"
                    maxlength="100"
                    outlined
                    dense
                  />
                  <v-textarea
                    v-model.trim="formProduct.description"
                    label="Descripción y detalles"
                    :rules="descriptionRules"
                    counter="200"
                    maxlength="200"
                    rows="3"
                    auto-grow
                    outlined
                    dense
                  />
                  <v-text-field
                    v-model.trim="formProduct.include"
                    label="¿Qué incluye? (ej. cargador, caja)"
                    :rules="includeRules"
                    counter="200"
                    maxlength="200"
                    outlined
                    dense
                  />
                  <v-row dense>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model.trim="formProduct.usageTime"
                        label="Tiempo de uso (ej. 8 meses)"
                        :rules="usageTimeRules"
                        maxlength="100"
                        outlined
                        dense
                      />
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="formProduct.pricePvp"
                        label="Precio"
                        prefix="$"
                        type="number"
                        min="0"
                        step="0.01"
                        :rules="priceRules"
                        outlined
                        dense
                      />
                    </v-col>
                  </v-row>

                  <!-- Estado -->
                  <div class="ab-states">
                    <h3 class="ab-states__title">Estado</h3>
                    <p class="ab-hint">Califica del 1 al 10 según lo que verificaste.</p>
                    <div v-for="s in stateBars" :key="s.key" class="ab-state-row">
                      <div class="ab-state-row__head">
                        <span class="ab-state-row__label">
                          <v-icon small :color="scoreColor(formProduct[s.key])">{{ s.icon }}</v-icon>
                          {{ s.label }}
                        </span>
                        <span class="ab-state-row__value" :style="{ color: scoreColor(formProduct[s.key]) }">
                          <b>{{ formProduct[s.key] || '–' }}</b>/10
                          <small v-if="formProduct[s.key]">{{ scoreText(formProduct[s.key]) }}</small>
                        </span>
                      </div>
                      <v-slider
                        v-model="formProduct[s.key]"
                        :aria-label="`Estado ${s.label.toLowerCase()} del 1 al 10`"
                        min="0"
                        max="10"
                        step="1"
                        ticks
                        :thumb-label="formProduct[s.key] ? 'always' : false"
                        :color="scoreColor(formProduct[s.key])"
                        track-color="#e6e9f2"
                        :rules="[scoreRule]"
                        :hint="s.hint"
                        persistent-hint
                      />
                    </div>
                  </div>
                </section>
              </v-col>

              <v-col cols="12" md="5">
                <!-- 2. Foto -->
                <section class="ab-card">
                  <h2 class="ab-card__title"><span class="ab-num">2</span> Foto principal</h2>
                  <p class="ab-hint">JPG o PNG, máximo 2 MB.</p>
                  <label class="ab-drop" :class="{ 'has-file': formProduct.imageSelected }">
                    <input ref="file" type="file" accept="image/*" @change="selectFile" />
                    <img v-if="formProduct.imageSelected" :src="formProduct.imageSelected" alt="Vista previa" />
                    <template v-else>
                      <v-icon color="primary">mdi-camera-plus-outline</v-icon>
                      <small>Agregar foto</small>
                    </template>
                  </label>
                  <div v-if="formProduct.imageSelected" class="ab-drop__actions">
                    <span>{{ fileName }}</span>
                    <v-btn x-small rounded text color="primary" class="text-none" @click="$refs.file.click()">Cambiar</v-btn>
                  </div>
                  <p v-if="tried && !formProduct.imageSelected" class="ab-error">La foto es obligatoria.</p>
                </section>

                <!-- 3. Documentos -->
                <section class="ab-card ab-card--docs">
                  <h2 class="ab-card__title"><span class="ab-num">3</span> Factura o documentos de propiedad</h2>
                  <p class="ab-hint">
                    Obligatorio. Foto o escaneo legible, hasta {{ maxDocs }} imágenes. Solo los ve el equipo de
                    Megashop: no se publican.
                  </p>
                  <v-select
                    v-model="formProduct.documentType"
                    :items="docTypes"
                    label="¿Qué documento adjuntas?"
                    :rules="[(v) => !!v || 'Indica el tipo de documento']"
                    outlined
                    dense
                  />
                  <div class="ab-files">
                    <div v-for="(f, i) in documents" :key="f.id" class="ab-thumb">
                      <img :src="f.data" :alt="`Documento ${i + 1}`" />
                      <button type="button" class="ab-thumb__del" :aria-label="`Quitar documento ${i + 1}`" @click="documents.splice(i, 1)">
                        <v-icon x-small color="white">mdi-close</v-icon>
                      </button>
                    </div>
                    <label v-if="documents.length < maxDocs" class="ab-add-doc">
                      <input type="file" accept="image/*" multiple @change="pickDocs" />
                      <v-icon color="#b86e00">mdi-file-document-plus-outline</v-icon>
                      <small>Agregar documento</small>
                    </label>
                  </div>
                  <p v-if="tried && !documents.length" class="ab-error">
                    Sin factura o documentos de propiedad no se puede crear el producto.
                  </p>
                </section>

                <!-- 4. Contacto -->
                <section class="ab-card">
                  <h2 class="ab-card__title"><span class="ab-num">4</span> Contacto</h2>
                  <v-text-field
                    v-model.trim="formProduct.whatsapp"
                    label="WhatsApp"
                    prefix="+593"
                    placeholder="991234567"
                    inputmode="tel"
                    maxlength="9"
                    counter="9"
                    :rules="phoneRules"
                    prepend-inner-icon="mdi-whatsapp"
                    outlined
                    dense
                  />
                  <p class="ab-hint mb-0">Los interesados escriben a este número desde la página de Burned.</p>
                </section>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>

        <div class="ab-dialog__foot">
          <v-btn rounded text class="text-none" :disabled="loading" @click="close">Cancelar</v-btn>
          <v-btn rounded depressed color="primary" class="text-none font-weight-bold" :loading="loading" @click="newBurned">
            <v-icon left small>mdi-check</v-icon>
            Crear Burned
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'

const MAX_BYTES = 2 * 1024 * 1024
const emptyProduct = () => ({
  name: '',
  description: '',
  include: '',
  pricePvp: '',
  whatsapp: '',
  usageTime: '',
  stateFuntional: 0,
  statephysical: 0,
  image: '',
  imageSelected: null,
  type: 'tecnologia',
  documentType: '',
})

export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const burned = await $axios.$get('/burned/getAllAdmin')
      return { burned: (burned && burned.data) || [] }
    } catch (error) {
      return { burned: [] }
    }
  },
  data: () => ({
    dialog: false,
    search: '',
    availability: 'all',
    valid: true,
    tried: false,
    loading: false,
    loadingCategories: false,
    fileName: '',
    documents: [],
    maxDocs: 3,
    types: [
      { value: 'tecnologia', label: 'Tecnología', icon: 'mdi-laptop' },
      { value: 'vehiculo', label: 'Vehículo', icon: 'mdi-car-side' },
    ],
    categoryId: '',
    category: [],
    formProduct: emptyProduct(),
    burned: [],
    stateBars: [
      { key: 'stateFuntional', label: 'Funcional', icon: 'mdi-cog-outline', hint: '10 = todo funciona perfecto.' },
      { key: 'statephysical', label: 'Físico', icon: 'mdi-hand-back-left-outline', hint: '10 = sin rayones ni golpes.' },
    ],
    nameRules: [
      (v) => !!v || 'El nombre del producto es requerido',
      (v) => (v && v.length <= 100) || 'Máximo 100 caracteres',
    ],
    usageTimeRules: [
      (v) => !!v || 'El tiempo de uso es requerido',
      (v) => (v && v.length <= 100) || 'Máximo 100 caracteres',
    ],
    priceRules: [(v) => Number(v) > 0 || 'Indica un precio válido'],
    phoneRules: [
      (v) => !!v || 'El WhatsApp es requerido',
      (v) => /^\d{9}$/.test(v || '') || 'Escribe 9 dígitos, sin el 0 inicial',
    ],
    descriptionRules: [
      (v) => !!v || 'La descripción es requerida',
      (v) => (v && v.length <= 200) || 'Máximo 200 caracteres',
    ],
    includeRules: [
      (v) => !!v || 'Indica qué incluye el producto',
      (v) => (v && v.length <= 200) || 'Máximo 200 caracteres',
    ],
  }),
  head() {
    return { title: 'Burned | Admin Megashop' }
  },
  computed: {
    docTypes() {
      return this.formProduct.type === 'vehiculo'
        ? ['Matrícula del vehículo', 'Matrícula y contrato de compraventa', 'Factura del vehículo']
        : ['Factura de compra', 'Factura y garantía', 'Otro documento de propiedad']
    },
    filtered() {
      const q = this.normalize(this.search)
      return this.burned.filter((b) => {
        if (this.availability === 'active' && !b.available) return false
        if (this.availability === 'inactive' && b.available) return false
        if (!q) return true
        return this.normalize(`${b.name} ${b.description} ${(b.category && b.category.name) || ''}`).includes(q)
      })
    },
    kpis() {
      const active = this.burned.filter((b) => b.available).length
      return [
        { label: 'Productos', value: this.burned.length, icon: 'mdi-recycle', tone: 'all' },
        { label: 'Activos', value: active, icon: 'mdi-eye-outline', tone: 'on' },
        { label: 'Inactivos', value: this.burned.length - active, icon: 'mdi-eye-off-outline', tone: 'off' },
      ]
    },
  },
  watch: {
    'formProduct.type'() {
      if (!this.docTypes.includes(this.formProduct.documentType)) this.formProduct.documentType = ''
    },
  },
  methods: {
    pickDocs(event) {
      const files = Array.from(event.target.files || [])
      event.target.value = ''
      files.slice(0, Math.max(0, this.maxDocs - this.documents.length)).forEach((file) => {
        if (!file.type.startsWith('image/')) {
          this.$swal({ icon: 'warning', title: 'Solo imágenes', text: 'Sube fotos o escaneos en JPG o PNG.', confirmButtonColor: '#2b4ba3' })
          return
        }
        if (file.size > 8 * 1024 * 1024) {
          this.$swal({ icon: 'warning', title: 'Imagen muy pesada', text: `${file.name} supera los 8 MB.`, confirmButtonColor: '#2b4ba3' })
          return
        }
        const reader = new FileReader()
        reader.onload = (e) => {
          if (this.documents.length < this.maxDocs) {
            this.documents.push({ id: `${Date.now()}-${Math.random()}`, data: e.target.result })
          }
        }
        reader.readAsDataURL(file)
      })
    },
    normalize(s) {
      return String(s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
    },
    thumb(url) {
      return optimizeImage(url, 160)
    },
    money(v) {
      return `$${(Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    scoresOf(b) {
      return [
        { label: 'Func.', value: Number(b.stateFunctional) || 0 },
        { label: 'Fís.', value: Number(b.stateFisico) || 0 },
      ]
    },
    scoreRule: (v) => Number(v) >= 1 || 'Califica del 1 al 10',
    scoreColor(v) {
      const n = Number(v) || 0
      if (!n) return '#9aa1b9'
      if (n >= 8) return '#15925f'
      if (n >= 5) return '#e08a00'
      return '#c62828'
    },
    scoreText(v) {
      const n = Number(v) || 0
      if (n >= 9) return 'Como nuevo'
      if (n >= 7) return 'Muy bueno'
      if (n >= 5) return 'Bueno, con detalles'
      if (n >= 3) return 'Regular'
      return 'Con fallas'
    },
    detailBurner(burned) {
      this.$router.push({ path: `/admin/burnerd/${burned._id}` })
    },
    openCreate() {
      this.dialog = true
      this.loadCategories()
    },
    async loadCategories() {
      if (this.category.length) return
      this.loadingCategories = true
      try {
        const category = await this.$axios.$get('/category/getAll')
        this.category = (category && category.data) || []
      } catch (error) {
        this.category = []
      } finally {
        this.loadingCategories = false
      }
    },
    async newBurned() {
      this.tried = true
      const ok = this.$refs.form.validate()
      if (!ok || !this.formProduct.imageSelected || !this.documents.length) return
      this.loading = true
      try {
        const instanceResult = await this.$cloudinary.upload(this.formProduct.imageSelected, {
          folder: 'burner',
          uploadPreset: 'megashop_unsigned',
        })
        this.formProduct.image = instanceResult.secure_url
        const documents = []
        for (const d of this.documents) {
          const r = await this.$cloudinary.upload(d.data, { folder: 'burner/documentos', uploadPreset: 'megashop_unsigned' })
          if (!r || !r.secure_url) throw new Error('upload')
          documents.push(r.secure_url)
        }

        await this.$axios.$post('/burned/create', {
          category: this.categoryId,
          name: this.formProduct.name,
          description: this.formProduct.description,
          image: this.formProduct.image,
          price: Number(this.formProduct.pricePvp),
          include: this.formProduct.include,
          whatsapp: this.formProduct.whatsapp,
          stateFunctional: this.formProduct.stateFuntional,
          stateFisico: this.formProduct.statephysical,
          usageTime: this.formProduct.usageTime,
          type: this.formProduct.type,
          documentType: this.formProduct.documentType,
          documents,
        })

        this.$swal({
          icon: 'success',
          title: 'Burned creado',
          text: 'El producto ya aparece en la página de Burned.',
          confirmButtonColor: '#2b4ba3',
        })
        this.close()
        this.getBurned()
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo crear el Burned',
          text:
            (error && error.response && error.response.data && error.response.data.message) ||
            'Revisa los campos e inténtalo nuevamente.',
          confirmButtonColor: '#2b4ba3',
        })
      } finally {
        this.loading = false
      }
    },
    async getBurned() {
      try {
        const products = await this.$axios.$get('/burned/getAllAdmin')
        this.burned = (products && products.data) || []
      } catch (error) {
        // Se mantiene la lista actual
      }
    },
    deleteBurned(burned) {
      this.$swal({
        title: `¿Eliminar ${burned.name}?`,
        text: 'Se eliminará definitivamente de Burned.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#c62828',
        cancelButtonColor: '#6b7490',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (!result.isConfirmed) return
        try {
          await this.$axios.$delete(`/burned/delete/${burned._id}`)
          this.burned = this.burned.filter((b) => b._id !== burned._id)
          this.$swal({ icon: 'success', title: 'Eliminado', confirmButtonColor: '#2b4ba3' })
        } catch (error) {
          this.$swal({ icon: 'error', title: 'No se pudo eliminar', confirmButtonColor: '#2b4ba3' })
        }
      })
    },
    selectFile(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file) return
      if (!file.type.startsWith('image/')) {
        this.$swal({ icon: 'warning', title: 'Elige una imagen', confirmButtonColor: '#2b4ba3' })
        return
      }
      if (file.size > MAX_BYTES) {
        this.$swal({ icon: 'warning', title: 'La imagen supera los 2 MB', confirmButtonColor: '#2b4ba3' })
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        this.formProduct.imageSelected = e.target.result
        this.fileName = file.name
      }
      reader.readAsDataURL(file)
    },
    close() {
      this.dialog = false
      this.tried = false
      this.categoryId = ''
      this.fileName = ''
      this.documents = []
      this.formProduct = emptyProduct()
      this.$nextTick(() => this.$refs.form && this.$refs.form.resetValidation())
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

.ab-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}
.ab-eyebrow {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.ab-title {
  font-size: clamp(1.4rem, 2.6vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  margin: 2px 0 4px;
}
.ab-sub {
  color: $muted;
  margin: 0;
}
.ab-top__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* Indicadores */
.ab-kpis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.ab-kpi {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 18px;
  small {
    display: block;
    color: $muted;
    font-weight: 600;
  }
  b {
    font-size: 1.4rem;
    font-weight: 800;
    color: $ink;
  }
}
.ab-kpi__icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
}
.ab-kpi.is-all .ab-kpi__icon {
  background: #eef2ff;
  .v-icon {
    color: $primary !important;
  }
}
.ab-kpi.is-on .ab-kpi__icon {
  background: #e3f6ee;
  .v-icon {
    color: #15925f !important;
  }
}
.ab-kpi.is-off .ab-kpi__icon {
  background: #f1f2f6;
  .v-icon {
    color: $muted !important;
  }
}

/* Listado */
.ab-panel {
  background: #fff;
  border: 1px solid $line;
  border-radius: 22px;
  padding: 16px;
}
.ab-filters {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}
.ab-search {
  flex: 1 1 280px;
  max-width: 460px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid $line;
  border-radius: 999px;
  background: #f7f8fc;
  input {
    flex: 1;
    outline: none;
    min-width: 0;
  }
}
.ab-empty {
  text-align: center;
  color: $muted;
  padding: 36px 0;
  p {
    margin: 8px 0 0;
  }
}
.ab-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.ab-item {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto auto auto auto;
  align-items: center;
  gap: 14px;
  padding: 12px 6px;
  border-top: 1px solid $line;
  &:first-child {
    border-top: 0;
  }
}
.ab-item__img {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  overflow: hidden;
  background: #f2f4fa;
  display: grid;
  place-items: center;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.ab-item__main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.ab-item__cat {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: $accent;
}
.ab-item__name {
  color: $ink;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ab-item__desc {
  color: $muted;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ab-item__scores {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.75rem;
  color: $muted;
  > span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}
.ab-bar {
  width: 60px;
  height: 6px;
  border-radius: 999px;
  background: $line;
  overflow: hidden;
  i {
    display: block;
    height: 100%;
    border-radius: inherit;
  }
}
.ab-item__price {
  color: $ink;
  white-space: nowrap;
}
.ab-chip {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  &.is-on {
    color: #15925f;
    background: #e3f6ee;
  }
  &.is-off {
    color: $muted;
    background: #f1f2f6;
  }
}
.ab-item__actions {
  display: flex;
}

/* Diálogo */
.ab-dialog {
  border-radius: 24px !important;
  background: #f7f8fc !important;
}
.ab-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 14px 24px;
  background: #fff;
  border-bottom: 1px solid $line;
  b {
    font-size: 1.1rem;
    color: $ink;
  }
}
.ab-dialog__body {
  padding: 18px 20px 4px !important;
}
.ab-dialog__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  background: #fff;
  border-top: 1px solid $line;
}
.ab-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  padding: 18px 18px 8px;
  margin-bottom: 14px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.ab-card__title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
}
.ab-num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: inline-grid;
  place-items: center;
  background: #eef2ff;
  color: $primary;
  font-size: 0.8rem;
}
.ab-hint {
  color: $muted;
  font-size: 0.84rem;
  margin: -6px 0 12px;
}
.ab-error {
  color: #c62828;
  font-size: 0.8rem;
  margin: 6px 0 8px;
}

/* Estado */
.ab-states {
  margin-top: 4px;
  padding-top: 14px;
  border-top: 1px solid $line;
}
.ab-states__title {
  font-size: 0.95rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 8px;
}
.ab-state-row {
  margin-bottom: 6px;
  ::v-deep .v-slider__thumb-label {
    font-weight: 800;
  }
}
.ab-state-row__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 26px;
}
.ab-state-row__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  color: $ink;
}
.ab-state-row__value {
  font-size: 0.85rem;
  b {
    font-size: 1.15rem;
  }
  small {
    margin-left: 6px;
    font-weight: 700;
  }
}

.ab-docs {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
  font-size: 0.74rem;
  color: #15925f;
  a {
    color: $primary;
    font-weight: 700;
    text-decoration: none;
  }
  &.is-missing {
    color: #b86e00;
  }
}

/* Tipo */
.ab-types {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}
.ab-type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border: 2px solid $line;
  border-radius: 12px;
  font-weight: 700;
  color: $muted;
  transition: border-color 0.15s, background 0.15s;
  &:hover {
    border-color: #c9d6fb;
  }
  &.is-active {
    border-color: $primary;
    background: #f4f7ff;
    color: $ink;
  }
}

/* Documentos */
.ab-card--docs {
  border-color: #f6dca8;
}
.ab-files {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}
.ab-thumb,
.ab-add-doc {
  width: 84px;
  height: 84px;
  border-radius: 14px;
}
.ab-thumb {
  position: relative;
  overflow: hidden;
  border: 1px solid #f0cf8f;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.ab-thumb__del {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(28, 35, 64, 0.75);
}
.ab-add-doc {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 2px dashed #f0cf8f;
  background: #fffaf0;
  cursor: pointer;
  small {
    color: #b86e00;
    font-weight: 700;
    font-size: 0.68rem;
    text-align: center;
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  &:hover {
    border-color: #b86e00;
  }
}

/* Foto */
.ab-drop {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  aspect-ratio: 4 / 3;
  border: 2px dashed #c9d6fb;
  border-radius: 16px;
  background: #f7f9ff;
  overflow: hidden;
  cursor: pointer;
  small {
    color: $primary;
    font-weight: 700;
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #fff;
  }
  &:hover {
    border-color: $primary;
  }
  &.has-file {
    border-style: solid;
    border-color: $line;
  }
}
.ab-drop__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 8px 0 10px;
  font-size: 0.78rem;
  color: $muted;
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (max-width: 960px) {
  .ab-item {
    grid-template-columns: 56px minmax(0, 1fr) auto;
    .ab-item__scores,
    .ab-chip {
      display: none;
    }
    .ab-item__actions {
      grid-column: 3;
    }
    .ab-item__price {
      display: none;
    }
  }
}
@media (max-width: 600px) {
  .ab-kpis {
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .ab-kpi {
    flex-direction: column;
    align-items: flex-start;
    padding: 10px;
  }
}
</style>
