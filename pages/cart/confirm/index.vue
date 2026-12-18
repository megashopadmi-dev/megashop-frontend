<template>
  <div class="co">
    <!-- El carrito vive en localStorage: se pinta solo en el navegador
         para que el HTML del servidor no choque al hidratar. -->
    <client-only>
      <v-container class="pt-6 pb-12">
        <!-- Migas de pan -->
        <nav class="co-crumbs">
          <button type="button" class="co-back" aria-label="Volver a datos de envío" @click="$router.push('/cart/checkout')">
            <v-icon small>mdi-arrow-left</v-icon>
          </button>
          <NuxtLink to="/">Inicio</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <NuxtLink to="/cart">Carrito</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <NuxtLink to="/cart/checkout">Datos de envío</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <span class="co-crumbs__current">Confirmar</span>
        </nav>

        <header class="co-head">
          <div>
            <span class="co-eyebrow">Último paso</span>
            <h1 class="co-title">Revisa y confirma tu pedido</h1>
          </div>
          <ol class="co-steps">
            <li class="is-done">
              <span><v-icon x-small color="white">mdi-check</v-icon></span>
              Carrito
            </li>
            <li class="is-done">
              <span><v-icon x-small color="white">mdi-check</v-icon></span>
              Envío y pago
            </li>
            <li class="is-active"><span>3</span> Confirmar</li>
          </ol>
        </header>

        <!-- Carrito vacío -->
        <div v-if="!products.length" class="co-empty">
          <div class="co-empty__icon">
            <v-icon size="44" color="primary">mdi-cart-outline</v-icon>
          </div>
          <h2>Tu carrito está vacío</h2>
          <p>Agrega productos antes de confirmar un pedido.</p>
          <v-btn x-large rounded depressed color="primary" class="co-cta text-none font-weight-bold" nuxt to="/">
            <v-icon left>mdi-storefront-outline</v-icon>
            Ver productos
          </v-btn>
        </div>

        <!-- Faltan los datos de envío (p. ej. recargó la página) -->
        <div v-else-if="!hasInfo" class="co-empty">
          <div class="co-empty__icon">
            <v-icon size="44" color="primary">mdi-truck-outline</v-icon>
          </div>
          <h2>Faltan tus datos de envío</h2>
          <p>Completa tus datos y la dirección de entrega para revisar el pedido.</p>
          <v-btn x-large rounded depressed color="primary" class="co-cta text-none font-weight-bold" nuxt to="/cart/checkout">
            <v-icon left>mdi-clipboard-text-outline</v-icon>
            Completar datos
          </v-btn>
        </div>

        <v-row v-else>
          <v-col cols="12">
            <!-- Pago -->
            <section class="co-card">
              <h2 class="co-card__title">
                <span class="co-card__num"><v-icon x-small color="primary">mdi-bank-outline</v-icon></span>
                {{ isTransfer ? 'Pago por transferencia bancaria' : 'Pago en línea' }}
              </h2>
              <template v-if="isTransfer">
                <p class="cf-note">
                  Transfiere <b>${{ money(grandTotal) }}</b> a la siguiente cuenta.
                  Tu pedido se procesa cuando recibamos el pago; después de
                  realizar el pedido podrás subir el comprobante desde el detalle de tu orden.
                </p>
                <dl class="cf-bank">
                  <div v-for="row in bankRows" :key="row.label">
                    <dt>{{ row.label }}</dt>
                    <dd>
                      {{ row.value }}
                      <button
                        v-if="row.copy"
                        type="button"
                        class="cf-copy"
                        :aria-label="`Copiar ${row.label}`"
                        @click="copy(row.value, row.label)"
                      >
                        <v-icon x-small color="primary">mdi-content-copy</v-icon>
                      </button>
                    </dd>
                  </div>
                </dl>
              </template>
              <template v-else>
                <p class="cf-note">Realiza tu pago en línea de manera segura, fácil y rápida.</p>
                <div id="pp-button"></div>
              </template>
            </section>
          </v-col>

          <v-col cols="12" md="7" lg="8">
            <!-- Datos del cliente -->
            <section class="co-card">
              <h2 class="co-card__title">
                <span class="co-card__num"><v-icon x-small color="primary">mdi-account-outline</v-icon></span>
                Tus datos
                <NuxtLink to="/cart/checkout" class="cf-edit">Editar</NuxtLink>
              </h2>
              <dl class="cf-grid">
                <div>
                  <dt>Nombre</dt>
                  <dd>{{ info.name }} {{ info.lastName }}</dd>
                </div>
                <div>
                  <dt>{{ String(info.cedula || '').length === 13 ? 'RUC' : 'Cédula' }}</dt>
                  <dd>{{ info.cedula }}</dd>
                </div>
              </dl>
            </section>

            <!-- Entrega -->
            <section class="co-card">
              <h2 class="co-card__title">
                <span class="co-card__num"><v-icon x-small color="primary">mdi-map-marker-outline</v-icon></span>
                Entrega
                <NuxtLink to="/cart/checkout" class="cf-edit">Editar</NuxtLink>
              </h2>
              <div class="co-option is-selected cf-static">
                <span class="co-option__icon">
                  <v-icon color="primary">{{ shippingOption.icon }}</v-icon>
                </span>
                <span class="co-option__text">
                  <b>{{ shippingOption.label }}</b>
                  <small>{{ shippingOption.detail }}</small>
                </span>
                <span class="co-option__price">{{ shippingCost ? `$${money(shippingCost)}` : 'Gratis' }}</span>
              </div>
              <dl class="cf-grid">
                <div class="cf-grid__wide">
                  <dt>Dirección</dt>
                  <dd>
                    {{ info.main_street }}<template v-if="info.secondary_street"> y {{ info.secondary_street }}</template>
                  </dd>
                </div>
                <div>
                  <dt>Sector / Barrio</dt>
                  <dd>{{ info.sector_or_barrio || '—' }}</dd>
                </div>
                <div>
                  <dt>Ciudad y provincia</dt>
                  <dd>{{ [info.city, info.province].filter(Boolean).join(', ') }}</dd>
                </div>
                <div class="cf-grid__wide">
                  <dt>Número de casa / Referencia</dt>
                  <dd>{{ info.house_number_or_reference || '—' }}</dd>
                </div>
              </dl>
            </section>

            <!-- Productos -->
            <section class="co-card">
              <h2 class="co-card__title">
                <span class="co-card__num"><v-icon x-small color="primary">mdi-package-variant-closed</v-icon></span>
                Productos
                <NuxtLink to="/cart" class="cf-edit">Editar</NuxtLink>
              </h2>
              <ul class="cf-products">
                <li v-for="item in products" :key="item.productsCart._id">
                  <div class="co-items__img">
                    <v-img :src="optimizeImage(imageOf(item.productsCart), 120)" aspect-ratio="1" contain />
                  </div>
                  <div class="cf-products__info">
                    <b>{{ item.productsCart.name }}</b>
                    <small>{{ item.quantity }} × ${{ money(unitPrice(item.productsCart)) }}</small>
                  </div>
                  <span class="co-items__price">${{ money(lineTotal(item)) }}</span>
                </li>
              </ul>
            </section>
          </v-col>

          <!-- Resumen -->
          <v-col cols="12" md="5" lg="4">
            <aside class="co-summary">
              <h2 class="co-summary__title">
                Resumen
                <span>{{ itemsCount }} {{ itemsCount === 1 ? 'unidad' : 'unidades' }}</span>
              </h2>

              <div class="co-summary__rows">
                <div class="co-summary__row">
                  <span>Subtotal</span>
                  <span>${{ money(subTotal) }}</span>
                </div>
                <div class="co-summary__row">
                  <span>IVA (15%)</span>
                  <span>${{ money(iva) }}</span>
                </div>
                <div class="co-summary__row">
                  <span>Envío</span>
                  <span>{{ shippingCost ? `$${money(shippingCost)}` : 'Gratis' }}</span>
                </div>
              </div>

              <div class="co-summary__total">
                <span>Total a pagar</span>
                <span>${{ money(grandTotal) }}</span>
              </div>

              <v-btn
                v-if="isTransfer"
                x-large
                block
                rounded
                depressed
                color="primary"
                class="co-cta text-none font-weight-bold mt-5"
                :loading="loadingSendOrder"
                @click="createOrder()"
              >
                <v-icon left>mdi-check-circle-outline</v-icon>
                Realizar el pedido
              </v-btn>
              <p class="co-secure">
                <v-icon x-small color="#16a34a">mdi-lock</v-icon>
                Al confirmar aceptas los términos y condiciones de Megashop.
              </p>
            </aside>
          </v-col>
        </v-row>
      </v-container>

      <!-- Barra fija en celular -->
      <div v-if="products.length && hasInfo && isTransfer" class="co-mobilebar d-md-none">
        <div>
          <span class="co-mobilebar__label">Total a pagar</span>
          <span class="co-mobilebar__value">${{ money(grandTotal) }}</span>
        </div>
        <v-btn
          large
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          :loading="loadingSendOrder"
          @click="createOrder()"
        >
          Realizar el pedido
        </v-btn>
      </div>
    </client-only>
  </div>
