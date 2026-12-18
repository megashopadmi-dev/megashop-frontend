<template>
  <div class="cart">
    <!-- El carrito vive en localStorage: se pinta solo en el navegador
         para que el HTML del servidor no choque al hidratar. -->
    <client-only>
      <v-container class="pt-6 pb-12">
        <!-- Migas de pan -->
        <nav class="cart-crumbs">
          <button type="button" class="cart-back" aria-label="Volver" @click="$router.back()">
            <v-icon small>mdi-arrow-left</v-icon>
          </button>
          <NuxtLink to="/">Inicio</NuxtLink>
          <v-icon x-small>mdi-chevron-right</v-icon>
          <span class="cart-crumbs__current">Carrito</span>
        </nav>

        <header class="cart-head">
          <div>
            <span class="cart-eyebrow">Tu compra</span>
            <h1 class="cart-title">Carrito de compras</h1>
            <p v-if="products.length" class="cart-sub">
              {{ itemsCount }} {{ itemsCount === 1 ? 'unidad' : 'unidades' }} ·
              {{ products.length }}
              {{ products.length === 1 ? 'producto' : 'productos' }}
            </p>
          </div>
          <v-btn
            v-if="products.length"
            text
            rounded
            color="error"
            class="text-none font-weight-bold"
            @click="emptyCart"
          >
            <v-icon left small>mdi-trash-can-outline</v-icon>
            Vaciar carrito
          </v-btn>
        </header>

        <!-- Carrito vacío -->
        <div v-if="!products.length" class="cart-empty">
          <div class="cart-empty__icon">
            <v-icon size="44" color="primary">mdi-cart-outline</v-icon>
          </div>
          <h2>Tu carrito está vacío</h2>
          <p>Explora nuestros productos y agrega tus favoritos.</p>
          <v-btn
            x-large
            rounded
            depressed
            color="primary"
            class="cart-cta text-none font-weight-bold"
            nuxt
            to="/"
          >
            <v-icon left>mdi-storefront-outline</v-icon>
            Ver productos
          </v-btn>
        </div>

        <v-row v-else>
          <!-- Productos -->
          <v-col cols="12" md="8">
            <transition-group name="cart-list" tag="ul" class="cart-list">
              <li
                v-for="item in products"
                :key="item.productsCart._id"
                class="cart-item"
              >
                <NuxtLink
                  :to="`/product/${item.productsCart._id}`"
                  class="cart-item__img"
                >
                  <v-img
                    :src="optimizeImage(imageOf(item.productsCart), 240)"
                    :alt="item.productsCart.name"
                    aspect-ratio="1"
                    contain
                  >
                    <template #placeholder>
                      <div class="cart-skeleton" />
                    </template>
                  </v-img>
                </NuxtLink>

                <div class="cart-item__body">
                  <div class="cart-item__top">
                    <div class="cart-item__info">
                      <span
                        v-if="item.productsCart.brand"
                        class="cart-item__brand"
                        >{{ item.productsCart.brand }}</span
                      >
                      <NuxtLink
                        :to="`/product/${item.productsCart._id}`"
                        class="cart-item__name"
                        >{{ item.productsCart.name }}</NuxtLink
                      >
                      <span class="cart-item__unit">
                        ${{ money(unitPrice(item.productsCart)) }} c/u
                      </span>
                    </div>
                    <button
                      type="button"
                      class="cart-item__remove"
                      aria-label="Eliminar producto"
                      @click="deleteProductCart(item)"
                    >
                      <v-icon small>mdi-close</v-icon>
                    </button>
                  </div>

                  <div class="cart-item__bottom">
                    <div class="cart-qty">
                      <button
                        type="button"
                        :aria-label="item.quantity > 1 ? 'Quitar uno' : 'Eliminar producto'"
                        @click="decrementItem(item)"
                      >
                        <v-icon small>{{
                          item.quantity > 1 ? 'mdi-minus' : 'mdi-trash-can-outline'
                        }}</v-icon>
                      </button>
                      <span aria-live="polite">{{ item.quantity }}</span>
                      <button
                        type="button"
                        aria-label="Agregar uno"
                        :disabled="atStockLimit(item)"
                        @click="addItem(item)"
                      >
                        <v-icon small>mdi-plus</v-icon>
                      </button>
                    </div>
                    <span class="cart-item__total">
                      ${{ money(lineTotal(item)) }}
                    </span>
                  </div>
                  <span v-if="atStockLimit(item)" class="cart-item__limit">
                    Máximo disponible: {{ item.productsCart.cant }}
                  </span>
                </div>
              </li>
            </transition-group>

            <NuxtLink to="/" class="cart-continue">
              <v-icon small color="primary">mdi-arrow-left</v-icon>
              Seguir comprando
            </NuxtLink>
          </v-col>

          <!-- Resumen -->
          <v-col cols="12" md="4">
            <aside class="cart-summary">
              <h2 class="cart-summary__title">Resumen de la orden</h2>

              <div class="cart-summary__row">
                <span>Subtotal</span>
                <span>${{ money(subTotal) }}</span>
              </div>
              <div class="cart-summary__row">
                <span>IVA (15%)</span>
                <span>${{ money(iva) }}</span>
              </div>
              <div class="cart-summary__row is-muted">
                <span>Envío</span>
                <span>Se calcula en el pago</span>
              </div>

              <div class="cart-summary__total">
                <span>Total</span>
                <span>${{ money(total) }}</span>
              </div>
              <div v-if="priceNote" class="cart-summary__note">
                {{ priceNote }}
              </div>

              <v-btn
                x-large
                block
                rounded
                depressed
                color="primary"
                class="cart-cta text-none font-weight-bold mt-5"
                nuxt
                to="/cart/checkout"
              >
                <v-icon left>mdi-lock-outline</v-icon>
                Continuar al pago
              </v-btn>

              <ul class="cart-perks">
                <li>
                  <v-icon small color="primary">mdi-truck-fast-outline</v-icon>
                  Envíos a todo el país
                </li>
                <li>
                  <v-icon small color="primary">mdi-shield-check-outline</v-icon>
                  Compra segura
                </li>
                <li>
                  <v-icon small color="primary">mdi-headset</v-icon>
                  Te asesoramos por WhatsApp
                </li>
              </ul>
            </aside>
          </v-col>
        </v-row>
      </v-container>

      <!-- Barra fija de pago en celular -->
      <div v-if="products.length" class="cart-mobilebar d-md-none">
        <div>
          <span class="cart-mobilebar__label">Total</span>
          <span class="cart-mobilebar__value">${{ money(total) }}</span>
        </div>
        <v-btn
          large
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          nuxt
          to="/cart/checkout"
        >
          Continuar al pago
        </v-btn>
      </div>
    </client-only>
  </div>
