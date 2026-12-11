<template>
  <div class="cod">
    <v-container class="pt-4 pb-12">
      <!-- Migas -->
      <nav class="cod-crumbs">
        <button type="button" class="cod-back" aria-label="Volver a mis pedidos" @click="$router.push(listPath)">
          <v-icon small>mdi-arrow-left</v-icon>
        </button>
        <NuxtLink :to="listPath">Mis pedidos</NuxtLink>
        <v-icon x-small>mdi-chevron-right</v-icon>
        <template v-if="isPayment && hasOrder">
          <NuxtLink :to="detailPath">{{ order.idOrder }}</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <span class="cod-crumbs__current">Pagar</span>
        </template>
        <span v-else class="cod-crumbs__current">{{ hasOrder ? order.idOrder : 'Detalle' }}</span>
      </nav>

      <!-- No encontrado -->
      <div v-if="!hasOrder" class="cod-card cod-empty">
        <v-icon size="44" color="primary">mdi-receipt-text-remove-outline</v-icon>
        <h2>No encontramos este pedido</h2>
        <p>Puede que el enlace no sea correcto o que el pedido no pertenezca a tu cuenta.</p>
        <v-btn rounded depressed color="primary" class="text-none font-weight-bold" nuxt :to="listPath">
          Ver mis pedidos
        </v-btn>
      </div>

      <!-- Paso de pago: transferencia y comprobante -->
      <template v-else-if="isPayment">
        <header class="cod-head">
          <div>
            <span class="cod-eyebrow">Pagar pedido {{ order.idOrder }}</span>
            <h1 class="cod-title">{{ money(grandTotal) }}</h1>
            <p class="cod-sub">
              <v-icon x-small>mdi-bank-transfer</v-icon>
              Transferencia bancaria
              <span class="cod-sep">·</span>
              {{ itemsCount }} {{ itemsCount === 1 ? 'artículo' : 'artículos' }}
            </p>
          </div>
          <div class="cod-head__actions">
            <v-btn rounded outlined color="primary" class="text-none font-weight-bold" nuxt :to="detailPath">
              <v-icon left small>mdi-receipt-text-outline</v-icon>
              Ver pedido
            </v-btn>
          </div>
        </header>

        <v-row>
          <v-col cols="12" md="8">
            <div v-if="!isTransfer || !canUpload" class="cod-card cod-empty">
              <v-icon size="44" color="primary">{{ isPaid ? 'mdi-check-decagram-outline' : 'mdi-information-outline' }}</v-icon>
              <h2>{{ isPaid ? 'Este pedido ya está pagado' : 'Este pedido no admite pagos' }}</h2>
              <p>Puedes revisar su estado en el detalle del pedido.</p>
              <v-btn rounded depressed color="primary" class="text-none font-weight-bold" nuxt :to="detailPath">
                Ver pedido
              </v-btn>
            </div>
            <!-- Transferencia y comprobante -->
            <section v-else class="cod-card cod-card--focus">
              <h2 class="cod-card__title">
                <v-icon small color="primary">mdi-bank-transfer</v-icon>
                {{ !receipt || replacing ? 'Transfiere y sube tu comprobante' : 'Comprobante de pago' }}
              </h2>

              <template v-if="!receipt || replacing">
                <p class="cod-note">
                  Transfiere <b>{{ money(grandTotal) }}</b> a la siguiente cuenta y
                  sube una foto o captura del comprobante. Procesaremos tu pedido
                  cuando verifiquemos el pago.
                </p>
                <dl class="cod-bank">
                  <div v-for="row in bankRows" :key="row.label">
                    <dt>{{ row.label }}</dt>
                    <dd>
                      {{ row.value }}
                      <button
                        v-if="row.copy"
                        type="button"
                        class="cod-copy"
                        :aria-label="`Copiar ${row.label}`"
                        @click="copy(row.value, row.label)"
                      >
                        <v-icon x-small color="primary">mdi-content-copy</v-icon>
                      </button>
                    </dd>
                  </div>
                </dl>
              </template>

              <!-- Comprobante ya enviado -->
              <div v-if="receipt && !replacing" class="cod-receipt">
                <button type="button" class="cod-receipt__img" aria-label="Ver comprobante" @click="receiptDialog = true">
                  <v-img :src="optimizeImage(receipt, 600)" contain max-height="240" />
                </button>
                <div class="cod-receipt__info">
                  <span class="cod-receipt__ok">
                    <v-icon small color="#15925f">mdi-check-circle</v-icon>
                    Comprobante enviado
                  </span>
                  <small v-if="!isPaid">Lo estamos revisando. Te avisaremos cuando confirmemos el pago.</small>
                  <small v-else>Pago verificado.</small>
                  <div class="cod-receipt__actions">
                    <v-btn small rounded outlined color="primary" class="text-none" @click="receiptDialog = true">
                      <v-icon left small>mdi-magnify-plus-outline</v-icon> Ver
                    </v-btn>
                    <v-btn v-if="canUpload" small rounded text color="primary" class="text-none" @click="replacing = true">
                      <v-icon left small>mdi-swap-horizontal</v-icon> Cambiar
                    </v-btn>
                  </div>
                </div>
              </div>

              <!-- Subida -->
              <div v-if="canUpload && (!receipt || replacing)" class="cod-upload">
                <label
                  class="cod-drop"
                  :class="{ 'is-over': dragOver, 'has-file': preview }"
                  @dragover.prevent="dragOver = true"
                  @dragleave.prevent="dragOver = false"
                  @drop.prevent="onDrop"
                >
                  <input ref="file" type="file" accept="image/*" class="cod-drop__input" @change="onPick" />
                  <template v-if="preview">
                    <img :src="preview" alt="Vista previa del comprobante" class="cod-drop__preview" />
                    <span class="cod-drop__name">{{ fileName }}</span>
                  </template>
                  <template v-else>
                    <span class="cod-drop__icon"><v-icon color="primary">mdi-cloud-upload-outline</v-icon></span>
                    <b>Arrastra la imagen aquí o haz clic para elegirla</b>
                    <small>JPG o PNG, máximo 8 MB</small>
                  </template>
                </label>
                <div class="cod-upload__actions">
                  <v-btn
                    rounded
                    depressed
                    large
                    color="primary"
                    class="cod-cta text-none font-weight-bold"
                    :disabled="!imageData"
                    :loading="uploading"
                    @click="upload"
                  >
                    <v-icon left>mdi-send-outline</v-icon>
                    Enviar comprobante
                  </v-btn>
                  <v-btn v-if="preview" rounded text color="primary" class="text-none" :disabled="uploading" @click="clearFile">
                    Elegir otra
                  </v-btn>
                  <v-btn v-if="replacing" rounded text class="text-none" :disabled="uploading" @click="cancelReplace">
                    Cancelar
                  </v-btn>
                </div>
              </div>
            </section>
          </v-col>

          <v-col cols="12" md="4">
            <section class="cod-card">
              <h2 class="cod-card__title">
                <v-icon small color="primary">mdi-cart-outline</v-icon>
                Resumen
              </h2>
              <ul class="cod-products">
                <li v-for="p in products" :key="p._id">
                  <span class="cod-products__qty">{{ p.cant }}×</span>
                  <div class="cod-products__info">
                    <span class="cod-products__name">{{ p.name }}</span>
                  </div>
                  <b>{{ money(p.total) }}</b>
                </li>
              </ul>
              <div class="cod-totals">
                <div><span>Subtotal (sin IVA)</span><span>{{ money(order.subtotal) }}</span></div>
                <div><span>IVA ({{ ivaPercent }}%)</span><span>{{ money(order.iva) }}</span></div>
                <div><span>Envío</span><span>{{ shippingCost ? money(shippingCost) : 'Gratis' }}</span></div>
                <div class="cod-totals__grand">
                  <span>Total</span>
                  <span>{{ money(grandTotal) }}</span>
                </div>
              </div>
            </section>
            <p class="cod-help">
              <v-icon x-small color="#6b7490">mdi-shield-check-outline</v-icon>
              Procesamos tu pedido en cuanto verificamos el pago. ¿Dudas? Escríbenos a
              <a href="mailto:soporte@megashop.com">soporte@megashop.com</a>
            </p>
          </v-col>
        </v-row>
      </template>

      <template v-else>
        <!-- Encabezado -->
        <header class="cod-head">
          <div>
            <span class="cod-eyebrow">Mi pedido</span>
            <h1 class="cod-title">{{ order.idOrder }}</h1>
            <p class="cod-sub">
              <v-icon x-small>mdi-calendar-outline</v-icon>
              {{ formatDate(order.date) }}
              <span class="cod-sep">·</span>
              {{ itemsCount }} {{ itemsCount === 1 ? 'artículo' : 'artículos' }}
            </p>
          </div>
          <div class="cod-head__actions">
            <span class="cod-state" :class="`is-${order.state}`">
              <span class="cod-dot" />{{ stateText }}
            </span>
            <v-btn
              rounded
              outlined
              color="primary"
              class="text-none font-weight-bold"
              nuxt
              to="/"
            >
              <v-icon left small>mdi-storefront-outline</v-icon>
              Seguir comprando
            </v-btn>
          </div>
        </header>

        <!-- Progreso -->
        <section v-if="!isClosed" class="cod-card cod-progress">
          <ol>
            <li v-for="(step, i) in steps" :key="step.label" :class="{ 'is-done': step.done, 'is-current': i === currentStep }">
              <span class="cod-progress__dot">
                <v-icon v-if="step.done" x-small color="white">mdi-check</v-icon>
                <template v-else>{{ i + 1 }}</template>
              </span>
              <div>
                <b>{{ step.label }}</b>
                <small>{{ step.detail }}</small>
              </div>
            </li>
          </ol>
        </section>
        <div v-else class="cod-closed" :class="`is-${order.state}`">
          <v-icon small>mdi-close-circle-outline</v-icon>
          <span>
            Este pedido fue {{ order.state === 'canceled' ? 'cancelado' : 'rechazado' }}.
            Si tienes dudas, escríbenos a
            <a href="mailto:soporte@megashop.com">soporte@megashop.com</a>.
          </span>
        </div>

        <v-row>
          <v-col cols="12" md="8">
            <!-- Pago -->
            <section v-if="isTransfer && !isClosed" class="cod-card" :class="{ 'cod-card--focus': needsReceipt }">
              <h2 class="cod-card__title">
                <v-icon small color="primary">mdi-bank-transfer</v-icon>
                {{ needsReceipt ? 'Completa tu compra' : 'Comprobante de pago' }}
              </h2>

              <div v-if="needsReceipt" class="cod-pay">
                <div class="cod-pay__info">
                  <span>Total a pagar</span>
                  <b>{{ money(grandTotal) }}</b>
                  <small>Paga por transferencia y sube el comprobante para que procesemos tu pedido.</small>
                </div>
                <v-btn rounded depressed large color="primary" class="cod-cta text-none font-weight-bold" nuxt :to="paymentPath">
                  <v-icon left>mdi-cart-check</v-icon>
                  Comprar
                </v-btn>
              </div>

              <div v-else-if="receipt" class="cod-receipt">
                <button type="button" class="cod-receipt__img" aria-label="Ver comprobante" @click="receiptDialog = true">
                  <v-img :src="optimizeImage(receipt, 600)" contain max-height="240" />
                </button>
                <div class="cod-receipt__info">
                  <span class="cod-receipt__ok">
                    <v-icon small color="#15925f">mdi-check-circle</v-icon>
                    Comprobante enviado
                  </span>
                  <small v-if="!isPaid">Lo estamos revisando. Te avisaremos cuando confirmemos el pago.</small>
                  <small v-else>Pago verificado.</small>
                  <div class="cod-receipt__actions">
                    <v-btn small rounded outlined color="primary" class="text-none" @click="receiptDialog = true">
                      <v-icon left small>mdi-magnify-plus-outline</v-icon> Ver
                    </v-btn>
                    <v-btn v-if="canUpload" small rounded text color="primary" class="text-none" nuxt :to="paymentPath">
                      <v-icon left small>mdi-swap-horizontal</v-icon> Cambiar
                    </v-btn>
                  </div>
                </div>
              </div>
            </section>

            <!-- Productos -->
            <section class="cod-card">
              <h2 class="cod-card__title">
                <v-icon small color="primary">mdi-package-variant-closed</v-icon>
                Productos
              </h2>
              <ul class="cod-products">
                <li v-for="p in products" :key="p._id">
                  <span class="cod-products__qty">{{ p.cant }}×</span>
                  <div class="cod-products__info">
                    <NuxtLink :to="`/product/${p.idProduct}`">{{ p.name }}</NuxtLink>
                    <small>{{ money(p.price) }} c/u</small>
                  </div>
                  <b>{{ money(p.total) }}</b>
                </li>
              </ul>
              <div class="cod-totals">
                <div><span>Subtotal (sin IVA)</span><span>{{ money(order.subtotal) }}</span></div>
                <div><span>IVA ({{ ivaPercent }}%)</span><span>{{ money(order.iva) }}</span></div>
                <div><span>Envío</span><span>{{ shippingCost ? money(shippingCost) : 'Gratis' }}</span></div>
                <div class="cod-totals__grand">
                  <span>Total</span>
                  <span>{{ money(grandTotal) }}</span>
                </div>
              </div>
            </section>
          </v-col>

          <v-col cols="12" md="4">
            <!-- Entrega -->
            <section class="cod-card">
              <h2 class="cod-card__title">
                <v-icon small color="primary">{{ shipping.icon }}</v-icon>
                Entrega
              </h2>
              <div class="cod-ship">
                <b>{{ shipping.label }}</b>
                <small>{{ shipping.detail }}</small>
              </div>
              <dl v-if="order.shipment && order.shipment.type !== 'physical'" class="cod-list">
                <div>
                  <dt>Dirección</dt>
                  <dd>
                    {{ direction.main_street || '—' }}<template v-if="direction.secondary_street"> y {{ direction.secondary_street }}</template>
                  </dd>
                </div>
                <div>
                  <dt>Sector / Barrio</dt>
                  <dd>{{ direction.sector_or_barrio || '—' }}</dd>
                </div>
                <div>
                  <dt>Ciudad y provincia</dt>
                  <dd>{{ [direction.city, direction.provincie].filter(Boolean).join(', ') || '—' }}</dd>
                </div>
                <div>
                  <dt>Referencia</dt>
                  <dd>{{ direction.house_number_or_reference || '—' }}</dd>
                </div>
              </dl>
            </section>

            <!-- Datos -->
            <section class="cod-card">
              <h2 class="cod-card__title">
                <v-icon small color="primary">mdi-account-outline</v-icon>
                Tus datos
              </h2>
              <dl class="cod-list">
                <div>
                  <dt>Nombre</dt>
                  <dd>{{ clientName || '—' }}</dd>
                </div>
                <div>
                  <dt>Cédula / RUC</dt>
                  <dd>{{ user.cedula || '—' }}</dd>
                </div>
                <div>
                  <dt>Correo</dt>
                  <dd>{{ user.email || '—' }}</dd>
                </div>
                <div>
                  <dt>Teléfono</dt>
                  <dd>{{ user.phone || '—' }}</dd>
                </div>
              </dl>
            </section>

            <v-btn
              x-large
              block
              rounded
              depressed
              color="primary"
              class="cod-cta text-none font-weight-bold mb-4"
              nuxt
              :to="canPay ? paymentPath : '/'"
            >
              <template v-if="canPay">
                <v-icon left>mdi-cart-check</v-icon>
                Comprar
              </template>
              <template v-else>
                <v-icon left>mdi-cart-arrow-right</v-icon>
                Seguir comprando
              </template>
            </v-btn>
            <p class="cod-help">
              <v-icon x-small color="#6b7490">mdi-help-circle-outline</v-icon>
              ¿Necesitas ayuda con este pedido? Escríbenos a
              <a href="mailto:soporte@megashop.com">soporte@megashop.com</a>
            </p>
          </v-col>
        </v-row>
      </template>
    </v-container>

    <!-- Comprobante ampliado -->
    <v-dialog v-model="receiptDialog" max-width="760">
      <v-card class="cod-dialog">
        <div class="cod-dialog__bar">
          <b>Comprobante · {{ order.idOrder }}</b>
          <v-btn icon small aria-label="Cerrar" @click="receiptDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
        <v-img v-if="receipt" :src="receipt" contain max-height="80vh" />
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '../utils/cloudinary'
import { BANK_ROWS } from '../utils/bank'