</template>

<script>
import { optimizeImage } from '../../../utils/cloudinary'
import { BANK_ROWS } from '../../../utils/bank'

const SHIPPING = {
  physical: {
    icon: 'mdi-storefront-outline',
    label: 'Retiro en el local',
    detail: 'Miguel Riofrío entre Bolívar y Bernardo Valdivieso, Loja',
  },
  site: {
    icon: 'mdi-moped-outline',
    label: 'Delivery en la ciudad de Loja',
    detail: 'Entrega a domicilio dentro de la ciudad',
  },
  province: {
    icon: 'mdi-truck-fast-outline',
    label: 'Envío provincial y nacional',
    detail: 'Provincia de Loja y resto del país',
  },
}

export default {
  data: () => ({
    bankRows: BANK_ROWS,
    loadingSendOrder: false,
  }),
  head() {
    return {
      title: 'Confirmar pedido',
      script: [
        {
          hid: 'payphone',
          src: 'https://pay.payphonetodoesposible.com/api/button/js?appId=f5lRdOb5lU6WATgxImyVdQ',
          defer: true,
          body: true,
          callback: () => {
            if (this.infoTypePayment && this.infoTypePayment !== 'transfer') {
              this.payment()
            }
          },
        },
      ],
    }
  },
  computed: {
    products() {
      return this.$store.getters.getProductCart || []
    },
    info() {
      return this.$store.getters.getInfoUserPayment || {}
    },
    hasInfo() {
      return !!(this.info && this.info.cedula && this.infoEnvio.tipoEnvio)
    },
    infoTypePayment() {
      return this.$store.getters.getInfoTypePayment
    },
    isTransfer() {
      return !this.infoTypePayment || this.infoTypePayment === 'transfer'
    },
    infoEnvio() {
      return this.$store.getters.getInfoEnvio || {}
    },
    shippingOption() {
      return SHIPPING[this.infoEnvio.tipoEnvio] || SHIPPING.physical
    },
    shippingCost() {
      return Number(this.infoEnvio.costoEnvio) || 0
    },
    role() {
      const user = this.$auth.user
      return user && user.role ? user.role : null
    },
    itemsCount() {
      return this.products.reduce((sum, item) => sum + item.quantity, 0)
    },
    subTotal() {
      return this.$store.getters.getSubTotal
    },
    iva() {
      return this.$store.getters.getTotalIva
    },
    // Total de productos (IVA incluido) + envío: lo que el cliente transfiere
    grandTotal() {
      return (
        Math.round(
          (parseFloat(this.$store.getters.getTotal || 0) + this.shippingCost) *
            100
        ) / 100
      )
    },
  },
  created() {
    this.$store.dispatch('total')
  },
  methods: {
    optimizeImage,
    money(value) {
      const num = Number(value)
      if (Number.isNaN(num)) return value
      return num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    },
    imageOf(product) {
      const img = product.image
      return Array.isArray(img) ? img[0] : img
    },
    // Misma regla de precios que usa el total del carrito (store)
    unitPrice(product) {
      if (this.role === 'networking') return Number(product.pricePartnetValue)
      if (this.role === 'vip') return Number(product.priceVipValue)
      return Number(product.pricePvp)
    },
    lineTotal(item) {
      return this.unitPrice(item.productsCart) * item.quantity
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
        // El navegador no permite copiar: el dato sigue visible en pantalla
      }
    },
    getFecha() {
      const date = new Date()
      const dd_mm_yyyy = date.toLocaleDateString()
      return dd_mm_yyyy.replace(/(\d+)\/(\d+)\/(\d+)/g, '$3-$2-$1')
    },
    orderProducts() {
      return this.products.map((item) => ({
        _id: item.productsCart._id,
        quantity: item.quantity,
      }))
    },
    orderPayload(state) {
      return {
        user: this.$auth.user.id,
        products: this.orderProducts(),
        cantProducts: this.itemsCount,
        date: this.getFecha(),
        paymentType: {
          type: this.infoTypePayment || 'transfer',
          titular: this.$auth.user.email,
          // monto a pagar: productos + envío
          monto: this.grandTotal,
          photo: '',
        },
        observation: '100% Con Garantia',
        state,
        subtotal: this.$store.getters.getSubTotal,
        totalOrder: this.$store.getters.getTotal,
        iva: 15,
        shipment: {
          type: this.infoEnvio.tipoEnvio,
          amount: this.shippingCost,
        },
        direction: {
          provincie: this.info.province,
          city: this.info.city,
          main_street: this.info.main_street,
          secondary_street: this.info.secondary_street,
          sector_or_barrio: this.info.sector_or_barrio,
          house_number_or_reference: this.info.house_number_or_reference,
        },
      }
    },
    async checkStock() {
      const res = await this.$axios.$post(`/order/checkStock/`, {
        products: this.orderProducts(),
      })
      const missing = (res && res.productsNoStock) || []
      if (missing.length) {
        const result = await this.$swal({
          icon: 'warning',
          title: 'Sin stock suficiente',
          text: `${missing.map((p) => p.name).join(', ')}. Quita el producto o reduce la cantidad para continuar.`,
          showCancelButton: true,
          confirmButtonColor: '#2b4ba3',
          confirmButtonText: 'Ir al carrito',
          cancelButtonText: 'Cerrar',
        })
        if (result.isConfirmed) this.$router.push('/cart')
        return false
      }
      return true
    },
    async finishOrder(created) {
      await this.$swal({
        icon: 'success',
        title: '¡Pedido realizado!',
        text: this.isTransfer
          ? 'Sube el comprobante de la transferencia en el detalle de tu orden.'
          : 'Tu pago fue recibido.',
        confirmButtonColor: '#2b4ba3',
      })
      this.$store.dispatch('deleteCart')
      this.$router.push(this.orderRoute(this.getURL(), created))
    },
    async createOrder() {
      if (this.loadingSendOrder) return
      if (!this.$auth.loggedIn) {
        const result = await this.$swal({
          title: 'Inicia sesión para continuar',
          text: 'Necesitas una cuenta para registrar tu pedido.',
          icon: 'info',
          showCancelButton: true,
          confirmButtonColor: '#2b4ba3',
          confirmButtonText: 'Iniciar sesión',
          cancelButtonText: 'Cancelar',
        })
        if (result.isConfirmed) await this.$router.push('/auth/login/')
        return
      }
      this.loadingSendOrder = true
      try {
        if (!(await this.checkStock())) return
        const created = await this.$axios.$post(
          `/order/create/`,
          this.orderPayload('review')
        )
        if (!created || created.status !== 'OK') throw new Error('order')
        await this.finishOrder(created)
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No pudimos registrar tu pedido',
          text: 'Por favor inténtalo de nuevo o contáctanos.',
          confirmButtonColor: '#2b4ba3',
        })
      } finally {
        this.loadingSendOrder = false
      }
    },
    async createOrderPayPhone() {
      try {
        await this.checkStock()
        const created = await this.$axios.$post(
          `/order/create/`,
          this.orderPayload('paid')
        )
        await this.finishOrder(created)
      } catch (error) {
        this.$swal({
          icon: 'warning',
          title: 'Error al crear la orden',
          text: 'Por favor verifique los datos o contáctese con el administrador',
        })
      }
    },
    payment() {
      window.payphone
        .Button({
          // token obtenido desde la consola de developer
          token:
            'yB7tv7GUifA7CBq_Ds1PNrB8umwca3Z5TYzY81IZ1jAcsh1xP2gRK-vmaHoyj8x3Pu-r60lEXUoFYyLSMCkkV0iN-nsjPSqBbYxM2G02_mOn3gXrir6WVOyefhKSDD0gEfIDOOL6GDU6DwLqGe-0vakzZP1HGzoS5IxsaZbLR5KA3YY-I4jAwWcqDWXp_CwIu4WCPul089wIdqFegy0kbNxOuHm1fIXfbupaHMFXme9NA88yp1xIs5GevBj-WS0gTrJfc7cY62wmxuSTiqS-ihVAhNxOiu4w9duq_SQ3hA5w4AOW2CUvrKxC4HgwEA6bRSzgAozM9OI5vBFHXSmnzjE7PQA',
          btnHorizontal: true,
          btnCard: false,
          createOrder: (actions) => {
            return actions.prepare({
              amount: parseInt(this.$store.getters.getTotal * 100),
              amountWithTax:
                Math.round(this.$store.getters.getSubTotal * 100 * 100) / 100,
              tax: parseInt(this.$store.getters.getTotalIva * 100),
              currency: 'USD',
              clientTransactionId: 'MG-' + new Date().getMilliseconds(),
            })
          },
          onComplete: async (model, actions) => {
            try {
              const data = await actions.confirm({
                id: model.id,
                clientTxId: model.clientTxId,
              })
              if (data.transactionStatus === 'Approved') {
                this.createOrderPayPhone()
              }
            } catch (error) {
              console.log(error)
            }
          },
        })
        .render('#pp-button')
    },
    // Lleva al detalle de la orden recién creada (ahí se sube el comprobante)
    orderRoute(urlRole, created) {
      if (urlRole === 'admin') return '/admin/order'
      const id = created && created.data && created.data._id
      return id
        ? `/${urlRole}/orders/order_detail/${id}`
        : `/${urlRole}/orders/`
    },
    getURL() {
      const role = this.$auth.user.role
      if (role === 'networking') return 'networking'
      if (role === 'vip') return 'vip'
      if (role === 'distribuidor') return 'distribuidor'
      if (role === 'administrador' || role === 'admin') return 'admin'
      return 'client'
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

.co {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}

/* Migas de pan */
.co-crumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.82rem;
  color: $muted;
  margin-bottom: 18px;
  a {
    color: $muted;
    text-decoration: none;
    &:hover {
      color: $primary;
    }
  }
}
.co-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.co-back {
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
.co-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 22px;
}
.co-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 6px;
}
.co-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
}
.co-steps {
  list-style: none;
  padding: 0 !important;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: $muted;
  li {
    display: flex;
    align-items: center;
    gap: 6px;
    &:not(:last-child)::after {
      content: '';
      width: 22px;
      height: 2px;
      margin-left: 4px;
      background: #d8dde9;
      border-radius: 2px;
    }
    span {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.72rem;
      background: #fff;
      border: 1px solid #d8dde9;
    }
    &.is-done span {
      background: #16a34a;
      border-color: #16a34a;
    }
    &.is-active {
      color: $ink;
      span {
        background: $primary;
        border-color: $primary;
        color: #fff;
      }
    }
  }
}

