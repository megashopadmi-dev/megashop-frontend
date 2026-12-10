<template>
  <div class="cp">
    <v-container class="pt-4 pb-12">
      <!-- Encabezado -->
      <header class="cp-hero">
        <button type="button" class="cp-back" aria-label="Volver" @click="to()">
          <v-icon small>mdi-arrow-left</v-icon>
        </button>
        <div class="cp-hero__avatar">
          <img v-if="client.imageProfile" :src="client.imageProfile" alt="Foto de perfil" />
          <span v-else>{{ initials }}</span>
        </div>
        <div class="cp-hero__text">
          <span class="cp-eyebrow">Mi cuenta</span>
          <h1 class="cp-title">{{ fullName || 'Mi perfil' }}</h1>
          <p class="cp-sub">
            <v-icon x-small>mdi-email-outline</v-icon>
            {{ client.email || '—' }}
          </p>
        </div>
        <div class="cp-hero__actions">
          <v-btn
            large
            rounded
            depressed
            color="primary"
            class="cp-cta text-none font-weight-bold"
            nuxt
            to="/"
          >
            <v-icon left>mdi-cart-arrow-right</v-icon>
            Seguir comprando
          </v-btn>
        </div>
      </header>

      <!-- Resumen de pedidos -->
      <section class="cp-stats">
        <NuxtLink v-for="s in stats" :key="s.label" :to="ordersPath" class="cp-stat" :class="`is-${s.tone}`">
          <span class="cp-stat__icon"><v-icon small>{{ s.icon }}</v-icon></span>
          <b>{{ s.value }}</b>
          <small>{{ s.label }}</small>
        </NuxtLink>
      </section>

      <v-row>
        <v-col cols="12" md="8">
          <!-- Datos -->
          <section class="cp-card">
            <div class="cp-card__head">
              <h2 class="cp-card__title">
                <v-icon small color="primary">mdi-account-outline</v-icon>
                Datos personales
              </h2>
              <v-btn small rounded outlined color="primary" class="text-none font-weight-bold" @click="addClient(client)">
                <v-icon left small>mdi-pencil-outline</v-icon>
                Editar
              </v-btn>
            </div>
            <dl class="cp-list">
              <div v-for="row in profileRows" :key="row.label">
                <dt><v-icon x-small color="#6b7490">{{ row.icon }}</v-icon>{{ row.label }}</dt>
                <dd>{{ row.value || '—' }}</dd>
              </div>
            </dl>
          </section>

          <!-- Último pedido -->
          <section v-if="lastOrder" class="cp-card">
            <div class="cp-card__head">
              <h2 class="cp-card__title">
                <v-icon small color="primary">mdi-receipt-text-outline</v-icon>
                Tu último pedido
              </h2>
              <NuxtLink :to="ordersPath" class="cp-link">Ver todos</NuxtLink>
            </div>
            <NuxtLink :to="`${ordersPath}/order_detail/${lastOrder._id}`" class="cp-order">
              <div class="cp-order__main">
                <b>{{ lastOrder.idOrder }}</b>
                <small>
                  {{ formatDate(lastOrder.date) }} · {{ productCount(lastOrder) }}
                  {{ productCount(lastOrder) === 1 ? 'artículo' : 'artículos' }}
                </small>
              </div>
              <span class="cp-state" :class="`is-${lastOrder.state}`">
                <span class="cp-dot" />{{ stateText(lastOrder.state) }}
              </span>
              <b class="cp-order__total">{{ money(lastOrder.totalOrder) }}</b>
              <v-icon small color="#6b7490">mdi-chevron-right</v-icon>
            </NuxtLink>
          </section>
          <section v-else class="cp-card cp-empty">
            <v-icon size="40" color="primary">mdi-shopping-outline</v-icon>
            <h2>Aún no tienes pedidos</h2>
            <p>Explora el catálogo y encuentra lo que necesitas.</p>
            <v-btn rounded depressed color="primary" class="text-none font-weight-bold" nuxt to="/">
              <v-icon left small>mdi-storefront-outline</v-icon>
              Ir a la tienda
            </v-btn>
          </section>
        </v-col>

        <v-col cols="12" md="4">
          <!-- Accesos -->
          <section class="cp-card">
            <h2 class="cp-card__title">
              <v-icon small color="primary">mdi-lightning-bolt-outline</v-icon>
              Accesos rápidos
            </h2>
            <nav class="cp-links">
              <NuxtLink v-for="l in quickLinks" :key="l.to" :to="l.to">
                <span class="cp-links__icon"><v-icon small color="primary">{{ l.icon }}</v-icon></span>
                <span class="cp-links__text">
                  <b>{{ l.label }}</b>
                  <small>{{ l.detail }}</small>
                </span>
                <v-icon small color="#6b7490">mdi-chevron-right</v-icon>
              </NuxtLink>
            </nav>
          </section>

          <!-- Zona de riesgo -->
          <section class="cp-card cp-danger">
            <h2 class="cp-card__title">
              <v-icon small color="#c62828">mdi-alert-outline</v-icon>
              Eliminar cuenta
            </h2>
            <p>Perderás el acceso a la plataforma y a tu historial de pedidos.</p>
            <v-btn small rounded outlined color="#c62828" class="text-none font-weight-bold" @click="deleteClient()">
              <v-icon left small>mdi-delete-outline</v-icon>
              Eliminar mi cuenta
            </v-btn>
          </section>
        </v-col>
      </v-row>
    </v-container>

    <!-- Editar perfil -->
    <v-dialog v-model="dialog" persistent max-width="480">
      <v-card class="cp-dialog">
        <div class="cp-dialog__bar">
          <b>Editar perfil</b>
          <v-btn icon small aria-label="Cerrar" :disabled="loading" @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
        <v-card-text class="pt-5">
          <v-form ref="form" v-model="valid" lazy-validation>
            <div class="cp-dialog__avatar">
              <div class="cp-hero__avatar cp-hero__avatar--sm">
                <img v-if="imageSelected || client.imageProfile" :src="imageSelected || client.imageProfile" alt="Foto de perfil" />
                <span v-else>{{ initials }}</span>
              </div>
              <v-file-input
                dense
                outlined
                rounded
                accept="image/*"
                label="Cambiar foto"
                prepend-icon=""
                prepend-inner-icon="mdi-camera-outline"
                hide-details
                @change="selectFile"
              />
            </div>
            <v-text-field v-model="name" label="Nombres" rounded outlined dense :rules="nameRules" />
            <v-text-field v-model="lastName" label="Apellidos" rounded outlined dense :rules="lastNameRules" />
            <v-text-field v-model="cedula" label="Número de identificación" rounded outlined dense :rules="cedulaRules" />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn rounded text class="text-none" :disabled="loading" @click="dialog = false">Cancelar</v-btn>
          <v-btn rounded depressed color="primary" class="text-none font-weight-bold" :loading="loading" @click="updateClient()">
            Guardar cambios
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const STATES = {
  review: 'En revisión',
  pending: 'Pendiente',
  paid: 'Pagado',
  canceled: 'Cancelado',
  rejected: 'Rechazado',
}