const STATES = {
  review: 'En revisión',
  pending: 'Pendiente',
  paid: 'Pagado',
  canceled: 'Cancelado',
  rejected: 'Rechazado',
}

const SHIPPING = {
  physical: {
    label: 'Retiro en el local',
    detail: 'Miguel Riofrío entre Bolívar y Bernardo Valdivieso, Loja',
    icon: 'mdi-storefront-outline',
  },
  site: {
    label: 'Delivery en la ciudad de Loja',
    detail: 'Entrega a domicilio dentro de la ciudad',
    icon: 'mdi-moped-outline',
  },
  province: {
    label: 'Envío provincial y nacional',
    detail: 'Provincia de Loja y resto del país',
    icon: 'mdi-truck-fast-outline',
  },
}

const MAX_BYTES = 8 * 1024 * 1024

export default {
  name: 'CustomerOrderDetail',
  props: {
    initialOrder: { type: Object, default: () => ({}) },
    listPath: { type: String, required: true },
    // 'detail': detalle del pedido · 'payment': paso para transferir y subir el comprobante
    mode: { type: String, default: 'detail' },
  },
  data() {
    return {
      order: this.initialOrder || {},
      bankRows: BANK_ROWS,
      imageData: null,
      preview: null,
      fileName: '',
      dragOver: false,
      uploading: false,
      replacing: false,
      receiptDialog: false,
    }
  },
  computed: {
    // Cada pedido conserva el porcentaje con el que se creó
    ivaPercent() {
      const subtotal = Number(this.order && this.order.subtotal)
      const iva = Number(this.order && this.order.iva)
      return subtotal > 0 && iva >= 0 ? Math.round((iva / subtotal) * 100) : 15
    },
    isPayment() {
      return this.mode === 'payment'
    },
    detailPath() {
      return `${this.listPath}/order_detail/${this.order._id}`
    },
    paymentPath() {
      return `${this.listPath}/pago/${this.order._id}`
    },
    // El pedido espera la transferencia: el botón principal lleva a pagar
    canPay() {
      return this.isTransfer && this.needsReceipt
    },
    // Solo mostramos el pedido si pertenece a la cuenta con la que se inició sesión
    hasOrder() {
      if (!this.order || !this.order._id) return false
      const owner = this.order.user && (this.order.user._id || this.order.user)
      const me = this.$auth.user && (this.$auth.user.id || this.$auth.user._id)
      return !owner || !me || String(owner) === String(me)
    },
    user() {
      return (this.order.user && typeof this.order.user === 'object' && this.order.user) || {}
    },
    clientName() {
      return `${this.user.name || ''} ${this.user.lastName || ''}`.trim()
    },
    products() {
      return this.order.products || []
    },
    direction() {
      return this.order.direction || {}
    },
    payment() {
      return this.order.paymentType || {}
    },
    receipt() {
      return this.payment.photo || ''
    },
    itemsCount() {
      return this.products.reduce((t, p) => t + (Number(p.cant) || 0), 0)
    },
    shipping() {
      const type = this.order.shipment && this.order.shipment.type
      return SHIPPING[type] || { label: 'Sin especificar', detail: '', icon: 'mdi-truck-outline' }
    },
    shippingCost() {
      return Number(this.order.shipment && this.order.shipment.amount) || 0
    },
    grandTotal() {
      return Math.round(((Number(this.order.totalOrder) || 0) + this.shippingCost) * 100) / 100
    },
    stateText() {
      return STATES[this.order.state] || this.order.state
    },
    isPaid() {
      return this.order.state === 'paid'
    },
    isClosed() {
      return ['canceled', 'rejected'].includes(this.order.state)
    },
    isTransfer() {
      return !this.payment.type || this.payment.type === 'transfer'
    },
    canUpload() {
      return ['review', 'pending'].includes(this.order.state)
    },
    needsReceipt() {
      return this.canUpload && !this.receipt
    },
    steps() {
      return [
        { label: 'Pedido realizado', detail: this.formatDate(this.order.date), done: true },
        {
          label: 'Comprobante enviado',
          detail: this.receipt ? 'Recibido' : 'Pendiente de subir',
          done: !!this.receipt || this.isPaid,
        },
        {
          label: 'Pago verificado',
          detail: this.isPaid ? 'Listo para entrega' : 'Lo confirmamos al revisar el comprobante',
          done: this.isPaid,
        },
      ]
    },
    currentStep() {
      const i = this.steps.findIndex((s) => !s.done)
      return i === -1 ? this.steps.length - 1 : i
    },
  },
  methods: {
    optimizeImage,
    money(value) {
      const n = Number(value) || 0
      return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    formatDate(value) {
      if (!value) return '—'
      const d = this.$dayjs(value)
      return d.isValid() ? d.format('DD/MM/YYYY') : String(value)
    },
    async copy(text, label) {
      try {
        await navigator.clipboard.writeText(text)
        this.$swal({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `${label} copiado`,
          showConfirmButton: false,
          timer: 1600,
        })
      } catch (e) {
        // Sin permiso para copiar: el dato sigue visible
      }
    },
    onPick(event) {
      const file = event.target.files && event.target.files[0]
      if (file) this.readFile(file)
    },
    onDrop(event) {
      this.dragOver = false
      const file = event.dataTransfer.files && event.dataTransfer.files[0]
      if (file) this.readFile(file)
    },
    readFile(file) {
      if (!file.type.startsWith('image/')) {
        this.$swal({ icon: 'warning', title: 'Elige una imagen', text: 'El comprobante debe ser una foto o captura (JPG o PNG).', confirmButtonColor: '#2b4ba3' })
        return
      }
      if (file.size > MAX_BYTES) {
        this.$swal({ icon: 'warning', title: 'La imagen es muy pesada', text: 'El máximo es 8 MB.', confirmButtonColor: '#2b4ba3' })
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        this.imageData = e.target.result
        this.preview = e.target.result
        this.fileName = file.name
      }
      reader.readAsDataURL(file)
    },
    clearFile() {
      this.imageData = null
      this.preview = null
      this.fileName = ''
      if (this.$refs.file) this.$refs.file.value = ''
    },
    cancelReplace() {
      this.clearFile()
      this.replacing = false
    },
    async upload() {
      if (!this.imageData || this.uploading) return
      this.uploading = true
      try {
        const result = await this.$cloudinary.upload(this.imageData, {
          folder: 'Order',
          uploadPreset: 'megashop_unsigned',
        })
        const photo = result && result.secure_url
        if (!photo) throw new Error('upload')
        await this.$axios.$put(`/order/update/${this.order._id}`, { photo })
        this.order = { ...this.order, paymentType: { ...this.payment, photo } }
        this.clearFile()
        this.replacing = false
        this.$swal({
          icon: 'success',
          title: '¡Comprobante enviado!',
          text: 'Revisaremos tu pago y actualizaremos el estado del pedido.',
          confirmButtonColor: '#2b4ba3',
        })
        if (this.isPayment) this.$router.push(this.detailPath)
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No pudimos subir el comprobante',
          text: 'Revisa tu conexión e inténtalo de nuevo.',
          confirmButtonColor: '#2b4ba3',
        })
      } finally {
        this.uploading = false
      }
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

$c-review: #e08a00;
$c-pending: #2b6fd6;
$c-paid: #15925f;
$c-canceled: #6b7490;
$c-rejected: #c62828;

.cod-crumbs {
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
.cod-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.cod-back {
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
.cod-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
.cod-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.cod-title {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.1;
  word-break: break-all;
}
.cod-sub {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.9rem;
  .v-icon {
    color: inherit;
  }
}
.cod-sep {
  margin: 0 4px;
}
.cod-head__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.cod-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
}
.cod-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
}
@each $name, $color in (review: $c-review, pending: $c-pending, paid: $c-paid, canceled: $c-canceled, rejected: $c-rejected) {
  .cod-state.is-#{$name},
  .cod-closed.is-#{$name} {
    color: $color;
    background: rgba($color, 0.1);
  }
}
.cod-closed {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 16px;
  font-size: 0.9rem;
  font-weight: 600;
  .v-icon {
    color: inherit;
  }
  a {
    color: inherit;
  }
}

/* Tarjetas */
.cod-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 20px 22px 14px;
  margin-bottom: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.cod-card--focus {
  border-color: #c9d6fb;
  box-shadow: 0 0 0 4px rgba(79, 124, 255, 0.08), 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.cod-card__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.02rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
}
.cod-empty {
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

/* Progreso */
.cod-progress {
  padding: 18px 22px;
  ol {
    list-style: none;
    padding: 0 !important;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  li {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    color: $muted;
    div {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    b {
      font-size: 0.9rem;
    }
    small {
      font-size: 0.78rem;
    }
    &.is-done,
    &.is-current {
      b {
        color: $ink;
      }
    }
  }
}
.cod-progress__dot {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.78rem;
  font-weight: 800;
  background: #fff;
  border: 1.5px solid #d8dde9;
  .is-done & {
    background: $c-paid;
    border-color: $c-paid;
  }
  .is-current:not(.is-done) & {
    color: $primary;
    border-color: $primary;
    box-shadow: 0 0 0 4px rgba(43, 75, 163, 0.12);
  }
}

/* Pago */
.cod-note {
  color: #3f4763;
  font-size: 0.92rem;
  line-height: 1.55;
  b {
    color: $primary;
  }
}
.cod-bank {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 20px;
  padding: 16px 18px;
  margin-bottom: 16px;
  border-radius: 16px;
  background: #f6f8fe;
  border: 1px solid #dbe3fb;
  dt {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $muted;
  }
  dd {
    margin: 2px 0 0;
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    color: $ink;
    word-break: break-word;
  }
}
.cod-copy {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid #dbe3fb;
  &:hover {
    background: #e4eafb;
  }
}
.cod-receipt {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  margin-bottom: 8px;
}
.cod-receipt__img {
  display: block;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  background: #f7f8fc;
  border: 1px solid $line;
  cursor: zoom-in;
}
.cod-receipt__info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  small {
    color: $muted;
  }
}
.cod-receipt__ok {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  color: $ink;
}
.cod-receipt__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.cod-upload {
  margin-bottom: 8px;
}
.cod-drop {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 26px 18px;
  border: 2px dashed #c9d2e8;
  border-radius: 18px;
  background: #fafbfe;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;
  b {
    color: $ink;
    font-size: 0.92rem;
  }
  small {
    color: $muted;
  }
  &:hover,
  &.is-over {
    border-color: $accent;
    background: #f3f6fe;
  }
  &.has-file {
    border-style: solid;
    border-color: #c9d6fb;
  }
}
.cod-drop__input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}
.cod-drop__icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #eef2fd;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cod-drop__preview {
  max-width: 100%;
  max-height: 220px;
  border-radius: 12px;
  object-fit: contain;
}
.cod-drop__name {
  font-size: 0.8rem;
  color: $muted;
  word-break: break-all;
}
.cod-upload__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
}
.cod-cta {
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.9) !important;
}

