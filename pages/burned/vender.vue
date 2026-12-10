<template>
  <div class="bs">
    <v-container class="pt-6 pb-14">
      <!-- Migas -->
      <nav class="bs-crumbs" aria-label="Ruta de navegación">
        <button class="bs-back" aria-label="Volver a Burned" @click="$router.push('/burned')">
          <v-icon small color="#1c2340">mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/">Inicio</NuxtLink>
        <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
        <NuxtLink to="/burned">Burned</NuxtLink>
        <v-icon x-small color="#6b7490">mdi-chevron-right</v-icon>
        <span class="bs-crumbs__current">Vender</span>
      </nav>

      <header class="bs-head">
        <span class="bs-eyebrow">Seminuevos · Burned</span>
        <h1 class="bs-title">Vende tu tecnología o vehículo seminuevo</h1>
        <p class="bs-sub">
          Envíanos los datos y fotos de tu producto. Lo revisamos, calificamos su estado y,
          si todo está en orden, lo publicamos en Burned.
        </p>
      </header>

      <!-- Requisito -->
      <div class="bs-rule">
        <v-icon color="#b86e00">mdi-file-document-alert-outline</v-icon>
        <div>
          <b>Solo se aceptan productos con factura o documentos de propiedad.</b>
          <span>
            Para tecnología: factura de compra. Para vehículos: matrícula y, si aplica, contrato
            de compraventa. Sin estos documentos la solicitud no se puede enviar.
          </span>
        </div>
      </div>

      <!-- Sin sesión -->
      <section v-if="!$auth.loggedIn" class="bs-card bs-center">
        <span class="bs-center__icon"><v-icon size="34" color="primary">mdi-account-lock-outline</v-icon></span>
        <h2>Inicia sesión para vender</h2>
        <p>Necesitamos saber quién eres para revisar los documentos y contactarte.</p>
        <v-btn rounded depressed large color="primary" class="text-none font-weight-bold" nuxt to="/auth/login">
          <v-icon left>mdi-login</v-icon>
          Iniciar sesión
        </v-btn>
      </section>

      <!-- Enviada -->
      <section v-else-if="sent" class="bs-card bs-center">
        <span class="bs-center__icon is-ok"><v-icon size="34" color="#15925f">mdi-check-decagram</v-icon></span>
        <h2>¡Solicitud enviada!</h2>
        <p>
          Revisaremos tu producto y tus documentos, y te escribiremos por WhatsApp o correo
          con la respuesta.
        </p>
        <div class="bs-center__actions">
          <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="reset">
            Enviar otro producto
          </v-btn>
          <v-btn rounded outlined color="primary" class="text-none font-weight-bold" nuxt to="/burned">
            Volver a Burned
          </v-btn>
        </div>
      </section>

      <!-- Formulario -->
      <v-form v-else ref="form" v-model="valid" lazy-validation @submit.prevent="submit">
        <v-row>
          <v-col cols="12" md="8">
            <!-- 1. Tipo -->
            <section class="bs-card">
              <h2 class="bs-card__title"><span class="bs-num">1</span> ¿Qué quieres vender?</h2>
              <div class="bs-types" role="radiogroup" aria-label="Tipo de producto">
                <button
                  v-for="t in types"
                  :key="t.value"
                  type="button"
                  role="radio"
                  :aria-checked="String(form.type === t.value)"
                  class="bs-type"
                  :class="{ 'is-active': form.type === t.value }"
                  @click="form.type = t.value"
                >
                  <v-icon :color="form.type === t.value ? 'primary' : '#6b7490'">{{ t.icon }}</v-icon>
                  <b>{{ t.label }}</b>
                  <small>{{ t.detail }}</small>
                </button>
              </div>
            </section>

            <!-- 2. Producto -->
            <section class="bs-card">
              <h2 class="bs-card__title"><span class="bs-num">2</span> Datos del producto</h2>
              <v-row dense>
                <v-col cols="12">
                  <v-text-field
                    v-model.trim="form.title"
                    :label="isVehicle ? 'Vehículo (ej. Moto Honda CB 190)' : 'Producto (ej. iPhone 13 128 GB)'"
                    :rules="[req]"
                    counter="120"
                    maxlength="120"
                    outlined
                    dense
                  />
                </v-col>
                <v-col cols="12" sm="4">
                  <v-text-field v-model.trim="form.brand" label="Marca" maxlength="80" outlined dense />
                </v-col>
                <v-col cols="12" sm="4">
                  <v-text-field v-model.trim="form.model" label="Modelo" maxlength="80" outlined dense />
                </v-col>
                <v-col cols="12" sm="4">
                  <v-text-field
                    v-model.trim="form.year"
                    :label="isVehicle ? 'Año' : 'Año de compra'"
                    maxlength="4"
                    inputmode="numeric"
                    :rules="[yearRule]"
                    outlined
                    dense
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model.trim="form.usageTime"
                    :label="isVehicle ? 'Uso (ej. 2 años, 15 000 km)' : 'Tiempo de uso (ej. 8 meses)'"
                    :rules="[req]"
                    maxlength="80"
                    outlined
                    dense
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="form.price"
                    label="Precio que esperas"
                    prefix="$"
                    type="number"
                    min="1"
                    step="0.01"
                    :rules="[priceRule]"
                    outlined
                    dense
                  />
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    v-model.trim="form.description"
                    label="Estado, detalles y accesorios que incluye"
                    :rules="[req]"
                    counter="2000"
                    maxlength="2000"
                    rows="4"
                    auto-grow
                    outlined
                    dense
                  />
                </v-col>
              </v-row>

              <!-- Estado -->
              <div class="bs-states">
                <h3 class="bs-states__title">Estado</h3>
                <p class="bs-hint">Califica con honestidad del 1 al 10. Lo verificaremos al revisar el producto.</p>
                <div v-for="s in stateBars" :key="s.key" class="bs-state-row">
                  <div class="bs-state-row__head">
                    <span class="bs-state-row__label">
                      <v-icon small :color="scoreColor(form[s.key])">{{ s.icon }}</v-icon>
                      {{ s.label }}
                    </span>
                    <span class="bs-state-row__value" :style="{ color: scoreColor(form[s.key]) }">
                      <b>{{ form[s.key] || '–' }}</b>/10
                      <small v-if="form[s.key]">{{ scoreText(form[s.key]) }}</small>
                    </span>
                  </div>
                  <v-slider
                    v-model="form[s.key]"
                    :aria-label="`Estado ${s.label.toLowerCase()} del 1 al 10`"
                    min="0"
                    max="10"
                    step="1"
                    ticks
                    :thumb-label="form[s.key] ? 'always' : false"
                    :color="scoreColor(form[s.key])"
                    :track-color="'#e6e9f2'"
                    :rules="[scoreRule]"
                    :hint="s.hint"
                    persistent-hint
                  />
                </div>
              </div>
            </section>

            <!-- 3. Fotos -->
            <section class="bs-card">
              <h2 class="bs-card__title"><span class="bs-num">3</span> Fotos del producto</h2>
              <p class="bs-hint">Sube de 1 a {{ maxPhotos }} fotos claras: frente, laterales y detalles o daños.</p>
              <div class="bs-files">
                <div v-for="(f, i) in photos" :key="f.id" class="bs-thumb">
                  <img :src="f.data" :alt="`Foto ${i + 1}`" />
                  <button type="button" class="bs-thumb__del" :aria-label="`Quitar foto ${i + 1}`" @click="photos.splice(i, 1)">
                    <v-icon x-small color="white">mdi-close</v-icon>
                  </button>
                </div>
                <label v-if="photos.length < maxPhotos" class="bs-add">
                  <input type="file" accept="image/*" multiple @change="pick($event, photos, maxPhotos)" />
                  <v-icon color="primary">mdi-camera-plus-outline</v-icon>
                  <small>Agregar fotos</small>
                </label>
              </div>
              <p v-if="tried && !photos.length" class="bs-error">Sube al menos una foto del producto.</p>
            </section>

            <!-- 4. Documentos -->
            <section class="bs-card bs-card--docs">
              <h2 class="bs-card__title"><span class="bs-num">4</span> Factura o documentos de propiedad</h2>
              <p class="bs-hint">
                Obligatorio. Sube una foto o escaneo legible (hasta {{ maxDocs }} imágenes). Solo el equipo de
                Megashop los ve: no se publican.
              </p>
              <v-select
                v-model="form.documentType"
                :items="docTypes"
                label="¿Qué documento adjuntas?"
                :rules="[req]"
                outlined
                dense
                class="bs-doc-type"
              />
              <div class="bs-files">
                <div v-for="(f, i) in documents" :key="f.id" class="bs-thumb bs-thumb--doc">
                  <img :src="f.data" :alt="`Documento ${i + 1}`" />
                  <button type="button" class="bs-thumb__del" :aria-label="`Quitar documento ${i + 1}`" @click="documents.splice(i, 1)">
                    <v-icon x-small color="white">mdi-close</v-icon>
                  </button>
                </div>
                <label v-if="documents.length < maxDocs" class="bs-add bs-add--doc">
                  <input type="file" accept="image/*" multiple @change="pick($event, documents, maxDocs)" />
                  <v-icon color="#b86e00">mdi-file-document-plus-outline</v-icon>
                  <small>Agregar documento</small>
                </label>
              </div>
              <p v-if="tried && !documents.length" class="bs-error">
                Sin factura o documentos de propiedad no podemos recibir tu producto.
              </p>
            </section>
          </v-col>

          <v-col cols="12" md="4">
            <!-- 5. Contacto -->
            <section class="bs-card bs-sticky">
              <h2 class="bs-card__title"><span class="bs-num">5</span> Tus datos</h2>
              <v-text-field v-model.trim="form.sellerName" label="Nombre y apellido" :rules="[req]" maxlength="120" outlined dense />
              <v-text-field
                v-model.trim="form.whatsapp"
                label="WhatsApp"
                placeholder="0991234567"
                inputmode="tel"
                :rules="[phoneRule]"
                maxlength="15"
                prepend-inner-icon="mdi-whatsapp"
                outlined
                dense
              />
              <v-text-field :value="$auth.user && $auth.user.email" label="Correo" disabled outlined dense />

              <v-checkbox v-model="form.declaration" :rules="[(v) => !!v || 'Debes aceptar esta declaración']" class="mt-0">
                <template #label>
                  <span class="bs-declare">
                    Declaro que el producto es de mi propiedad, tiene origen legal y que los documentos
                    adjuntos son verdaderos.
                  </span>
                </template>
              </v-checkbox>

              <v-btn
                type="submit"
                block
                x-large
                rounded
                depressed
                color="primary"
                class="text-none font-weight-bold"
                :loading="sending"
              >
                <v-icon left>mdi-send-outline</v-icon>
                Enviar solicitud
              </v-btn>
              <p class="bs-note">
                <v-icon x-small color="#6b7490">mdi-information-outline</v-icon>
                Enviar la solicitud no publica el producto: primero lo revisamos.
              </p>
            </section>
          </v-col>
        </v-row>
      </v-form>

      <!-- Mis solicitudes -->
      <section v-if="$auth.loggedIn && myRequests.length" class="bs-card">
        <h2 class="bs-card__title">
          <v-icon small color="primary">mdi-history</v-icon>
          Mis solicitudes
        </h2>
        <ul class="bs-mine">
          <li v-for="r in myRequests" :key="r._id">
            <img v-if="r.photos && r.photos[0]" :src="thumb(r.photos[0])" alt="" />
            <span v-else class="bs-mine__ph"><v-icon small>mdi-image-outline</v-icon></span>
            <div class="bs-mine__info">
              <b>{{ r.title }}</b>
              <small>{{ formatDate(r.createdAt) }} · ${{ Number(r.price).toFixed(2) }}</small>
              <small v-if="r.state === 'rejected' && r.adminNote" class="bs-mine__note">Motivo: {{ r.adminNote }}</small>
            </div>
            <span class="bs-state" :class="`is-${r.state}`">{{ stateText[r.state] || r.state }}</span>
          </li>
        </ul>
      </section>
    </v-container>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'