export default {
  layout: 'client',
  middleware: ['auth', 'client'],

  async asyncData({ $axios, $auth }) {
    const [client, orders] = await Promise.all([
      $axios.$get(`/user/getOneUser/${$auth.user.id}`).catch(() => null),
      $axios.$get(`/order/getAll/${$auth.user.id}`).catch(() => null),
    ])
    return {
      client: (client && client.data) || {},
      orders: (orders && Array.isArray(orders.data) && orders.data) || [],
    }
  },
  data() {
    return {
      client: {},
      orders: [],
      ordersPath: '/client/orders',
      dialog: false,
      loading: false,
      valid: true,
      name: '',
      idClient: '',
      lastName: '',
      cedula: '',
      imageSelected: '',
      image: '',
      nameRules: [
        (v) => !!v || 'El nombre es requerido',
        (v) => (v && v.length <= 25) || 'El nombre no debe contener más de 25 caracteres',
      ],
      lastNameRules: [
        (v) => !!v || 'El apellido es requerido',
        (v) => (v && v.length <= 25) || 'El apellido no debe contener más de 25 caracteres',
      ],
      cedulaRules: [
        (v) => !!v || 'El número de identificación es requerido',
        (v) => (v && v.length <= 10) || 'El número de identificación tiene máximo 10 caracteres',
      ],
    }
  },
  head() {
    return { title: 'Mi cuenta' }
  },
  computed: {
    fullName() {
      return `${this.client.name || ''} ${this.client.lastName || ''}`.trim()
    },
    initials() {
      const n = (this.client.name || '').trim()[0] || ''
      const l = (this.client.lastName || '').trim()[0] || ''
      return (n + l).toUpperCase() || 'M'
    },
    profileRows() {
      return [
        { label: 'Nombre', value: this.fullName, icon: 'mdi-account-outline' },
        { label: 'Cédula / RUC', value: this.client.cedula, icon: 'mdi-card-account-details-outline' },
        { label: 'Correo', value: this.client.email, icon: 'mdi-email-outline' },
        { label: 'Teléfono', value: this.client.phone, icon: 'mdi-phone-outline' },
      ]
    },
    sortedOrders() {
      return [...this.orders].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    },
    lastOrder() {
      return this.sortedOrders[0] || null
    },
    stats() {
      const count = (states) => this.orders.filter((o) => states.includes(o.state)).length
      return [
        { label: 'Pedidos', value: this.orders.length, icon: 'mdi-shopping-outline', tone: 'all' },
        { label: 'En proceso', value: count(['review', 'pending']), icon: 'mdi-timer-sand', tone: 'progress' },
        { label: 'Pagados', value: count(['paid']), icon: 'mdi-check-circle-outline', tone: 'paid' },
      ]
    },
    quickLinks() {
      return [
        { to: '/', label: 'Tienda', detail: 'Sigue explorando productos', icon: 'mdi-storefront-outline' },
        { to: '/cart', label: 'Mi carrito', detail: 'Revisa y finaliza tu compra', icon: 'mdi-cart-outline' },
        { to: this.ordersPath, label: 'Mis pedidos', detail: 'Estado y comprobantes', icon: 'mdi-receipt-text-outline' },
        { to: '/client/password', label: 'Contraseña', detail: 'Cambia tu contraseña', icon: 'mdi-lock-outline' },
      ]
    },
  },
  methods: {
    to() {
      // Vuelve a la página anterior; si se abrió directo, va al inicio
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/')
    },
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
      return STATES[state] || state || '—'
    },
    productCount(order) {
      return (order.products || []).reduce((t, p) => t + (Number(p.cant) || 0), 0)
    },
    deleteClient() {
      this.$swal({
        title: '¿Estás seguro de eliminar tu cuenta?',
        text: 'Una vez eliminada tu cuenta, no podrás acceder a la plataforma',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#c62828',
        cancelButtonColor: '#6b7490',
        confirmButtonText: 'Eliminar cuenta',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/user/delete/${this.client._id}`)
            await this.$auth.logout()
            this.$swal('Eliminada', 'Tu cuenta fue eliminada', 'success')
          } catch (error) {
            const msg = (error.response && error.response.data && error.response.data.error) || 'Inténtalo de nuevo'
            this.$swal('Error', `${msg}`, 'error')
          }
        }
      })
    },
    addClient(client) {
      this.dialog = true
      this.idClient = client._id
      this.name = client.name
      this.lastName = client.lastName
      this.cedula = client.cedula
      this.image = client.imageProfile
      this.imageSelected = ''
    },
    async updateClient() {
      if (!this.$refs.form.validate()) return
      try {
        this.loading = true
        if (this.imageSelected !== '') {
          const instanceResult = await this.$cloudinary.upload(this.imageSelected, {
            folder: 'userClient',
            uploadPreset: 'megashop_unsigned',
          })
          this.image = instanceResult.secure_url
        } else {
          this.image = this.client.imageProfile
        }
        await this.$axios.$put(`/user/update/${this.idClient}`, {
          name: this.name,
          lastName: this.lastName,
          cedula: this.cedula,
          imageProfile: this.image,
        })
        this.loading = false
        this.dialog = false
        this.imageSelected = ''
        this.getClient()
        this.$swal({
          icon: 'success',
          title: '¡Perfil actualizado!',
          text: 'Tus datos se guardaron correctamente.',
          confirmButtonColor: '#2b4ba3',
        })
      } catch (error) {
        this.loading = false
        this.$swal({
          icon: 'error',
          title: 'Error al actualizar la información',
          text: 'Por favor inténtalo nuevamente',
          showConfirmButton: false,
          timer: 3000,
        })
      }
    },
    async getClient() {
      try {
        const client = await this.$axios.$get(`/user/getOneUser/${this.idClient}`)
        this.client = client.data
        this.$store.dispatch('imageProfile', this.client)
      } catch (error) {
        // Se mantienen los datos que ya se muestran
      }
    },
    selectFile(file) {
      if (!file) {
        this.imageSelected = ''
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

/* Encabezado */
.cp-hero {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  padding: 26px 28px;
  margin-bottom: 16px;
  border-radius: 28px;
  color: #fff;
  background: radial-gradient(120% 140% at 100% 0%, rgba(79, 124, 255, 0.55) 0%, rgba(79, 124, 255, 0) 55%),
    linear-gradient(135deg, #22397f 0%, $primary 100%);
  box-shadow: 0 24px 44px -30px rgba(28, 35, 64, 0.7);
}
.cp-back {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.16);
  flex: none;
  transition: background 0.2s;
  .v-icon {
    color: #fff !important;
  }
  &:hover {
    background: rgba(255, 255, 255, 0.28);
  }
}
.cp-hero__avatar {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  overflow: hidden;
  flex: none;
  display: grid;
  place-items: center;
  background: #fff;
  color: $primary;
  font-size: 1.8rem;
  font-weight: 800;
  border: 3px solid rgba(255, 255, 255, 0.85);
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.cp-hero__avatar--sm {
  width: 64px;
  height: 64px;
  font-size: 1.3rem;
  border-color: $line;
  background: #f2f5ff;
}
.cp-hero__text {
  flex: 1 1 220px;
  min-width: 0;
}
.cp-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.8;
}
.cp-title {
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.2;
  margin: 2px 0 4px;
  overflow-wrap: anywhere;
}
.cp-sub {
  margin: 0;
  opacity: 0.85;
  font-size: 0.9rem;
  overflow-wrap: anywhere;
  .v-icon {
    color: inherit !important;
  }
}
.cp-hero__actions .cp-cta {
  background: #fff !important;
  color: $primary !important;
  .v-icon {
    color: $primary !important;
  }
}

/* Resumen */
.cp-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 4px;
}
.cp-stat {
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  column-gap: 12px;
  align-items: center;
  padding: 14px 18px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  text-decoration: none;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
  transition: transform 0.15s, border-color 0.15s;
  &:hover {
    transform: translateY(-2px);
    border-color: #c9d6fb;
  }
  b {
    font-size: 1.5rem;
    font-weight: 800;
    color: $ink;
    line-height: 1.1;
  }
  small {
    grid-column: 2;
    color: $muted;
    font-weight: 600;
  }
}
.cp-stat__icon {
  grid-row: span 2;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
}
.cp-stat.is-all .cp-stat__icon {
  background: #eef2ff;
  .v-icon {
    color: $primary !important;
  }
}
.cp-stat.is-progress .cp-stat__icon {
  background: #fff4e0;
  .v-icon {
    color: #e08a00 !important;
  }
}
.cp-stat.is-paid .cp-stat__icon {
  background: #e3f6ee;
  .v-icon {
    color: #15925f !important;
  }
}

/* Tarjetas */
.cp-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 20px 22px;
  margin-bottom: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.cp-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  .cp-card__title {
    margin-bottom: 0;
  }
}
.cp-card__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.02rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
}
.cp-link {
  font-size: 0.85rem;
  font-weight: 700;
  color: $primary;
  text-decoration: none;
}
.cp-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  div {
    padding: 12px 14px;
    background: #f7f8fc;
    border-radius: 14px;
    min-width: 0;
  }
  dt {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.75rem;
    font-weight: 700;
    color: $muted;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  dd {
    margin-top: 2px;
    font-weight: 700;
    color: $ink;
    overflow-wrap: anywhere;
  }
}

/* Último pedido */
.cp-order {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid $line;
  border-radius: 16px;
  text-decoration: none;
  color: $ink;
  transition: border-color 0.15s, background 0.15s;
  &:hover {
    border-color: #c9d6fb;
    background: #fafbff;
  }
}
.cp-order__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  small {
    color: $muted;
  }
}
.cp-order__total {
  font-weight: 800;
}
.cp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.cp-state {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
  color: #6b7490;
  background: #f1f2f6;
  &.is-review {
    color: #e08a00;
    background: #fff4e0;
  }
  &.is-pending {
    color: #2b6fd6;
    background: #e8f0fd;
  }
  &.is-paid {
    color: #15925f;
    background: #e3f6ee;
  }
  &.is-rejected {
    color: #c62828;
    background: #fdecec;
  }
}
.cp-empty {
  text-align: center;
  padding: 36px 24px;
  h2 {
    font-size: 1.15rem;
    font-weight: 800;
    color: $ink;
    margin-top: 10px;
  }
  p {
    color: $muted;
    margin: 4px 0 16px;
  }
}

/* Accesos */
.cp-links {
  display: flex;
  flex-direction: column;
  gap: 4px;
  a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px;
    margin: 0 -10px;
    border-radius: 14px;
    text-decoration: none;
    color: $ink;
    transition: background 0.15s;
    &:hover {
      background: #f4f6fc;
    }
  }
}
.cp-links__icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: #eef2ff;
  display: grid;
  place-items: center;
  flex: none;
}
.cp-links__text {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  b {
    font-size: 0.92rem;
  }
  small {
    color: $muted;
  }
}

/* Eliminar */
.cp-danger {
  border-color: #f6dede;
  p {
    color: $muted;
    font-size: 0.88rem;
    margin-bottom: 12px;
  }
}

/* Diálogo */
.cp-dialog {
  border-radius: 24px !important;
}
.cp-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 14px 14px 24px;
  border-bottom: 1px solid $line;
  color: $ink;
}
.cp-dialog__avatar {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}

@media (max-width: 700px) {
  .cp-hero {
    padding: 20px 18px;
  }
  .cp-hero__actions {
    width: 100%;
    .v-btn {
      width: 100%;
    }
  }
  .cp-title {
    font-size: 1.35rem;
  }
  .cp-stats {
    gap: 8px;
  }
  .cp-stat {
    grid-template-columns: 1fr;
    padding: 12px;
    text-align: center;
    small {
      grid-column: 1;
    }
  }
  .cp-stat__icon {
    grid-row: auto;
    margin: 0 auto 6px;
  }
  .cp-list {
    grid-template-columns: 1fr;
  }
  .cp-order {
    flex-wrap: wrap;
  }
}
</style>
