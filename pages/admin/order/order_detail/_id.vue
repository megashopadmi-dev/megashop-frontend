<template>
  <div class="od">
    <v-container class="pt-4 pb-12">
      <!-- Migas -->
      <nav class="od-crumbs">
        <button type="button" class="od-back" aria-label="Volver a pedidos" @click="toList">
          <v-icon small>mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/admin/order">Pedidos</NuxtLink>
        <v-icon x-small>mdi-chevron-right</v-icon>
        <span class="od-crumbs__current">{{ order._id ? order.idOrder : 'Detalle' }}</span>
      </nav>

      <!-- No encontrada -->
      <div v-if="!order._id" class="od-card od-empty">
        <v-icon size="44" color="primary">mdi-receipt-text-remove-outline</v-icon>
        <h2>No encontramos este pedido</h2>
        <p>Puede que se haya eliminado o que el enlace no sea correcto.</p>
        <v-btn rounded depressed color="primary" class="text-none font-weight-bold" @click="toList">
          Volver a pedidos
        </v-btn>
      </div>

      <template v-else>
        <!-- Encabezado -->
        <header class="od-head">
          <div>
            <span class="od-eyebrow">Pedido</span>
            <h1 class="od-title">{{ order.idOrder }}</h1>
            <p class="od-sub">
              <v-icon x-small>mdi-calendar-outline</v-icon>
              {{ formatDate(order.date) }}
              <span class="od-sep">·</span>
              {{ itemsCount }} {{ itemsCount === 1 ? 'artículo' : 'artículos' }}
              <span class="od-sep">·</span>
              {{ order.observation }}
            </p>
          </div>

          <div class="od-head__state">
            <span class="od-state" :class="`is-${order.state}`">
              <span class="od-dot" />{{ stateText(order.state) }}
              <v-icon v-if="isFinal" x-small>mdi-lock-outline</v-icon>
            </span>
            <v-menu v-if="!isFinal" offset-y left>
              <template #activator="{ on, attrs }">
                <v-btn
                  rounded
                  depressed
                  color="primary"
                  class="text-none font-weight-bold"
                  :loading="saving"
                  v-bind="attrs"
                  v-on="on"
                >
                  Cambiar estado
                  <v-icon right small>mdi-chevron-down</v-icon>
                </v-btn>
              </template>
              <v-list dense>
                <v-subheader>Marcar como</v-subheader>
                <v-list-item
                  v-for="s in stateOptions"
                  :key="s.value"
                  :disabled="s.value === order.state"
                  @click="changeState(s.value)"
                >
                  <v-list-item-icon class="mr-2">
                    <span class="od-dot od-dot--lg" :class="`is-${s.value}`" />
                  </v-list-item-icon>
                  <v-list-item-title>{{ s.text }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </header>

        <!-- Aviso según estado -->
        <div v-if="hint" class="od-hint" :class="`is-${order.state}`">
          <v-icon small>{{ hint.icon }}</v-icon>
          <span>{{ hint.text }}</span>
        </div>

        <v-row>
          <v-col cols="12" md="8">
            <!-- Productos -->
            <section class="od-card">
              <h2 class="od-card__title">
                <v-icon small color="primary">mdi-package-variant-closed</v-icon>
                Productos
              </h2>
              <ul class="od-products">
                <li v-for="p in products" :key="p._id">
                  <span class="od-products__qty">{{ p.cant }}×</span>
                  <div class="od-products__info">
                    <a :href="`/product/${p.idProduct}`" target="_blank" rel="noopener">{{ p.name }}</a>
                    <small>{{ money(p.price) }} c/u</small>
                  </div>
                  <b>{{ money(p.total) }}</b>
                </li>
              </ul>

              <div class="od-totals">
                <div><span>Subtotal (sin IVA)</span><span>{{ money(order.subtotal) }}</span></div>
                <div><span>IVA ({{ ivaPercent }}%)</span><span>{{ money(order.iva) }}</span></div>
                <div><span>Total productos</span><span>{{ money(order.totalOrder) }}</span></div>
                <div>
                  <span>Envío · {{ shipping.label }}</span>
                  <span>{{ shippingCost ? money(shippingCost) : 'Gratis' }}</span>
                </div>
                <div class="od-totals__grand">
                  <span>Total a cobrar</span>
                  <span>{{ money(grandTotal) }}</span>
                </div>
              </div>
            </section>

            <!-- Pago -->
            <section class="od-card">
              <h2 class="od-card__title">
                <v-icon small color="primary">mdi-bank-transfer</v-icon>
                Pago
                <span class="od-chip">{{ paymentLabel }}</span>
              </h2>
              <dl class="od-grid">
                <div>
                  <dt>Cuenta que paga</dt>
                  <dd>{{ payment.titular || '—' }}</dd>
                </div>
                <div>
                  <dt>Monto registrado</dt>
                  <dd>{{ payment.monto != null ? money(payment.monto) : '—' }}</dd>
                </div>
              </dl>

              <div v-if="payment.photo" class="od-receipt">
                <button type="button" class="od-receipt__img" aria-label="Ver comprobante" @click="receiptDialog = true">
                  <v-img :src="optimizeImage(payment.photo, 600)" contain max-height="260" />
                </button>
                <div class="od-receipt__actions">
                  <v-btn small rounded outlined color="primary" class="text-none" @click="receiptDialog = true">
                    <v-icon left small>mdi-magnify-plus-outline</v-icon> Ampliar
                  </v-btn>
                  <v-btn small rounded text color="primary" class="text-none" :href="payment.photo" target="_blank" rel="noopener">
                    <v-icon left small>mdi-open-in-new</v-icon> Abrir original
                  </v-btn>
                </div>
              </div>
              <div v-else class="od-receipt od-receipt--empty">
                <v-icon color="#e08a00">mdi-file-clock-outline</v-icon>
                <div>
                  <b>Sin comprobante</b>
                  <small>El cliente todavía no ha subido el comprobante de pago.</small>
                </div>
              </div>
            </section>
          </v-col>

          <v-col cols="12" md="4">
            <!-- Cliente -->
            <section class="od-card">
              <h2 class="od-card__title">
                <v-icon small color="primary">mdi-account-outline</v-icon>
                Cliente
              </h2>
              <template v-if="user">
                <div class="od-client">
                  <v-avatar size="44" color="#eef2fd">
                    <img v-if="avatarUrl" :src="avatarUrl" alt="" @error="avatarFailed = true" />
                    <span v-else class="od-client__initials">{{ initials }}</span>
                  </v-avatar>
                  <div>
                    <b>{{ clientName }}</b>
                    <small>{{ roleText(user.role) }}</small>
                  </div>
                </div>
                <dl class="od-list">
                  <div>
                    <dt>Cédula / RUC</dt>
                    <dd>{{ user.cedula || '—' }}</dd>
                  </div>
                  <div>
                    <dt>Correo</dt>
                    <dd>
                      <a v-if="user.email" :href="`mailto:${user.email}`">{{ user.email }}</a>
                      <span v-else>—</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Teléfono</dt>
                    <dd>
                      <template v-if="user.phone">
                        <a :href="`tel:${user.phone}`">{{ user.phone }}</a>
                        <a
                          v-if="whatsapp"
                          :href="whatsapp"
                          target="_blank"
                          rel="noopener"
                          class="od-wa"
                          aria-label="Escribir por WhatsApp"
                        >
                          <v-icon x-small color="#16a34a">mdi-whatsapp</v-icon> WhatsApp
                        </a>
                      </template>
                      <span v-else>—</span>
                    </dd>
                  </div>
                </dl>
              </template>
              <p v-else class="od-muted">
                La cuenta del cliente ya no existe.
                <template v-if="payment.titular">Pagó con {{ payment.titular }}.</template>
              </p>
            </section>

            <!-- Entrega -->
            <section class="od-card">
              <h2 class="od-card__title">
                <v-icon small color="primary">{{ shipping.icon }}</v-icon>
                Entrega
              </h2>
              <div class="od-ship">
                <b>{{ shipping.label }}</b>
                <span>{{ shippingCost ? money(shippingCost) : 'Gratis' }}</span>
              </div>
              <dl class="od-list">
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
              <v-btn
                v-if="mapsUrl"
                small
                rounded
                outlined
                color="primary"
                class="text-none mt-1 mb-3"
                :href="mapsUrl"
                target="_blank"
                rel="noopener"
              >
                <v-icon left small>mdi-map-search-outline</v-icon> Ver en Google Maps
              </v-btn>
            </section>
          </v-col>
        </v-row>
      </template>
    </v-container>

    <!-- Comprobante ampliado -->
    <v-dialog v-model="receiptDialog" max-width="760">
      <v-card class="od-dialog">
        <div class="od-dialog__bar">
          <b>Comprobante de pago · {{ order.idOrder }}</b>
          <v-btn icon small aria-label="Cerrar" @click="receiptDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
        <v-img v-if="payment.photo" :src="payment.photo" contain max-height="80vh" />
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '../../../../utils/cloudinary'

const STATES = {
  review: { text: 'En revisión' },
  pending: { text: 'Pendiente' },
  paid: { text: 'Pagado' },
  canceled: { text: 'Cancelado' },
  rejected: { text: 'Rechazado' },
}
const FINAL_STATES = ['paid', 'canceled', 'rejected']

const SHIPPING = {
  physical: { label: 'Retiro en el local', icon: 'mdi-storefront-outline' },
  site: { label: 'Delivery en la ciudad de Loja', icon: 'mdi-moped-outline' },
  province: { label: 'Envío provincial y nacional', icon: 'mdi-truck-fast-outline' },
}

const ROLES = {
  admin: 'Administrador',
  administrador: 'Administrador',
  cliente: 'Cliente',
  networking: 'Networking',
  vip: 'VIP',
  distribuidor: 'Distribuidor',
  aliado: 'Aliado',
  movil: 'Móvil',
}

export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ params, $axios }) {
    try {
      const res = await $axios.$get(`/order/getOneAdmin/${params.id}`)
      return { order: (res && res.data) || {} }
    } catch (error) {
      return { order: {} }
    }
  },

  data: () => ({
    order: {},
    saving: false,
    receiptDialog: false,
    avatarFailed: false,
  }),
  head() {
    return { title: this.order.idOrder ? `Pedido ${this.order.idOrder}` : 'Pedido' }
  },
  computed: {
    // Cada pedido conserva el porcentaje con el que se creó
    ivaPercent() {
      const subtotal = Number(this.order && this.order.subtotal)
      const iva = Number(this.order && this.order.iva)
      return subtotal > 0 && iva >= 0 ? Math.round((iva / subtotal) * 100) : 15
    },
    user() {
      return this.order.user || null
    },
    products() {
      return this.order.products || []
    },
    payment() {
      return this.order.paymentType || {}
    },
    direction() {
      return this.order.direction || {}
    },
    itemsCount() {
      return this.products.reduce((t, p) => t + (Number(p.cant) || 0), 0)
    },
    shipping() {
      const type = this.order.shipment && this.order.shipment.type
      return SHIPPING[type] || { label: 'Sin especificar', icon: 'mdi-truck-outline' }
    },
    shippingCost() {
      return Number(this.order.shipment && this.order.shipment.amount) || 0
    },
    grandTotal() {
      return Math.round(((Number(this.order.totalOrder) || 0) + this.shippingCost) * 100) / 100
    },
    isFinal() {
      return FINAL_STATES.includes(this.order.state)
    },
    stateOptions() {
      return Object.keys(STATES).map((value) => ({ value, text: STATES[value].text }))
    },
    paymentLabel() {
      if (this.payment.type === 'transfer') return 'Transferencia'
      if (this.payment.type === 'payphone') return 'Payphone'
      return this.payment.type || '—'
    },
    hint() {
      const s = this.order.state
      if (s === 'review' && !this.payment.photo)
        return { icon: 'mdi-timer-sand', text: 'Esperando que el cliente suba el comprobante de pago.' }
      if (s === 'review')
        return { icon: 'mdi-file-search-outline', text: `Verifica que el comprobante corresponda a ${this.money(this.grandTotal)} antes de marcar el pedido como pagado.` }
      if (s === 'pending')
        return { icon: 'mdi-clock-outline', text: 'Pedido pendiente de confirmación.' }
      return null
    },
    // La foto por defecto (pixabay) no aporta: mostramos iniciales
    avatarUrl() {
      const url = this.user && this.user.imageProfile
      if (!url || this.avatarFailed || url.includes("pixabay.com")) return null
      return optimizeImage(url, 96)
    },
    clientName() {
      const u = this.user
      return u ? `${u.name || ''} ${u.lastName || ''}`.trim() || u.email : ''
    },
    initials() {
      return this.clientName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('')
    },
    // Teléfonos de Ecuador: 09XXXXXXXX → 5939XXXXXXXX
    whatsapp() {
      let digits = String((this.user && this.user.phone) || '').replace(/\D/g, '')
      if (!digits) return null
      if (digits.startsWith('0')) digits = `593${digits.slice(1)}`
      if (digits.length < 11) return null
      return `https://wa.me/${digits}`
    },
    mapsUrl() {
      const d = this.direction
      const parts = [d.main_street, d.secondary_street, d.sector_or_barrio, d.city, d.provincie, 'Ecuador']
        .filter(Boolean)
      if (parts.length < 3) return null
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(', '))}`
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
    stateText(state) {
      return (STATES[state] && STATES[state].text) || state
    },
    roleText(role) {
      return ROLES[role] || role || ''
    },
    toList() {
      this.$router.push('/admin/order')
    },
    async changeState(state) {
      if (this.isFinal || state === this.order.state) return
      const final = FINAL_STATES.includes(state)
      const result = await this.$swal({
        icon: final ? 'warning' : 'question',
        title: `¿Marcar ${this.order.idOrder} como "${this.stateText(state)}"?`,
        text: final
          ? `Es un estado final: después ya no podrá cambiarse. Total a cobrar: ${this.money(this.grandTotal)}.`
          : `Total a cobrar: ${this.money(this.grandTotal)}.`,
        showCancelButton: true,
        confirmButtonText: 'Sí, cambiar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#2b4ba3',
        cancelButtonColor: '#6b7490',
      })
      if (!result.isConfirmed) return
      this.saving = true
      try {
        await this.$axios.$put(`/order/updateState/${this.order._id}`, { state })
        await this.reload()
        this.$swal({ icon: 'success', title: 'Estado actualizado', timer: 1400, showConfirmButton: false })
      } catch (error) {
        this.$swal({ icon: 'error', title: 'No se pudo cambiar el estado', text: 'Inténtelo de nuevo.' })
      } finally {
        this.saving = false
      }
    },
    async reload() {
      const res = await this.$axios.$get(`/order/getOneAdmin/${this.$route.params.id}`)
      if (res && res.data) this.order = res.data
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

/* Migas */
.od-crumbs {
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
.od-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.od-back {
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
.od-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 16px;
}
.od-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.od-title {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.1;
  word-break: break-all;
}
.od-sub {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.9rem;
  .v-icon {
    color: inherit;
  }
}
.od-sep {
  margin: 0 4px;
}
.od-head__state {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* Estados */
.od-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
  flex: none;
}
.od-dot--lg {
  width: 10px;
  height: 10px;
  margin-top: 7px;
}
.od-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  .v-icon {
    color: inherit;
  }
}
@each $name, $color in (review: $c-review, pending: $c-pending, paid: $c-paid, canceled: $c-canceled, rejected: $c-rejected) {
  .od-dot.is-#{$name} {
    background: $color;
  }
  .od-state.is-#{$name},
  .od-hint.is-#{$name} {
    color: $color;
    background: rgba($color, 0.1);
  }
}
.od-hint {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  margin-bottom: 14px;
  border-radius: 16px;
  font-size: 0.9rem;
  font-weight: 600;
  .v-icon {
    color: inherit;
  }
}

/* Tarjetas */
.od-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 20px 22px 14px;
  margin-bottom: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.od-card__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.02rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
}
.od-chip {
  margin-left: auto;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.75rem;
  font-weight: 700;
}
.od-empty {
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
.od-muted {
  color: $muted;
  font-size: 0.9rem;
}

/* Productos */
.od-products {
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
.od-products__qty {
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
.od-products__info {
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
.od-totals {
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
.od-totals__grand {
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

/* Datos */
.od-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 20px;
  margin-bottom: 14px;
}
.od-grid,
.od-list {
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
  a {
    color: $primary;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
}
.od-list {
  display: grid;
  gap: 12px;
  margin-bottom: 10px;
}
.od-wa {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 999px;
  background: #e8f7ee;
  color: #15803d !important;
  font-size: 0.75rem;
  font-weight: 700;
}

/* Comprobante */
.od-receipt {
  border-radius: 16px;
  border: 1px solid $line;
  background: #f7f8fc;
  padding: 12px;
  margin-bottom: 8px;
}
.od-receipt__img {
  display: block;
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  cursor: zoom-in;
}
.od-receipt__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.od-receipt--empty {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba($c-review, 0.07);
  border-color: rgba($c-review, 0.25);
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

/* Cliente y entrega */
.od-client {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  div {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  b {
    color: $ink;
  }
  small {
    color: $muted;
  }
}
.od-client__initials {
  color: $primary;
  font-weight: 800;
}
.od-ship {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 14px;
  background: #f6f8fe;
  border: 1px solid #dbe3fb;
  b {
    color: $ink;
    font-size: 0.9rem;
  }
  span {
    color: $primary;
    font-weight: 800;
  }
}

/* Diálogo */
.od-dialog {
  border-radius: 20px !important;
  overflow: hidden;
}
.od-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px 10px 18px;
  border-bottom: 1px solid $line;
  color: $ink;
}

@media (max-width: 600px) {
  .od-card {
    padding: 16px 14px 10px;
  }
  .od-grid {
    grid-template-columns: 1fr;
  }
}
</style>