const MAX_BYTES = 8 * 1024 * 1024
const emptyForm = () => ({
  type: 'tecnologia',
  title: '',
  brand: '',
  model: '',
  year: '',
  usageTime: '',
  price: '',
  description: '',
  documentType: '',
  sellerName: '',
  whatsapp: '',
  declaration: false,
  stateFunctional: 0,
  stateFisico: 0,
})

export default {
  data() {
    return {
      valid: true,
      tried: false,
      sending: false,
      sent: false,
      form: emptyForm(),
      photos: [],
      documents: [],
      myRequests: [],
      maxPhotos: 6,
      maxDocs: 3,
      types: [
        { value: 'tecnologia', label: 'Tecnología', detail: 'Celulares, laptops, consolas, TV…', icon: 'mdi-laptop' },
        { value: 'vehiculo', label: 'Vehículo', detail: 'Autos, motos, bicicletas eléctricas…', icon: 'mdi-car-side' },
      ],
      stateBars: [
        {
          key: 'stateFunctional',
          label: 'Funcional',
          icon: 'mdi-cog-outline',
          hint: '¿Qué tan bien funciona? 10 = todo funciona perfecto.',
        },
        {
          key: 'stateFisico',
          label: 'Físico',
          icon: 'mdi-hand-back-left-outline',
          hint: '¿Cómo se ve? 10 = sin rayones ni golpes.',
        },
      ],
      stateText: { pending: 'En revisión', approved: 'Aprobada', rejected: 'Rechazada' },
    }
  },
  head() {
    return { title: 'Vender mi seminuevo · Burned | Megashop' }
  },
  computed: {
    isVehicle() {
      return this.form.type === 'vehiculo'
    },
    docTypes() {
      return this.isVehicle
        ? ['Matrícula del vehículo', 'Matrícula y contrato de compraventa', 'Factura del vehículo']
        : ['Factura de compra', 'Factura y garantía', 'Otro documento de propiedad']
    },
  },
  watch: {
    'form.type'() {
      if (!this.docTypes.includes(this.form.documentType)) this.form.documentType = ''
    },
  },
  mounted() {
    this.prefill()
    this.loadMine()
  },
  methods: {
    req: (v) => !!(v && String(v).trim()) || 'Campo requerido',
    priceRule: (v) => Number(v) > 0 || 'Indica un precio válido',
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
    yearRule: (v) => !v || /^(19|20)\d{2}$/.test(v) || 'Año no válido',
    phoneRule: (v) => /^\+?\d{7,15}$/.test(String(v || '').replace(/[\s-]/g, '')) || 'WhatsApp no válido',
    thumb(url) {
      return optimizeImage(url, 120)
    },
    formatDate(value) {
      const d = this.$dayjs(value)
      return d.isValid() ? d.format('DD/MM/YYYY') : ''
    },
    prefill() {
      const u = this.$auth.user || {}
      if (!this.form.sellerName) this.form.sellerName = `${u.name || ''} ${u.lastName || ''}`.trim()
      if (!this.form.whatsapp && u.phone) this.form.whatsapp = String(u.phone).replace(/^\+593/, '0')
    },
    async loadMine() {
      if (!this.$auth.loggedIn) return
      try {
        const res = await this.$axios.$get('/burned/requests/mine')
        this.myRequests = (res && res.data) || []
      } catch (e) {
        this.myRequests = []
      }
    },
    pick(event, list, max) {
      const files = Array.from(event.target.files || [])
      event.target.value = ''
      files.slice(0, Math.max(0, max - list.length)).forEach((file) => {
        if (!file.type.startsWith('image/')) {
          this.$swal({ icon: 'warning', title: 'Solo imágenes', text: 'Sube fotos o escaneos en JPG o PNG.', confirmButtonColor: '#2b4ba3' })
          return
        }
        if (file.size > MAX_BYTES) {
          this.$swal({ icon: 'warning', title: 'Imagen muy pesada', text: `${file.name} supera los 8 MB.`, confirmButtonColor: '#2b4ba3' })
          return
        }
        const reader = new FileReader()
        reader.onload = (e) => {
          if (list.length < max) list.push({ id: `${Date.now()}-${Math.random()}`, data: e.target.result })
        }
        reader.readAsDataURL(file)
      })
    },
    async uploadAll(list, folder) {
      const urls = []
      for (const f of list) {
        const r = await this.$cloudinary.upload(f.data, { folder, uploadPreset: 'megashop_unsigned' })
        if (!r || !r.secure_url) throw new Error('upload')
        urls.push(r.secure_url)
      }
      return urls
    },
    async submit() {
      this.tried = true
      const formOk = this.$refs.form.validate()
      if (!formOk || !this.photos.length || !this.documents.length) {
        this.$swal({
          icon: 'info',
          title: 'Faltan datos',
          text: !this.documents.length
            ? 'Adjunta la factura o los documentos de propiedad para poder enviar la solicitud.'
            : 'Revisa los campos marcados en rojo.',
          confirmButtonColor: '#2b4ba3',
        })
        return
      }
      this.sending = true
      try {
        const [photos, documents] = await Promise.all([
          this.uploadAll(this.photos, 'BurnedRequests/fotos'),
          this.uploadAll(this.documents, 'BurnedRequests/documentos'),
        ])
        await this.$axios.$post('/burned/request', {
          ...this.form,
          price: Number(this.form.price),
          photos,
          documents,
        })
        this.sent = true
        window.scrollTo({ top: 0, behavior: 'smooth' })
        this.loadMine()
      } catch (error) {
        const msg = error && error.response && error.response.data && error.response.data.message
        this.$swal({
          icon: 'error',
          title: 'No pudimos enviar tu solicitud',
          text: msg || 'Revisa tu conexión e inténtalo de nuevo.',
          confirmButtonColor: '#2b4ba3',
        })
      } finally {
        this.sending = false
      }
    },
    reset() {
      this.form = emptyForm()
      this.photos = []
      this.documents = []
      this.tried = false
      this.sent = false
      this.$nextTick(() => {
        this.prefill()
        if (this.$refs.form) this.$refs.form.resetValidation()
      })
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
$warn: #b86e00;

.bs {
  background: #f7f8fc;
  min-height: 70vh;
}
.bs-crumbs {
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
.bs-crumbs__current {
  color: $ink;
  font-weight: 700;
}
.bs-back {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid $line;
  margin-right: 4px;
}
.bs-head {
  max-width: 720px;
  margin-bottom: 16px;
}
.bs-eyebrow {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.bs-title {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
  margin: 4px 0 8px;
}
.bs-sub {
  color: $muted;
  margin: 0;
}

/* Requisito */
.bs-rule {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px 18px;
  margin-bottom: 18px;
  border-radius: 18px;
  background: #fff7e8;
  border: 1px solid #f6dca8;
  div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  b {
    color: #8a5300;
  }
  span {
    color: #8a6a3a;
    font-size: 0.88rem;
  }
}

/* Tarjetas */
.bs-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 22px;
  padding: 20px 22px;
  margin-bottom: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.bs-card--docs {
  border-color: #f6dca8;
}
.bs-card__title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.02rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
}
.bs-num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: inline-grid;
  place-items: center;
  background: #eef2ff;
  color: $primary;
  font-size: 0.8rem;
}
.bs-hint {
  color: $muted;
  font-size: 0.86rem;
  margin: -6px 0 12px;
}
.bs-error {
  color: #c62828;
  font-size: 0.82rem;
  margin: 8px 0 0;
}
.bs-sticky {
  position: sticky;
  top: 80px;
}

/* Tipo */
.bs-types {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.bs-type {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px 16px;
  border: 2px solid $line;
  border-radius: 16px;
  text-align: left;
  transition: border-color 0.15s, background 0.15s;
  b {
    color: $ink;
  }
  small {
    color: $muted;
  }
  &:hover {
    border-color: #c9d6fb;
  }
  &.is-active {
    border-color: $primary;
    background: #f4f7ff;
  }
}

/* Estado */
.bs-states {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid $line;
}
.bs-states__title {
  font-size: 0.95rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 8px;
}
.bs-state-row {
  margin-bottom: 10px;
  ::v-deep .v-slider__thumb-label {
    font-weight: 800;
  }
}
.bs-state-row__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 26px;
}
.bs-state-row__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  color: $ink;
}
.bs-state-row__value {
  font-size: 0.85rem;
  b {
    font-size: 1.15rem;
  }
  small {
    margin-left: 6px;
    font-weight: 700;
  }
}

/* Archivos */
.bs-files {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.bs-thumb,
.bs-add {
  width: 96px;
  height: 96px;
  border-radius: 14px;
}
.bs-thumb {
  position: relative;
  overflow: hidden;
  border: 1px solid $line;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.bs-thumb__del {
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
.bs-add {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 2px dashed #c9d6fb;
  background: #f7f9ff;
  cursor: pointer;
  small {
    color: $primary;
    font-weight: 700;
    font-size: 0.7rem;
    text-align: center;
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  &:hover {
    border-color: $primary;
  }
}
.bs-add--doc {
  border-color: #f0cf8f;
  background: #fffaf0;
  small {
    color: $warn;
  }
  &:hover {
    border-color: $warn;
  }
}
.bs-doc-type {
  max-width: 360px;
}

.bs-declare {
  font-size: 0.82rem;
  color: $ink;
}
.bs-note {
  font-size: 0.78rem;
  color: $muted;
  margin: 10px 0 0;
  text-align: center;
}

/* Estados centrados */
.bs-center {
  text-align: center;
  padding: 40px 24px;
  h2 {
    font-size: 1.3rem;
    font-weight: 800;
    color: $ink;
    margin-top: 12px;
  }
  p {
    color: $muted;
    max-width: 460px;
    margin: 6px auto 20px;
  }
}
.bs-center__icon {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  display: inline-grid;
  place-items: center;
  background: #eef2ff;
  &.is-ok {
    background: #e3f6ee;
  }
}
.bs-center__actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

/* Mis solicitudes */
.bs-mine {
  list-style: none;
  padding: 0;
  margin: 0;
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid $line;
    &:first-child {
      border-top: 0;
    }
  }
  img,
  .bs-mine__ph {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    object-fit: cover;
    flex: none;
  }
  .bs-mine__ph {
    display: grid;
    place-items: center;
    background: #f2f4fa;
  }
}
.bs-mine__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  b {
    color: $ink;
  }
  small {
    color: $muted;
  }
}
.bs-mine__note {
  color: #c62828 !important;
}
.bs-state {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  &.is-pending {
    color: #b86e00;
    background: #fff4e0;
  }
  &.is-approved {
    color: #15925f;
    background: #e3f6ee;
  }
  &.is-rejected {
    color: #c62828;
    background: #fdecec;
  }
}

@media (max-width: 600px) {
  .bs-types {
    grid-template-columns: 1fr;
  }
  .bs-sticky {
    position: static;
  }
}
</style>