/* Vacío */
.co-empty {
  text-align: center;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 56px 24px;
  box-shadow: 0 24px 48px -32px rgba(28, 35, 64, 0.45);
  h2 {
    font-size: 1.4rem;
    font-weight: 800;
    color: $ink;
    margin-top: 18px;
  }
  p {
    color: $muted;
    margin: 6px 0 24px;
  }
}
.co-empty__icon {
  width: 88px;
  height: 88px;
  margin: 0 auto;
  border-radius: 50%;
  background: #eef2fd;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Aviso de sesión */
.co-login {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 18px;
  margin-bottom: 16px;
  border-radius: 18px;
  background: #eef2fd;
  border: 1px solid #dbe3fb;
  color: $ink;
  font-size: 0.9rem;
}

/* Tarjetas del formulario */
.co-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 22px 22px 10px;
  margin-bottom: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.co-card__title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.08rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 16px;
}
.co-card__num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  color: $primary;
  background: #eef2fd;
}

/* Opciones (envío / pago) */
.co-options {
  display: grid;
  gap: 10px;
  margin-bottom: 12px;
}
.co-option {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  text-align: left;
  padding: 14px 16px;
  border: 1.5px solid #d8dde9;
  border-radius: 16px;
  background: #fff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  &:hover {
    border-color: $accent;
  }
  &.is-selected {
    border-color: $primary;
    background: #f6f8fe;
    box-shadow: 0 0 0 3px rgba(43, 75, 163, 0.12);
  }
}
.co-option__icon {
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #f3f5fa;
  display: flex;
  align-items: center;
  justify-content: center;
  .is-selected & {
    background: #e4eafb;
  }
}
.co-option__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  b {
    color: $ink;
    font-size: 0.95rem;
  }
  small {
    color: $muted;
    font-size: 0.8rem;
  }
}
.co-option__price {
  flex: none;
  font-weight: 800;
  color: $primary;
}

