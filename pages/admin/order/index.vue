<template>
  <div class="ord">
    <v-container class="pt-4 pb-12">
      <!-- Encabezado -->
      <div class="ord-top">
        <div>
          <span class="ord-eyebrow">Ventas</span>
          <h1 class="ord-title">Pedidos</h1>
          <p class="ord-sub">
            Revisa los pagos, cambia el estado y entra al detalle de cada
            pedido.
          </p>
        </div>
        <div v-show="tab === 'orders'" class="ord-top__actions">
          <v-btn
            rounded
            outlined
            color="primary"
            class="text-none font-weight-bold"
            :disabled="!filtered.length"
            @click="exportCsv"
          >
            <v-icon left small>mdi-download-outline</v-icon>
            Exportar CSV
          </v-btn>
          <v-btn
            rounded
            depressed
            color="primary"
            class="text-none font-weight-bold"
            :loading="loading"
            @click="refresh"
          >
            <v-icon left small>mdi-refresh</v-icon>
            Actualizar
          </v-btn>
        </div>
      </div>

      <!-- Pestañas: pedidos y solicitudes de Burned -->
      <div class="ord-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="String(tab === 'orders')"
          class="ord-tab"
          :class="{ 'is-active': tab === 'orders' }"
          @click="setTab('orders')"
        >
          <v-icon small>mdi-receipt-text-outline</v-icon>
          Pedidos
          <span class="ord-tab__count">{{ orders.length }}</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="String(tab === 'burned')"
          class="ord-tab"
          :class="{ 'is-active': tab === 'burned' }"
          @click="setTab('burned')"
        >
          <v-icon small>mdi-recycle</v-icon>
          Solicitudes Burned
          <span v-if="burnedPending" class="ord-tab__count is-alert">{{ burnedPending }}</span>
        </button>
      </div>

      <!-- Solicitudes de usuarios para vender seminuevos en Burned -->
      <section v-show="tab === 'burned'" class="ord-burned">
        <p class="ord-sub mb-4">
          Productos y vehículos que los usuarios quieren vender. Revisa la factura o los documentos de
          propiedad y aprueba para publicarlos en Burned.
        </p>
        <admin-burned-requests @pending="burnedPending = $event" />
      </section>

      <div v-show="tab === 'orders'">
      <!-- Indicadores -->
      <v-row class="ord-kpis" dense>
        <v-col v-for="k in kpis" :key="k.label" cols="6" md="3">
          <div class="ord-kpi" :class="`ord-kpi--${k.tone}`">
            <span class="ord-kpi__icon">
              <v-icon small>{{ k.icon }}</v-icon>
            </span>
            <div>
              <small>{{ k.label }}</small>
              <strong>{{ k.value }}</strong>
              <span v-if="k.hint" class="ord-kpi__hint">{{ k.hint }}</span>
            </div>
          </div>
        </v-col>
      </v-row>

      <!-- Filtros -->
      <section class="ord-panel">
        <div class="ord-filters">
          <label class="ord-search">
            <v-icon color="#6b7490">mdi-magnify</v-icon>
            <input
              v-model.trim="search"
              type="search"
              placeholder="Buscar por Nº de pedido, cliente, correo o producto"
              aria-label="Buscar pedidos"
            />
            <button
              v-if="search"
              aria-label="Limpiar búsqueda"
              class="ord-search__clear"
              @click="search = ''"
            >
              <v-icon small color="#6b7490">mdi-close</v-icon>
            </button>
          </label>
          <v-select
            v-model="payment"
            :items="paymentOptions"
            item-text="text"
            item-value="value"
            prepend-inner-icon="mdi-credit-card-outline"
            class="ord-select"
            hide-details
            dense
            solo
            flat
            rounded
          />
          <v-select
            v-model="sort"
            :items="sortOptions"
            item-text="text"
            item-value="value"
            prepend-inner-icon="mdi-sort"
            class="ord-select"
            hide-details
            dense
            solo
            flat
            rounded
          />
        </div>

        <div class="ord-tabs" role="tablist">
          <button
            v-for="t in tabs"
            :key="t.value"
            role="tab"
            class="ord-tab"
            :class="[
              { 'is-active': stateFilter === t.value },
              t.value !== 'all' ? `ord-tab--${t.value}` : '',
            ]"
            :aria-selected="stateFilter === t.value"
            @click="stateFilter = t.value"
          >
            <span v-if="t.value !== 'all'" class="ord-dot" />
            {{ t.text }}
            <span class="ord-tab__count">{{ t.count }}</span>
          </button>
        </div>

        <!-- Tabla -->
        <v-data-table
          :headers="headers"
          :items="filtered"
          :items-per-page="10"
          :footer-props="{
            'items-per-page-options': [10, 25, 50, -1],
            'items-per-page-text': 'Pedidos por página',
            'items-per-page-all-text': 'Todos',
          }"
          :mobile-breakpoint="0"
          item-key="_id"
          class="ord-table"
          :class="{ 'is-mobile': $vuetify.breakpoint.xs }"
          :hide-default-header="$vuetify.breakpoint.xs"
          no-data-text="Aún no hay pedidos"
          no-results-text="No hay pedidos con esos filtros"
          disable-sort
          @click:row="detail"
        >
          <!-- Vista móvil: una tarjeta por pedido -->
          <template v-if="$vuetify.breakpoint.xs" #item="{ item }">
            <tr class="ord-mrow" @click="detail(item)">
              <td>
                <div class="ord-mcard">
                  <div class="ord-mcard__top">
                    <strong>{{ item.idOrder }}</strong>
                    <span class="ord-state" :class="`is-${item.state}`">
                      <span class="ord-dot" />{{ stateText(item.state) }}
                    </span>
                  </div>
                  <div class="ord-mcard__mid">
                    <span>{{ clientName(item) }}</span>
                    <strong>{{ money(item.totalOrder) }}</strong>
                  </div>
                  <div class="ord-mcard__bottom">
                    <span>{{ formatDate(item.date) }}</span>
                    <span>{{ itemsCount(item) }} {{ itemsCount(item) === 1 ? 'artículo' : 'artículos' }}</span>
                    <span>{{ paymentText(item) }}</span>
                    <v-btn
                      icon
                      small
                      :loading="deletingId === item._id"
                      :aria-label="`Eliminar pedido ${item.idOrder}`"
                      @click.stop="deleteOrder(item)"
                    >
                      <v-icon small color="#c62828">mdi-delete-outline</v-icon>
                    </v-btn>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <template #[`item.idOrder`]="{ item }">
            <div class="ord-id">
              <strong>{{ item.idOrder }}</strong>
              <small>{{ formatDate(item.date) }}</small>
            </div>
          </template>

          <template #[`item.client`]="{ item }">
            <div class="ord-client">
              <span class="ord-avatar">{{ initials(clientName(item)) }}</span>
              <div>
                <strong>{{ clientName(item) }}</strong>
                <small v-if="item.user && item.user.email">{{
                  item.user.email
                }}</small>
              </div>
            </div>
          </template>

          <template #[`item.products`]="{ item }">
            <div class="ord-products">
              <span class="ord-products__name">{{
                (item.products && item.products[0] && item.products[0].name) ||
                '—'
              }}</span>
              <small v-if="item.products && item.products.length > 1">
                +{{ item.products.length - 1 }} más ·
                {{ itemsCount(item) }} artículos
              </small>
              <small v-else>{{ itemsCount(item) }} {{ itemsCount(item) === 1 ? 'artículo' : 'artículos' }}</small>
            </div>
          </template>

          <template #[`item.payment`]="{ item }">
            <div class="ord-pay">
              <v-icon small color="#6b7490">{{ paymentIcon(item) }}</v-icon>
              <span>{{ paymentText(item) }}</span>
              <v-tooltip
                v-if="item.paymentType && item.paymentType.photo"
                bottom
              >
                <template #activator="{ on, attrs }">
                  <v-icon
                    small
                    color="#15925f"
                    v-bind="attrs"
                    v-on="on"
                    >mdi-paperclip</v-icon
                  >
                </template>
                Comprobante adjunto
              </v-tooltip>
            </div>
          </template>

          <template #[`item.totalOrder`]="{ item }">
            <strong class="ord-total">{{ money(item.totalOrder) }}</strong>
          </template>

          <template #[`item.state`]="{ item }">
            <v-menu
              offset-y
              left
              :disabled="isFinal(item.state)"
              :close-on-content-click="true"
            >
              <template #activator="{ on, attrs }">
                <button
                  class="ord-state"
                  :class="[`is-${item.state}`, { 'is-locked': isFinal(item.state) }]"
                  :title="
                    isFinal(item.state)
                      ? 'Estado final: no se puede cambiar'
                      : 'Cambiar estado'
                  "
                  v-bind="attrs"
                  @click.stop
                  v-on="on"
                >
                  <span class="ord-dot" />
                  {{ stateText(item.state) }}
                  <v-icon v-if="!isFinal(item.state)" x-small>mdi-chevron-down</v-icon>
                  <v-icon v-else x-small>mdi-lock-outline</v-icon>
                </button>
              </template>
              <v-list dense class="ord-menu">
                <v-subheader>Cambiar estado</v-subheader>
                <v-list-item
                  v-for="s in stateOptions"
                  :key="s.value"
                  :disabled="s.value === item.state"
                  @click="changeState(item, s.value)"
                >
                  <v-list-item-icon class="mr-2">
                    <span class="ord-dot ord-dot--lg" :class="`is-${s.value}`" />
                  </v-list-item-icon>
                  <v-list-item-title>{{ s.text }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </template>

          <template #[`item.actions`]="{ item }">
            <div class="ord-actions">
              <v-btn
                icon
                small
                title="Eliminar pedido"
                :loading="deletingId === item._id"
                :aria-label="`Eliminar pedido ${item.idOrder}`"
                @click.stop="deleteOrder(item)"
              >
                <v-icon small color="#c62828">mdi-delete-outline</v-icon>
              </v-btn>
              <v-btn
                icon
                small
                title="Ver pedido"
                :aria-label="`Ver pedido ${item.idOrder}`"
                @click.stop="detail(item)"
              >
                <v-icon small color="#2b4ba3">mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </template>
        </v-data-table>
      </section>
      </div>
    </v-container>
  </div>
</template>

<script>
import AdminBurnedRequests from '~/components/AdminBurnedRequests.vue'

const STATES = {
  review: { text: 'En revisión', order: 1 },
  pending: { text: 'Pendiente', order: 2 },
  paid: { text: 'Pagado', order: 3 },
  canceled: { text: 'Cancelado', order: 4 },
  rejected: { text: 'Rechazado', order: 5 },
}
const FINAL_STATES = ['paid', 'canceled', 'rejected']

export default {
  components: { AdminBurnedRequests },
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ $axios }) {
    try {
      const res = await $axios.$get('/order/getAllAdmin')
      return { orders: (res && res.data) || [] }
    } catch (error) {
      return { orders: [] }
    }
  },

  data() {
    return {
      tab: this.$route.query.tab === 'burned' ? 'burned' : 'orders',
      burnedPending: 0,
      orders: [],
      loading: false,
      deletingId: null,
      search: '',
      stateFilter: 'all',
      payment: 'all',
      sort: 'recent',
      paymentOptions: [
        { text: 'Todos los pagos', value: 'all' },
        { text: 'Transferencia', value: 'transfer' },
        { text: 'PayPhone', value: 'payphone' },
      ],
      sortOptions: [
        { text: 'Más recientes', value: 'recent' },
        { text: 'Más antiguos', value: 'oldest' },
        { text: 'Mayor total', value: 'total-desc' },
        { text: 'Menor total', value: 'total-asc' },
      ],
      headers: [
        { text: 'Pedido', value: 'idOrder' },
        { text: 'Cliente', value: 'client' },
        { text: 'Productos', value: 'products' },
        { text: 'Pago', value: 'payment' },
        { text: 'Total', value: 'totalOrder', align: 'end' },
        { text: 'Estado', value: 'state' },
        { text: '', value: 'actions', align: 'end', width: 88, class: 'ord-sticky', cellClass: 'ord-sticky' },
      ],
    }
  },

  head() {
    return { title: 'Pedidos | Admin Megashop' }
  },

  computed: {
    stateOptions() {
      return Object.keys(STATES).map((value) => ({
        value,
        text: STATES[value].text,
      }))
    },
    counts() {
      return this.orders.reduce((acc, o) => {
        acc[o.state] = (acc[o.state] || 0) + 1
        return acc
      }, {})
    },
    tabs() {
      return [
        { value: 'all', text: 'Todos', count: this.orders.length },
        ...this.stateOptions.map((s) => ({
          ...s,
          count: this.counts[s.value] || 0,
        })),
      ]
    },
    kpis() {
      const paid = this.orders.filter((o) => o.state === 'paid')
      const income = paid.reduce((t, o) => t + (Number(o.totalOrder) || 0), 0)
      const toReview =
        (this.counts.review || 0) + (this.counts.pending || 0)
      const closed = (this.counts.canceled || 0) + (this.counts.rejected || 0)
      return [
        {
          label: 'Pedidos',
          value: this.orders.length,
          icon: 'mdi-receipt-text-outline',
          tone: 'blue',
        },
        {
          label: 'Ingresos pagados',
          value: this.money(income),
          hint: `${paid.length} ${paid.length === 1 ? 'pedido' : 'pedidos'}`,
          icon: 'mdi-cash-check',
          tone: 'green',
        },
        {
          label: 'Por atender',
          value: toReview,
          hint: 'En revisión y pendientes',
          icon: 'mdi-timer-sand',
          tone: 'orange',
        },
        {
          label: 'Cancelados / rechazados',
          value: closed,
          icon: 'mdi-close-circle-outline',
          tone: 'red',
        },
      ]
    },
    filtered() {
      const q = this.normalize(this.search)
      const list = this.orders.filter((o) => {
        if (this.stateFilter !== 'all' && o.state !== this.stateFilter)
          return false
        if (
          this.payment !== 'all' &&
          !(o.paymentType && o.paymentType.type === this.payment)
        )
          return false
        if (!q) return true
        const haystack = [
          o.idOrder,
          this.clientName(o),
          o.user && o.user.email,
          o.paymentType && o.paymentType.titular,
          ...(o.products || []).map((p) => p.name),
        ].join(' ')
        return this.normalize(haystack).includes(q)
      })
      const time = (o) => {
        const t = new Date(o.date).getTime()
        if (!isNaN(t)) return t
        const fromId = Number(String(o.idOrder || '').replace(/\D/g, ''))
        return isNaN(fromId) ? 0 : fromId
      }
      const sorters = {
        recent: (a, b) => time(b) - time(a),
        oldest: (a, b) => time(a) - time(b),
        'total-desc': (a, b) => Number(b.totalOrder) - Number(a.totalOrder),
        'total-asc': (a, b) => Number(a.totalOrder) - Number(b.totalOrder),
      }
      return list.slice().sort(sorters[this.sort] || sorters.recent)
    },
  },

  methods: {
    setTab(tab) {
      this.tab = tab
      this.$router.replace({ query: { ...this.$route.query, tab: tab === 'orders' ? undefined : tab } })
    },
    normalize(text) {
      return String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
    },
    money(value) {
      const n = Number(value) || 0
      return `$${n.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    },
    formatDate(value) {
      if (!value) return '—'
      const d = this.$dayjs(value)
      return d.isValid() ? d.format('DD/MM/YYYY') : String(value)
    },
    clientName(order) {
      const u = order.user
      if (u && (u.name || u.lastName))
        return `${u.name || ''} ${u.lastName || ''}`.trim()
      if (order.paymentType && order.paymentType.titular)
        return order.paymentType.titular
      return 'Cliente eliminado'
    },
    initials(name) {
      return String(name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('')
    },
    itemsCount(order) {
      return (order.products || []).reduce(
        (t, p) => t + (Number(p.cant) || 0),
        0
      )
    },
    paymentText(order) {
      const type = order.paymentType && order.paymentType.type
      if (type === 'transfer') return 'Transferencia'
      if (type === 'payphone') return 'PayPhone'
      return '—'
    },
    paymentIcon(order) {
      const type = order.paymentType && order.paymentType.type
      return type === 'payphone' ? 'mdi-credit-card-outline' : 'mdi-bank-transfer'
    },
    stateText(state) {
      return (STATES[state] && STATES[state].text) || state
    },
    isFinal(state) {
      return FINAL_STATES.includes(state)
    },
    detail(item) {
      this.$router.push(`/admin/order/order_detail/${item._id}`)
    },
    async refresh() {
      this.loading = true
      try {
        const res = await this.$axios.$get('/order/getAllAdmin')
        this.orders = (res && res.data) || []
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudieron cargar los pedidos',
          text: 'Inténtelo de nuevo.',
        })
      } finally {
        this.loading = false
      }
    },
    async changeState(order, state) {
      if (order.state === state || this.isFinal(order.state)) return
      const final = this.isFinal(state)
      const result = await this.$swal({
        icon: final ? 'warning' : 'question',
        title: `¿Marcar ${order.idOrder} como "${this.stateText(state)}"?`,
        text: final
          ? 'Es un estado final: después ya no podrá cambiarse.'
          : `Total del pedido: ${this.money(order.totalOrder)}`,
        showCancelButton: true,
        confirmButtonText: 'Sí, cambiar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#2b4ba3',
        cancelButtonColor: '#6b7490',
      })
      if (!result.isConfirmed) return
      try {
        await this.$axios.$put(`/order/updateState/${order._id}`, { state })
        order.state = state
        this.$swal({
          icon: 'success',
          title: 'Estado actualizado',
          timer: 1400,
          showConfirmButton: false,
        })
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo cambiar el estado',
          text: 'Inténtelo de nuevo.',
        })
      }
    },
    async deleteOrder(order) {
      if (this.deletingId) return
      const result = await this.$swal({
        icon: 'warning',
        title: `¿Eliminar el pedido ${order.idOrder}?`,
        text: `${this.clientName(order)} · ${this.money(order.totalOrder)} · ${this.stateText(order.state)}. Se eliminará definitivamente y no se podrá recuperar.`,
        showCancelButton: true,
        focusCancel: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#c62828',
        cancelButtonColor: '#6b7490',
      })
      if (!result.isConfirmed) return
      this.deletingId = order._id
      try {
        await this.$axios.$delete(`/order/deleteAdmin/${order._id}`)
        this.orders = this.orders.filter((o) => o._id !== order._id)
        this.$swal({
          icon: 'success',
          title: 'Pedido eliminado',
          timer: 1400,
          showConfirmButton: false,
        })
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo eliminar el pedido',
          text: 'Inténtelo de nuevo.',
          confirmButtonColor: '#2b4ba3',
        })
      } finally {
        this.deletingId = null
      }
    },
    exportCsv() {
      const rows = [
        [
          'Pedido',
          'Fecha',
          'Cliente',
          'Correo',
          'Productos',
          'Artículos',
          'Pago',
          'Subtotal',
          'IVA',
          'Envío',
          'Total',
          'Estado',
        ],
        ...this.filtered.map((o) => [
          o.idOrder,
          this.formatDate(o.date),
          this.clientName(o),
          (o.user && o.user.email) || '',
          (o.products || []).map((p) => `${p.cant} x ${p.name}`).join(' | '),
          this.itemsCount(o),
          this.paymentText(o),
          Number(o.subtotal || 0).toFixed(2),
          Number(o.iva || 0).toFixed(2),
          Number((o.shipment && o.shipment.amount) || 0).toFixed(2),
          Number(o.totalOrder || 0).toFixed(2),
          this.stateText(o.state),
        ]),
      ]
      const csv = rows
        .map((r) =>
          r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')
        )
        .join('\r\n')
      const blob = new Blob(['﻿' + csv], {
        type: 'text/csv;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pedidos-megashop-${this.$dayjs().format('YYYY-MM-DD')}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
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

.ord-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 18px;
}
.ord-top__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.ord-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}
.ord-title {
  font-size: clamp(1.6rem, 3vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.1;
}
.ord-sub {
  margin: 6px 0 0;
  color: $muted;
  font-size: 0.92rem;
}

/* Indicadores */
.ord-kpis {
  margin-bottom: 8px;
}
.ord-kpi {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 18px;

  small {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: $muted;
  }
  strong {
    display: block;
    font-size: 1.35rem;
    font-weight: 800;
    color: $ink;
    line-height: 1.2;
  }
}
.ord-kpi__hint {
  display: block;
  font-size: 0.72rem;
  color: $muted;
}
.ord-kpi__icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ord-kpi--blue .ord-kpi__icon {
  background: #eef2fd;
  .v-icon {
    color: $primary;
  }
}
.ord-kpi--green .ord-kpi__icon {
  background: #e6f7ef;
  .v-icon {
    color: $c-paid;
  }
}
.ord-kpi--orange .ord-kpi__icon {
  background: #fff4e0;
  .v-icon {
    color: $c-review;
  }
}
.ord-kpi--red .ord-kpi__icon {
  background: #fdecec;
  .v-icon {
    color: $c-rejected;
  }
}

/* Panel */
/* Pestañas */
.ord-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  margin: 4px 0 16px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 999px;
}
.ord-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.88rem;
  color: #6b7490;
  transition: background 0.15s, color 0.15s;
  .v-icon {
    color: inherit !important;
  }
  &:hover {
    color: #2b4ba3;
  }
  &.is-active {
    background: #2b4ba3;
    color: #fff;
  }
}
.ord-tab__count {
  min-width: 20px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 0.72rem;
  line-height: 20px;
  text-align: center;
  background: rgba(107, 116, 144, 0.15);
  &.is-alert {
    background: #e5484d;
    color: #fff;
  }
}
.ord-tab.is-active .ord-tab__count:not(.is-alert) {
  background: rgba(255, 255, 255, 0.25);
}

.ord-panel {
  margin-top: 8px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 22px;
  padding: 16px;
}
.ord-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.ord-search {
  flex: 1 1 320px;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 14px;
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
    font-size: 0.9rem;
    color: $ink;
  }
  input::-webkit-search-cancel-button {
    display: none;
  }
}
.ord-search__clear {
  display: inline-flex;
}
.ord-select {
  flex: 0 1 210px;
  ::v-deep .v-input__control {
    min-height: 44px !important;
  }
  ::v-deep .v-input__slot {
    border: 1px solid #d8dde9 !important;
  }
  ::v-deep .v-select__selection {
    font-size: 0.86rem;
    font-weight: 600;
    color: $ink;
  }
}

.ord-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 14px 0 12px;
  border-bottom: 1px solid $line;
}
.ord-tab {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #d8dde9;
  background: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  color: $ink;
  transition: all 0.2s ease;

  &:hover {
    border-color: $primary;
  }
  &.is-active {
    background: $primary;
    border-color: $primary;
    color: #fff;
    .ord-tab__count {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
    .ord-dot {
      background: #fff;
    }
  }
}
.ord-tab__count {
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.7rem;
  font-weight: 700;
  text-align: center;
}

/* Puntos y estados */
.ord-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
  flex: none;
}
.ord-dot--lg {
  width: 10px;
  height: 10px;
  margin-top: 7px;
}
@each $name, $color in (review: $c-review, pending: $c-pending, paid: $c-paid, canceled: $c-canceled, rejected: $c-rejected) {
  .ord-tab--#{$name} .ord-dot,
  .ord-dot.is-#{$name} {
    background: $color;
  }
  .ord-state.is-#{$name} {
    color: $color;
    background: rgba($color, 0.1);
  }
}
.ord-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  white-space: nowrap;
  transition: box-shadow 0.2s ease;

  .v-icon {
    color: inherit;
  }
  &:not(.is-locked):hover {
    box-shadow: 0 0 0 2px rgba(43, 75, 163, 0.15);
  }
  &.is-locked {
    cursor: default;
  }
}

/* Tabla */
.ord-table {
  ::v-deep th {
    font-size: 0.7rem !important;
    font-weight: 700 !important;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: $muted !important;
  }
  ::v-deep tbody tr {
    cursor: pointer;
  }
  ::v-deep tbody tr:hover {
    background: #f6f8fc !important;
  }
  ::v-deep td {
    padding-top: 10px !important;
    padding-bottom: 10px !important;
    border-bottom: 1px solid $line !important;
  }
  /* Las acciones quedan visibles aunque la tabla se desplace en horizontal */
  ::v-deep .ord-sticky {
    position: sticky;
    right: 0;
    z-index: 1;
    padding: 0 8px !important;
    background: #fff;
  }
  ::v-deep tbody tr:hover .ord-sticky {
    background: #f6f8fc;
  }
}
.ord-actions {
  display: inline-flex;
  white-space: nowrap;
}
.ord-id,
.ord-products {
  display: flex;
  flex-direction: column;

  strong {
    color: $ink;
    font-size: 0.86rem;
  }
  small {
    color: $muted;
    font-size: 0.74rem;
  }
}
.ord-products__name {
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: $ink;
  font-size: 0.86rem;
}
.ord-client {
  display: flex;
  align-items: center;
  gap: 10px;

  strong {
    display: block;
    color: $ink;
    font-size: 0.86rem;
  }
  small {
    display: block;
    color: $muted;
    font-size: 0.74rem;
  }
}
.ord-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #eef2fd;
  color: $primary;
  font-size: 0.72rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ord-pay {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  color: $ink;
  white-space: nowrap;
}
.ord-total {
  color: $ink;
  font-weight: 800;
  white-space: nowrap;
}

/* Móvil */
.ord-mrow td {
  padding: 6px 0 !important;
  border-bottom: 0 !important;
}
.ord-mcard {
  padding: 12px 14px;
  border: 1px solid $line;
  border-radius: 16px;
  display: grid;
  gap: 6px;
}
.ord-mcard__top,
.ord-mcard__mid,
.ord-mcard__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ord-mcard__top strong {
  font-size: 0.86rem;
  color: $ink;
}
.ord-mcard__mid {
  font-size: 0.86rem;
  color: $ink;
  strong {
    font-weight: 800;
  }
}
.ord-mcard__bottom {
  font-size: 0.74rem;
  color: $muted;
}
.ord-menu {
  ::v-deep .v-subheader {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    height: 32px;
  }
}

@media (max-width: 600px) {
  .ord-panel {
    padding: 12px;
  }
  .ord-select {
    flex: 1 1 45%;
  }
}
</style>