</template>

<script>
import { optimizeImage } from '../../utils/cloudinary'
export default {
  head() {
    return { title: 'Carrito de compras' }
  },

  computed: {
    products() {
      return this.$store.getters.getProductCart
    },
    total() {
      return this.$store.getters.getTotal
    },
    subTotal() {
      return this.$store.getters.getSubTotal
    },
    iva() {
      return this.$store.getters.getTotalIva
    },
    role() {
      const user = this.$auth.user
      return user && user.role ? user.role : null
    },
    itemsCount() {
      return this.products.reduce((sum, item) => sum + item.quantity, 0)
    },
    priceNote() {
      if (this.role === 'vip') return 'Precios especiales VIP aplicados'
      if (this.role === 'networking')
        return 'Precios especiales Networking aplicados'
      return 'Los precios incluyen IVA'
    },
  },
  created() {
    this.calculatePrice()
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
    atStockLimit(item) {
      const cant = Number(item.productsCart.cant)
      return !Number.isNaN(cant) && cant > 0 && item.quantity >= cant
    },
    decrementItem(item) {
      if (item.quantity <= 1) {
        this.deleteProductCart(item)
        return
      }
      this.$store.dispatch('decrement', item)
      this.calculatePrice()
    },
    addItem(item) {
      if (this.atStockLimit(item)) return
      this.$store.dispatch('addItem', item)
      this.calculatePrice()
    },
    calculatePrice() {
      this.$store.dispatch('total')
    },
    deleteProductCart(item) {
      this.$swal({
        title: '¿Quitar este producto?',
        text: item.productsCart.name,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#2b4ba3',
        confirmButtonText: 'Sí, quitar',
        cancelButtonText: 'Cancelar',
      }).then((result) => {
        if (result.isConfirmed) {
          this.$store.dispatch('deleteProductCart', item)
          this.calculatePrice()
        }
      })
    },
    emptyCart() {
      this.$swal({
        title: '¿Vaciar el carrito?',
        text: 'Se quitarán todos los productos.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Sí, vaciar',
        cancelButtonText: 'Cancelar',
      }).then((result) => {
        if (result.isConfirmed) {
          this.$store.dispatch('deleteCart')
        }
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

.cart {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}

/* Migas de pan */
.cart-crumbs {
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
.cart-crumbs__current {
  color: $ink;
  font-weight: 600;
}
.cart-back {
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
.cart-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}
.cart-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 6px;
}
.cart-title {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
}
.cart-sub {
  margin: 6px 0 0;
  font-size: 0.9rem;
  color: $muted;
}

/* Vacío */
.cart-empty {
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
.cart-empty__icon {
  width: 88px;
  height: 88px;
  margin: 0 auto;
  border-radius: 50%;
  background: #eef2fd;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Lista */
.cart-list {
  list-style: none;
  padding: 0 !important;
  display: grid;
  gap: 14px;
}
.cart-item {
  display: flex;
  gap: 18px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.cart-item__img {
  flex: none;
  width: 112px;
  height: 112px;
  padding: 8px;
  border-radius: 14px;
  background: #f7f8fc;
  border: 1px solid $line;
  overflow: hidden;
}
.cart-skeleton {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #eceff5 25%, #f6f8fc 50%, #eceff5 75%);
  background-size: 200% 100%;
  animation: cart-shimmer 1.4s infinite;
}
@keyframes cart-shimmer {
  to {
    background-position: -200% 0;
  }
}
.cart-item__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}
.cart-item__top {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.cart-item__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.cart-item__brand {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $accent;
}
.cart-item__name {
  font-size: 1.02rem;
  font-weight: 700;
  color: $ink;
  text-decoration: none;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  &:hover {
    color: $primary;
  }
}
.cart-item__unit {
  margin-top: 4px;
  font-size: 0.85rem;
  color: $muted;
}
.cart-item__remove {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $muted;
  transition: background 0.2s ease;
  &:hover {
    background: #fdecec;
    .v-icon {
      color: #dc2626 !important;
    }
  }
}
.cart-item__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.cart-item__total {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: $primary;
}
.cart-item__limit {
  font-size: 0.78rem;
  font-weight: 600;
  color: #d97706;
}
.cart-qty {
  display: inline-flex;
  align-items: center;
  height: 40px;
  border: 1px solid #d8dde9;
  border-radius: 999px;
  background: #fff;

  button {
    width: 38px;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    &:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
  }
  span {
    min-width: 26px;
    text-align: center;
    font-weight: 700;
    color: $ink;
  }
}
.cart-continue {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 18px;
  font-weight: 700;
  font-size: 0.9rem;
  color: $primary;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

/* Animación de la lista */
.cart-list-leave-active {
  transition: all 0.25s ease;
}
.cart-list-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

/* Resumen */
.cart-summary {
  position: sticky;
  top: 88px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 24px 48px -32px rgba(28, 35, 64, 0.45);
}
.cart-summary__title {
  font-size: 1.15rem;
  font-weight: 800;
  color: $ink;
  margin-bottom: 16px;
}
.cart-summary__row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  font-size: 0.95rem;
  color: #3f4763;
  &.is-muted span:last-child {
    color: $muted;
    font-size: 0.85rem;
  }
}
.cart-summary__total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 10px;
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
.cart-summary__note {
  margin-top: 4px;
  font-size: 0.8rem;
  color: $muted;
  text-align: right;
}
.cart-cta {
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.9) !important;
}
.cart-perks {
  list-style: none;
  padding: 16px 0 0 !important;
  margin-top: 20px;
  border-top: 1px solid $line;
  display: grid;
  gap: 10px;
  font-size: 0.86rem;
  color: $ink;

  li {
    display: flex;
    align-items: center;
    gap: 10px;
  }
}

/* Barra fija en celular */
.cart-mobilebar {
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
.cart-mobilebar__label {
  font-size: 0.75rem;
  color: $muted;
}
.cart-mobilebar__value {
  font-size: 1.35rem;
  font-weight: 800;
  color: $primary;
  line-height: 1.1;
}

@media (max-width: 600px) {
  .cart-item {
    gap: 12px;
    padding: 12px;
  }
  .cart-item__img {
    width: 84px;
    height: 84px;
  }
  .cart-item__name {
    font-size: 0.95rem;
  }
  .cart-item__total {
    font-size: 1.1rem;
  }
}
</style>