/* Resumen */
.co-summary {
  position: sticky;
  top: 88px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 24px 48px -32px rgba(28, 35, 64, 0.45);
}
.co-summary__title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 1.15rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 14px;
  span {
    font-size: 0.8rem;
    font-weight: 600;
    color: $muted;
  }
}
.co-items {
  list-style: none;
  padding: 0 !important;
  display: grid;
  gap: 12px;
  max-height: 260px;
  overflow-y: auto;
  li {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}
.co-items__img {
  position: relative;
  flex: none;
  width: 52px;
  height: 52px;
  padding: 4px;
  border-radius: 12px;
  background: #f7f8fc;
  border: 1px solid $line;
}
.co-items__qty {
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: $primary;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.co-items__name {
  flex: 1;
  min-width: 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: $ink;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.co-items__price {
  flex: none;
  font-weight: 700;
  font-size: 0.9rem;
  color: $ink;
}
.co-edit {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 12px;
  font-size: 0.8rem;
  font-weight: 700;
  color: $primary;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}
.co-summary__rows {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid $line;
}
.co-summary__row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 0.93rem;
  color: #3f4763;
}
.co-summary__total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px dashed #d8dde9;
  font-weight: 800;
  color: $ink;
  span:last-child {
    font-size: 1.9rem;
    letter-spacing: -0.02em;
    color: $primary;
  }
}
.co-terms {
  margin-top: 16px;
  ::v-deep label {
    font-size: 0.84rem;
    color: #3f4763 !important;
    line-height: 1.45;
  }
  a {
    color: $primary;
    font-weight: 600;
  }
}
.co-cta {
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.9) !important;
}
.co-secure {
  margin: 12px 0 0;
  text-align: center;
  font-size: 0.78rem;
  color: $muted;
}