/* Productos */
.cod-products {
  list-style: none;
  padding: 0 !important;
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid $line;
  }
  b {
    color: $ink;
    white-space: nowrap;
  }
}
.cod-products__qty {
  flex: none;
  min-width: 38px;
  padding: 4px 8px;
  border-radius: 10px;
  background: #eef2fd;
  color: $primary;
  font-weight: 800;
  font-size: 0.85rem;
  text-align: center;
}
.cod-products__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  a {
    color: $ink;
    font-weight: 600;
    text-decoration: none;
    &:hover {
      color: $primary;
      text-decoration: underline;
    }
  }
  small {
    color: $muted;
  }
}
.cod-totals {
  margin-top: 10px;
  > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 5px 0;
    font-size: 0.92rem;
    color: #3f4763;
  }
}
.cod-totals__grand {
  margin-top: 6px;
  padding-top: 12px !important;
  border-top: 1px dashed #d8dde9;
  font-weight: 800;
  color: $ink !important;
  span:last-child {
    font-size: 1.6rem;
    letter-spacing: -0.02em;
    color: $primary;
  }
}

/* Entrega y datos */
.cod-ship {
  display: flex;
  flex-direction: column;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 14px;
  background: #f6f8fe;
  border: 1px solid #dbe3fb;
  b {
    color: $ink;
    font-size: 0.9rem;
  }
  small {
    color: $muted;
  }
}
.cod-list {
  display: grid;
  gap: 12px;
  margin-bottom: 10px;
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
    word-break: break-word;
  }
}
.cod-help {
  font-size: 0.82rem;
  color: $muted;
  text-align: center;
  a {
    color: $primary;
    font-weight: 600;
  }
}

/* Diálogo */
.cod-dialog {
  border-radius: 20px !important;
  overflow: hidden;
}
.cod-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px 10px 18px;
  border-bottom: 1px solid $line;
  color: $ink;
}

/* Completar compra (detalle) */
.cod-pay {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 4px 0 10px;
}
.cod-pay__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1 1 220px;
  span {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: $muted;
  }
  b {
    font-size: 1.7rem;
    font-weight: 800;
    color: $ink;
    line-height: 1.2;
  }
  small {
    color: $muted;
    margin-top: 2px;
  }
}
.cod-products__name {
  color: $ink;
  font-weight: 600;
}

@media (max-width: 700px) {
  .cod-pay .v-btn {
    width: 100%;
  }
  .cod-card {
    padding: 16px 14px 10px;
  }
  .cod-progress ol {
    grid-template-columns: 1fr;
  }
  .cod-bank,
  .cod-receipt {
    grid-template-columns: 1fr;
  }
}
</style>
