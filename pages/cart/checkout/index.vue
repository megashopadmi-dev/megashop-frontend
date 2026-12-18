<template>
  <div class="co">
    <!-- El carrito vive en localStorage: se pinta solo en el navegador
         para que el HTML del servidor no choque al hidratar. -->
    <client-only>
      <v-container class="pt-6 pb-12">
        <!-- Migas de pan -->
        <nav class="co-crumbs">
          <button type="button" class="co-back" aria-label="Volver al carrito" @click="$router.push('/cart')">
            <v-icon small>mdi-arrow-left</v-icon>
          </button>
          <NuxtLink to="/">Inicio</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <NuxtLink to="/cart">Carrito</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <span class="co-crumbs__current">Datos de envío</span>
        </nav>

        <header class="co-head">
          <div>
            <span class="co-eyebrow">Finalizar compra</span>
            <h1 class="co-title">Datos de envío y pago</h1>
          </div>
          <!-- Pasos -->
          <ol class="co-steps">
            <li class="is-done">
              <span><v-icon x-small color="white">mdi-check</v-icon></span>
              Carrito
            </li>
            <li class="is-active"><span>2</span> Envío y pago</li>
            <li><span>3</span> Confirmar</li>
          </ol>
        </header>

        <!-- Carrito vacío -->
        <div v-if="!products.length" class="co-empty">
          <div class="co-empty__icon">
            <v-icon size="44" color="primary">mdi-cart-outline</v-icon>
          </div>
          <h2>Tu carrito está vacío</h2>
          <p>Agrega productos antes de continuar con el pago.</p>
          <v-btn
            x-large
            rounded
            depressed
            color="primary"
            class="co-cta text-none font-weight-bold"
            nuxt
            to="/"
          >
            <v-icon left>mdi-storefront-outline</v-icon>
            Ver productos
          </v-btn>
        </div>

        <v-row v-else>
          <v-col cols="12" md="7" lg="8">
            <!-- Aviso de sesión -->
            <div v-if="!$auth.loggedIn" class="co-login">
              <v-icon color="primary">mdi-account-circle-outline</v-icon>
              <div class="flex-grow-1">
                <b>¿Ya tienes cuenta en Megashop?</b>
                Inicia sesión para registrar tu pedido.
              </div>
              <v-btn
                rounded
                depressed
                color="primary"
                class="text-none font-weight-bold"
                nuxt
                to="/auth/login"
                >Iniciar sesión</v-btn
              >
            </div>

            <v-form ref="form" v-model="valid" lazy-validation>
              <!-- Datos personales -->
              <section class="co-card">
                <h2 class="co-card__title">
                  <span class="co-card__num">1</span> Tus datos
                </h2>
                <v-row dense>
                  <v-col cols="12">
                    <v-text-field
                      v-model="form.cedula"
                      label="Cédula o RUC"
                      :rules="cedulaRules"
                      inputmode="numeric"
                      maxlength="13"
                      prepend-inner-icon="mdi-card-account-details-outline"
                      hint="10 dígitos (cédula) o 13 dígitos (RUC)"
                      outlined
                      dense
                      @input="form.cedula = onlyDigits($event)"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.name"
                      label="Nombres"
                      :rules="nameRules"
                      maxlength="50"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.lastName"
                      label="Apellidos"
                      :rules="lastNameRules"
                      maxlength="50"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                </v-row>
              </section>

              <!-- Dirección -->
              <section class="co-card">
                <h2 class="co-card__title">
                  <span class="co-card__num">2</span> Dirección de entrega
                </h2>
                <v-row dense>
                  <v-col cols="12" sm="6">
                    <v-combobox
                      v-model="province"
                      :items="provinces"
                      label="Provincia"
                      :rules="[(v) => !!v || 'Ingrese una provincia']"
                      prepend-inner-icon="mdi-map-outline"
                      :menu-props="{ offsetY: true, maxHeight: 300 }"
                      outlined
                      dense
                    ></v-combobox>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="city"
                      label="Ciudad"
                      :rules="[(v) => !!v || 'Ingrese una ciudad']"
                      prepend-inner-icon="mdi-city-variant-outline"
                      maxlength="60"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.main_street"
                      label="Calle principal"
                      :rules="addressRules('la calle principal')"
                      maxlength="100"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.secondary_street"
                      label="Calle secundaria"
                      :rules="addressRules('la calle secundaria')"
                      maxlength="100"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.sector_or_barrio"
                      label="Sector / Barrio"
                      :rules="addressRules('el sector o barrio')"
                      maxlength="100"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.house_number_or_reference"
                      label="N.º de casa / Referencia"
                      :rules="addressRules('el número de casa o una referencia')"
                      maxlength="100"
                      outlined
                      dense
                    ></v-text-field>
                  </v-col>
                </v-row>
              </section>
            </v-form>

            <!-- Envío -->
            <section class="co-card">
              <h2 class="co-card__title">
                <span class="co-card__num">3</span> Método de envío
              </h2>
              <div class="co-options" role="radiogroup" aria-label="Método de envío">
                <button
                  v-for="opt in shippingOptions"
                  :key="opt.type"
                  type="button"
                  role="radio"
                  :aria-checked="shipping === opt.type"
                  class="co-option"
                  :class="{ 'is-selected': shipping === opt.type }"
                  @click="shipping = opt.type"
                >
                  <span class="co-option__icon">
                    <v-icon :color="shipping === opt.type ? 'primary' : '#6b7490'">{{ opt.icon }}</v-icon>
                  </span>
                  <span class="co-option__text">
                    <b>{{ opt.label }}</b>
                    <small>{{ opt.detail }}</small>
                  </span>
                  <span class="co-option__price">{{
                    opt.cost ? `$${money(opt.cost)}` : 'Gratis'
                  }}</span>
                </button>
              </div>
            </section>

            <!-- Pago -->
            <section class="co-card">
              <h2 class="co-card__title">
                <span class="co-card__num">4</span> Método de pago
              </h2>
              <div class="co-options">
                <div class="co-option is-selected" role="radio" aria-checked="true">
                  <span class="co-option__icon">
                    <v-icon color="primary">mdi-bank-transfer</v-icon>
                  </span>
                  <span class="co-option__text">
                    <b>Transferencia bancaria directa</b>
                    <small>Verás los datos bancarios al confirmar el pedido.</small>
                  </span>
                  <v-icon color="primary">mdi-check-circle</v-icon>
                </div>
              </div>
            </section>
          </v-col>

          <!-- Resumen -->
          <v-col cols="12" md="5" lg="4">
            <aside class="co-summary">
              <h2 class="co-summary__title">
                Tu pedido
                <span>{{ itemsCount }} {{ itemsCount === 1 ? 'unidad' : 'unidades' }}</span>
              </h2>

              <ul class="co-items">
                <li v-for="item in products" :key="item.productsCart._id">
                  <div class="co-items__img">
                    <v-img
                      :src="optimizeImage(imageOf(item.productsCart), 120)"
                      aspect-ratio="1"
                      contain
                    />
                    <span class="co-items__qty">{{ item.quantity }}</span>
                  </div>
                  <span class="co-items__name">{{ item.productsCart.name }}</span>
                  <span class="co-items__price">${{ money(lineTotal(item)) }}</span>
                </li>
              </ul>
              <NuxtLink to="/cart" class="co-edit">
                <v-icon x-small color="primary">mdi-pencil-outline</v-icon>
                Editar carrito
              </NuxtLink>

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
                <span>Total</span>
                <span>${{ money(grandTotal) }}</span>
              </div>

              <v-checkbox
                v-model="acceptTerms"
                color="primary"
                hide-details
                class="co-terms"
              >
                <template #label>
                  <span>
                    Acepto los
                    <NuxtLink to="/termAndConditions" target="_blank" @click.native.stop>términos y condiciones</NuxtLink>
                    y la
                    <NuxtLink to="/politics" target="_blank" @click.native.stop>política de privacidad</NuxtLink>
                    de Megashop.
                  </span>
                </template>
              </v-checkbox>

              <v-btn
                x-large
                block
                rounded
                depressed
                color="primary"
                class="co-cta text-none font-weight-bold mt-5"
                :loading="loading"
                @click="saveInfoClientAndShipment"
              >
                <v-icon left>mdi-clipboard-check-outline</v-icon>
                Revisar pedido
              </v-btn>
              <p class="co-secure">
                <v-icon x-small color="#16a34a">mdi-lock</v-icon>
                Tus datos se usan solo para procesar tu pedido.
              </p>
            </aside>
          </v-col>
        </v-row>
      </v-container>

      <!-- Barra fija en celular -->
      <div v-if="products.length" class="co-mobilebar d-md-none">
        <div>
          <span class="co-mobilebar__label">Total</span>
          <span class="co-mobilebar__value">${{ money(grandTotal) }}</span>
        </div>
        <v-btn
          large
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          :loading="loading"
          @click="saveInfoClientAndShipment"
        >
          Revisar pedido
        </v-btn>
      </div>
    </client-only>
  </div>