/* Barra fija en celular */
.co-mobilebar {
  position: sticky;
  bottom: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-top: 1px solid $line;
  box-shadow: 0 -12px 24px -18px rgba(28, 35, 64, 0.45);
  > div {
    display: flex;
    flex-direction: column;
  }
}
.co-mobilebar__label {
  font-size: 0.75rem;
  color: $muted;
}
.co-mobilebar__value {
  font-size: 1.35rem;
  font-weight: 800;
  color: $primary;
  line-height: 1.1;
}


/* Confirmación */
.co-card__title .cf-edit {
  margin-left: auto;
  font-size: 0.82rem;
  font-weight: 700;
  color: $primary;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}
.cf-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 20px;
  margin: 4px 0 14px;
  dt {
    font-size: 0.72rem;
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
.cf-grid__wide {
  grid-column: 1 / -1;
}
.cf-static {
  margin-bottom: 16px;
  cursor: default;
  &:hover {
    border-color: $primary;
  }
}
.cf-products {
  list-style: none;
  padding: 0 !important;
  margin-bottom: 12px;
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    &:not(:last-child) {
      border-bottom: 1px solid $line;
    }
  }
}
.cf-products__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  b {
    font-size: 0.92rem;
    color: $ink;
  }
  small {
    color: $muted;
    font-size: 0.8rem;
  }
}
.cf-note {
  color: #3f4763;
  font-size: 0.92rem;
  line-height: 1.55;
  b {
    color: $primary;
  }
}
.cf-bank {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 20px;
  padding: 16px 18px;
  margin-bottom: 14px;
  border-radius: 16px;
  background: #f6f8fe;
  border: 1px solid #dbe3fb;
  dt {
    font-size: 0.72rem;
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
.cf-copy {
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

@media (max-width: 600px) {
  .co-card {
    padding: 18px 14px 6px;
  }
  .co-steps li:not(:last-child)::after {
    width: 12px;
  }
  .cf-grid,
  .cf-bank {
    grid-template-columns: 1fr;
  }
}
</style>