</template>

<script>
import { optimizeImage } from '../../../utils/cloudinary'
import { PROVINCES } from '../../../utils/provinces'

// Los códigos `type` y los costos son los que ya esperan la confirmación y el pedido
const SHIPPING_OPTIONS = [
  {
    type: 'physical',
    cost: 0,
    icon: 'mdi-storefront-outline',
    label: 'Retiro en el local',
    detail: 'Miguel Riofrío entre Bolívar y Bernardo Valdivieso, Loja',
  },
  {
    type: 'site',
    cost: 1.25,
    icon: 'mdi-moped-outline',
    label: 'Delivery en la ciudad de Loja',
    detail: 'Entrega a domicilio dentro de la ciudad',
  },
  {
    type: 'province',
    cost: 5,
    icon: 'mdi-truck-fast-outline',
    label: 'Envío provincial y nacional',
    detail: 'Provincia de Loja y resto del país',
  },
]

export default {
  data: () => ({
    provinces: PROVINCES,
    shippingOptions: SHIPPING_OPTIONS,
    nameRules: [
      (v) => !!(v && v.trim()) || 'Ingrese sus nombres',
      (v) => (v && v.length <= 50) || 'Máximo 50 caracteres',
    ],
    lastNameRules: [
      (v) => !!(v && v.trim()) || 'Ingrese sus apellidos',
      (v) => (v && v.length <= 50) || 'Máximo 50 caracteres',
    ],
    cedulaRules: [
      (v) => !!v || 'Ingrese su cédula o RUC',
      (v) =>
        /^(\d{10}|\d{13})$/.test(v || '') ||
        'Debe tener 10 dígitos (cédula) o 13 (RUC)',
    ],
    form: {
      cedula: '',
      name: '',
      lastName: '',
      main_street: '',
      secondary_street: '',
      sector_or_barrio: '',
      house_number_or_reference: '',
    },
    province: '',
    city: '',
    shipping: 'physical',
    radioTypePayment: 'transfer',
    acceptTerms: false,
    valid: true,
    loading: false,
  }),
  head() {
    return { title: 'Datos de envío y pago' }
  },
  computed: {
    products() {
      return this.$store.getters.getProductCart || []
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
    shippingCost() {
      const opt = this.shippingOptions.find((o) => o.type === this.shipping)
      return opt ? opt.cost : 0
    },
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
    this.calculatePrice()
    this.addInfo()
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
    onlyDigits(value) {
      return String(value || '').replace(/\D/g, '').slice(0, 13)
    },
    addressRules(what) {
      return [
        (v) => !!(v && v.trim()) || `Ingrese ${what}`,
        (v) => (v && v.length <= 100) || 'Máximo 100 caracteres',
      ]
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
    // Rellena con lo que ya escribió (al volver desde confirmar) o con su cuenta
    addInfo() {
      const saved = this.$store.getters.getInfoUserPayment || {}
      Object.keys(this.form).forEach((key) => {
        if (saved[key]) this.form[key] = saved[key]
      })
      if (saved.province) this.province = saved.province
      if (saved.city) this.city = saved.city
      const envio = this.$store.getters.getInfoEnvio || {}
      if (this.shippingOptions.some((o) => o.type === envio.tipoEnvio)) {
        this.shipping = envio.tipoEnvio
      }
      if (this.$auth.loggedIn && this.$auth.user) {
        if (!this.form.name) this.form.name = this.$auth.user.name || ''
        if (!this.form.lastName)
          this.form.lastName = this.$auth.user.lastName || ''
      }
    },
    calculatePrice() {
      this.$store.dispatch('total')
    },
    async saveInfoClientAndShipment() {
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
      if (!this.$refs.form.validate()) {
        this.$swal({
          icon: 'warning',
          title: 'Completa tus datos',
          text: 'Revisa los campos marcados en rojo.',
          confirmButtonColor: '#2b4ba3',
        })
        this.$nextTick(() => {
          const el = this.$el.querySelector('.error--text')
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
        return
      }
      if (!this.acceptTerms) {
        this.$swal({
          icon: 'info',
          title: 'Acepta los términos',
          text: 'Para continuar debes aceptar los términos y condiciones y la política de privacidad.',
          confirmButtonColor: '#2b4ba3',
        })
        return
      }
      this.loading = true
      try {
        this.$store.dispatch('addInfoPayment', {
          cedula: this.form.cedula,
          name: this.form.name.trim(),
          lastName: this.form.lastName.trim(),
          province: (this.province || '').trim(),
          city: this.city.trim(),
          main_street: this.form.main_street.trim(),
          secondary_street: this.form.secondary_street.trim(),
          sector_or_barrio: this.form.sector_or_barrio.trim(),
          house_number_or_reference: this.form.house_number_or_reference.trim(),
          // datos de envío
          tipoEnvio: this.shipping,
          costoEnvio: this.shippingCost,
          // datos de pago
          tipoPago: this.radioTypePayment,
        })

        const checkProducts = await this.$axios.$post(`/order/checkStock/`, {
          products: this.products.map((item) => ({
            _id: item.productsCart._id,
            quantity: item.quantity,
          })),
        })

        if (checkProducts.productsNoStock.length > 0) {
          const names = checkProducts.productsNoStock
            .map((p) => p.name)
            .join(', ')
          const result = await this.$swal({
            icon: 'warning',
            title: 'Sin stock suficiente',
            text: `${names}. Quita el producto o reduce la cantidad para continuar.`,
            showCancelButton: true,
            confirmButtonColor: '#2b4ba3',
            confirmButtonText: 'Ir al carrito',
            cancelButtonText: 'Cerrar',
          })
          if (result.isConfirmed) this.$router.push('/cart')
        } else {
          this.$router.push('/cart/confirm')
        }
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No pudimos continuar',
          text: 'Por favor inténtalo de nuevo.',
        })
      } finally {
        this.loading = false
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

@media (max-width: 600px) {
  .co-card {
    padding: 18px 14px 6px;
  }
  .co-steps li:not(:last-child)::after {
    width: 12px;
  }
}
</style>
