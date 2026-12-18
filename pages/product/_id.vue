<template>
  <div class="pdp">
    <v-container class="pt-6 pb-12">
      <!-- Migas de pan -->
      <nav class="pdp-crumbs">
        <button type="button" class="pdp-back" @click="to()">
          <v-icon small>mdi-arrow-left</v-icon>
        </button>
        <NuxtLink to="/">Inicio</NuxtLink>
        <v-icon x-small>mdi-chevron-right</v-icon>
        <NuxtLink
          v-if="product.category && product.category._id"
          :to="`/category/${product.category._id}`"
          >{{ product.category.name }}</NuxtLink
        >
        <v-icon v-if="product.category && product.category._id" x-small
          >mdi-chevron-right</v-icon
        >
        <span class="pdp-crumbs__current">{{ product.name }}</span>
      </nav>

      <div v-if="!product._id" class="pdp-empty">
        <v-icon size="48" color="grey lighten-1">mdi-package-variant</v-icon>
        <p class="mt-3 mb-4">No encontramos este producto.</p>
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          nuxt
          to="/"
          >Volver al inicio</v-btn
        >
      </div>

      <v-row v-else>
        <!-- Galería -->
        <v-col cols="12" md="6">
          <div class="pdp-gallery">
            <div class="pdp-gallery__main">
              <v-img
                :key="activeImage"
                :src="optimizeImage(images[activeImage], 1200)"
                :alt="product.name"
                aspect-ratio="1"
                contain
                eager
              >
                <template #placeholder>
                  <div class="pdp-skeleton" />
                </template>
              </v-img>
              <span v-if="discountLabel" class="pdp-badge">{{
                discountLabel
              }}</span>
              <template v-if="images.length > 1">
                <button
                  type="button"
                  class="pdp-nav pdp-nav--prev"
                  aria-label="Imagen anterior"
                  @click="step(-1)"
                >
                  <v-icon>mdi-chevron-left</v-icon>
                </button>
                <button
                  type="button"
                  class="pdp-nav pdp-nav--next"
                  aria-label="Imagen siguiente"
                  @click="step(1)"
                >
                  <v-icon>mdi-chevron-right</v-icon>
                </button>
              </template>
            </div>
            <div v-if="images.length > 1" class="pdp-thumbs">
              <button
                v-for="(img, i) in images"
                :key="i"
                type="button"
                class="pdp-thumb"
                :class="{ 'is-active': i === activeImage }"
                :aria-label="`Ver imagen ${i + 1}`"
                @click="activeImage = i"
              >
                <v-img :src="optimizeImage(img, 200)" aspect-ratio="1" contain />
              </button>
            </div>
          </div>
        </v-col>

        <!-- Información y compra -->
        <v-col cols="12" md="6">
          <div class="pdp-info">
            <span class="pdp-eyebrow">
              {{ product.brand || (product.category && product.category.name) }}
            </span>
            <h1 class="pdp-title">{{ product.name }}</h1>

            <div class="pdp-price">
              <span class="pdp-price__now">${{ money(finalPrice) }}</span>
              <del v-if="oldPrice" class="pdp-price__old"
                >${{ money(oldPrice) }}</del
              >
              <span v-if="savings > 0" class="pdp-save">
                Ahorras ${{ money(savings) }}
              </span>
            </div>
            <div v-if="priceNote" class="pdp-price__note">{{ priceNote }}</div>

            <div class="pdp-stock" :class="inStock ? 'is-in' : 'is-out'">
              <span class="pdp-stock__dot" />
              <template v-if="inStock">
                Disponible
                <span v-if="product.cant <= 5" class="pdp-stock__few"
                  >· {{ product.cant === 1 ? 'Última unidad' : `Quedan ${product.cant}` }}</span
                >
              </template>
              <template v-else>Agotado</template>
            </div>

            <p v-if="product.description" class="pdp-desc">
              {{ product.description }}
            </p>

            <div class="pdp-buy">
              <div class="pdp-qty" :class="{ 'is-disabled': !inStock }">
                <button
                  type="button"
                  aria-label="Quitar uno"
                  :disabled="!inStock || quantity <= 1"
                  @click="quantity--"
                >
                  <v-icon small>mdi-minus</v-icon>
                </button>
                <span aria-live="polite">{{ quantity }}</span>
                <button
                  type="button"
                  aria-label="Agregar uno"
                  :disabled="!inStock || quantity >= maxQuantity"
                  @click="quantity++"
                >
                  <v-icon small>mdi-plus</v-icon>
                </button>
              </div>
              <v-btn
                x-large
                rounded
                depressed
                color="primary"
                class="pdp-cta text-none font-weight-bold"
                :disabled="!inStock"
                @click="addCart(product)"
              >
                <v-icon left>mdi-cart-plus</v-icon>
                Agregar al carrito
              </v-btn>
            </div>

            <div class="pdp-secondary">
              <v-btn
                large
                rounded
                depressed
                color="#25d366"
                class="white--text text-none font-weight-bold flex-grow-1"
                @click="sentToWhatsapp(product)"
              >
                <v-icon left>mdi-whatsapp</v-icon>
                Comprar por WhatsApp
              </v-btn>

              <v-menu offset-y left>
                <template #activator="{ on, attrs }">
                  <v-btn
                    large
                    rounded
                    outlined
                    color="primary"
                    class="text-none font-weight-bold"
                    v-bind="attrs"
                    v-on="on"
                  >
                    <v-icon left>mdi-share-variant</v-icon>
                    Compartir
                  </v-btn>
                </template>
                <v-list dense>
                  <v-list-item @click="shareTo('native', product)">
                    <v-icon class="mr-2">mdi-image-multiple</v-icon>
                    <v-list-item-title
                      >Con foto (apps del celular)</v-list-item-title
                    >
                  </v-list-item>
                  <v-list-item @click="shareTo('whatsapp', product)">
                    <v-icon color="green" class="mr-2">mdi-whatsapp</v-icon>
                    <v-list-item-title>WhatsApp</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="shareTo('facebook', product)">
                    <v-icon color="blue darken-2" class="mr-2"
                      >mdi-facebook</v-icon
                    >
                    <v-list-item-title>Facebook</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="shareTo('twitter', product)">
                    <v-icon color="black" class="mr-2">mdi-twitter</v-icon>
                    <v-list-item-title>X / Twitter</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="shareTo('telegram', product)">
                    <v-icon color="light-blue" class="mr-2">mdi-send</v-icon>
                    <v-list-item-title>Telegram</v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="shareTo('copy', product)">
                    <v-icon class="mr-2">mdi-content-copy</v-icon>
                    <v-list-item-title>Copiar enlace</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>

            <ul class="pdp-perks">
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
          </div>
        </v-col>
      </v-row>

      <!-- Detalles -->
      <section
        v-if="product._id && (product.include || product.specifications)"
        class="pdp-details"
      >
        <span class="pdp-eyebrow">Detalles</span>
        <h2 class="pdp-section-title">Conoce el producto</h2>
        <div class="pdp-card">
          <v-tabs v-model="tab" color="primary" class="pdp-tabs">
            <v-tab v-if="product.specifications" class="text-none font-weight-bold"
              >Especificaciones</v-tab
            >
            <v-tab v-if="product.include" class="text-none font-weight-bold"
              >Qué incluye</v-tab
            >
          </v-tabs>
          <v-tabs-items v-model="tab">
            <v-tab-item v-if="product.specifications">
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div class="pdp-rich" v-html="product.specifications"></div>
            </v-tab-item>
            <v-tab-item v-if="product.include">
              <div class="pdp-rich pdp-include">{{ product.include }}</div>
            </v-tab-item>
          </v-tabs-items>
        </div>
      </section>
    </v-container>
  </div>
</template>

<script>
import { optimizeImage } from '../../utils/cloudinary'
export default {
  async asyncData({ $axios, params, $auth }) {
    try {
      const product = await $axios.$get(`/product/getOne/${params.id}`)
      return {
        product: product.data,
      }
    } catch (error) {
      return {
        product: {},
      }
    }
  },
  data: () => ({
    activeImage: 0,
    quantity: 1,
    tab: 0,
  }),
  head() {
    return {
      title: this.product.name,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.product.description,
        },
        {
          hid: 'og:title',
          name: 'og:title',
          content: this.product.name,
        },
        {
          hid: 'og:image',
          property: 'og:image',
          content: Array.isArray(this.product.image)
            ? this.product.image[0]
            : this.product.image,
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.product.description,
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `http://megashop.click/product/${this.product.slug}`,
        },
      ],
    }
  },
  computed: {
    images() {
      const img = this.product.image
      if (Array.isArray(img)) return img.filter(Boolean)
      return img ? [img] : []
    },
    role() {
      const user = this.$auth.user
      return user && user.role ? user.role : null
    },
    // Precio que paga este usuario (misma regla que antes)
    finalPrice() {
      return this.priceReturn(this.product)
    },
    // Precio de referencia tachado, solo si hay un precio menor
    oldPrice() {
      const pvp = Number(this.product.pricePvp)
      return pvp > Number(this.finalPrice) ? pvp : null
    },
    savings() {
      return this.oldPrice ? this.oldPrice - Number(this.finalPrice) : 0
    },
    discountLabel() {
      const promo = this.product.promotion
      if (!promo || !promo.value) return ''
      return promo.typePromotion === 'percentaje'
        ? `-${promo.value}%`
        : `-$${this.money(promo.value)}`
    },
    priceNote() {
      if (this.product.promotion) return 'Precio de promoción'
      if (this.role === 'vip') return 'Precio especial VIP'
      if (this.role === 'networking') return 'Precio especial Networking'
      return 'Precio incluye IVA'
    },
    inStock() {
      return Number(this.product.cant) >= 1
    },
    // No permitir pedir más de lo que hay (contando lo que ya está en el carrito)
    maxQuantity() {
      const inCart = (this.$store.state.productsCart || []).find(
        (item) => item.productsCart && item.productsCart._id === this.product._id
      )
      const already = inCart ? inCart.quantity : 0
      return Math.max(1, Number(this.product.cant || 0) - already)
    },
  },

  methods: {
    optimizeImage,
    money(value) {
      const num = Number(value)
      if (Number.isNaN(num)) return value
      return num.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
        maximumFractionDigits: 2,
      })
    },
    step(dir) {
      const n = this.images.length
      this.activeImage = (this.activeImage + dir + n) % n
    },
    addCart(product) {
      const inCart = (this.$store.state.productsCart || []).find(
        (item) => item.productsCart && item.productsCart._id === product._id
      )
      const already = inCart ? inCart.quantity : 0
      const room = Number(product.cant || 0) - already
      if (room <= 0) {
        this.$swal({
          icon: 'info',
          title: 'Ya tienes todo el stock en tu carrito',
          text: `Solo hay ${product.cant} unidad(es) disponibles.`,
        })
        return
      }
      const qty = Math.min(this.quantity, room)
      for (let i = 0; i < qty; i++) {
        this.$store.dispatch('addProducsCart', product)
      }
      this.quantity = 1
      this.$swal({
        icon: 'success',
        title:
          qty > 1 ? `${qty} unidades agregadas al carrito` : 'Agregado al carrito',
        showCancelButton: true,
        confirmButtonText: 'Ir al carrito',
        cancelButtonText: 'Seguir comprando',
        customClass: {
          confirmButton: 'swal-cart-btn',
          cancelButton: 'swal-cart-btn',
        },
      }).then((r) => {
        if (r.isConfirmed) this.$router.push('/cart')
      })
    },
    calculatePrice(pricePvp, promotion) {
      if (promotion.typePromotion === 'percentaje') {
        return pricePvp - pricePvp * (promotion.value / 100)
      } else {
        return pricePvp - promotion.value
      }
    },
    roundPrice(price) {
      const num = Math.round(price * 100) / 100
      return num
    },

    priceReturn(product) {
      if (product.promotion != null) {
        if (product.promotion.typePromotion === 'percentaje') {
          return (
            product.pricePvp -
            product.pricePvp * (product.promotion.value / 100)
          )
        } else {
          return product.pricePvp - product.promotion.value
        }
      } else if (this.$auth.user === null) {
        return product.pricePvp
      } else if (
        this.$auth.user.role === 'cliente' ||
        this.$auth.user.role === 'administrador' ||
        this.$auth.user === false
      ) {
        return product.pricePvp
      } else if (this.$auth.user.role === 'vip') {
        return this.roundPrice(product.priceVipValue)
      } else if (this.$auth.user.role === 'networking') {
        return this.roundPrice(product.pricePartnetValue)
      }
      return product.pricePvp
    },

    sentToWhatsapp(product) {
      // string con salto de linea
      // const text = `${product.name} \n ${product.description} \n ${this.$route.fullPath}`

      const message = [
        'Hola, quiero comprarlo:',
        '',
        `*${product.name}*`,
        `*Cantidad:* ${this.quantity}`,
        `*Precio:* $${this.money(this.priceReturn(product))}`,
        `*Url:* ${window.location.origin}${this.$route.fullPath}`,
        '*Gracias.*',
      ].join('\n')

      const phoneNumber = '979606138'
      // wa.me abre la app en el celular y WhatsApp Web en la computadora
      window.open(
        `https://wa.me/593${phoneNumber}?text=${encodeURIComponent(message)}`,
        '_blank'
      )

      //  this.apilink = `http://web.whatsapp.com/send?phone=593${9685699999}&text=hola`
    },
    async shareTo(network, product) {
      const url = `${window.location.origin}${this.$route.fullPath}`
      const text = `Mira este producto: ${product.name} - ${this.priceReturn(
        product
      )}`
      // Compartir con la foto: en celular el menú nativo adjunta la imagen
      // (WhatsApp recibe foto + texto + enlace)
      if (network === 'whatsapp' || network === 'native') {
        try {
          const img = Array.isArray(product.image)
            ? product.image[0]
            : product.image
          const blob = await (await fetch(img)).blob()
          const file = new File([blob], 'producto.jpg', {
            type: blob.type || 'image/jpeg',
          })
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], text: `${text}\n${url}` })
            return
          }
        } catch (e) {
          if (e && e.name === 'AbortError') return
        }
      }
      const u = encodeURIComponent(url)
      const t = encodeURIComponent(text)
      const links = {
        whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
        twitter: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
        telegram: `https://t.me/share/url?url=${u}&text=${t}`,
      }
      if (network === 'copy') {
        try {
          await navigator.clipboard.writeText(url)
          this.$swal({ icon: 'success', title: 'Enlace copiado', timer: 1200, showConfirmButton: false })
        } catch (e) {
          window.prompt('Copia el enlace:', url)
        }
        return
      }
      window.open(links[network] || links.whatsapp, '_blank')
    },
    to() {
      this.$router.back()
    },
  },
}
</script>

<style>
.swal2-popup .swal2-styled.swal-cart-btn {
  color: #fff !important;
}
</style>

<style lang="scss" scoped>
$ink: #1c2340;
$muted: #6b7490;
$primary: #2b4ba3;
$accent: #4f7cff;
$line: #eef0f5;

.pdp {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
}

/* Migas de pan */
.pdp-crumbs {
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
.pdp-crumbs__current {
  color: $ink;
  font-weight: 600;
  max-width: 50ch;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pdp-back {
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

/* Galería */
.pdp-gallery__main {
  position: relative;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 24px 48px -32px rgba(28, 35, 64, 0.45);
}
.pdp-skeleton {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #eceff5 25%, #f6f8fc 50%, #eceff5 75%);
  background-size: 200% 100%;
  animation: pdp-shimmer 1.4s infinite;
}
@keyframes pdp-shimmer {
  to {
    background-position: -200% 0;
  }
}
.pdp-badge {
  position: absolute;
  top: 18px;
  left: 18px;
  font-size: 0.85rem;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 999px;
  color: #fff;
  background: linear-gradient(135deg, #ff5f6d, #ff3d71);
  box-shadow: 0 6px 14px -6px rgba(255, 61, 113, 0.7);
}
.pdp-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid $line;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px -10px rgba(28, 35, 64, 0.5);
  &--prev {
    left: 12px;
  }
  &--next {
    right: 12px;
  }
}
.pdp-thumbs {
  display: flex;
  gap: 10px;
  margin-top: 14px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.pdp-thumb {
  flex: none;
  width: 76px;
  padding: 6px;
  background: #fff;
  border: 2px solid $line;
  border-radius: 14px;
  transition: border-color 0.2s ease;
  &.is-active,
  &:hover {
    border-color: $primary;
  }
}

/* Información */
.pdp-info {
  padding: 4px 0 0 8px;
}
.pdp-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 6px;
}
.pdp-title {
  font-size: clamp(1.5rem, 2.6vw, 2.1rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
  margin-bottom: 18px;
}
.pdp-price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px 14px;
}
.pdp-price__now {
  font-size: clamp(2rem, 4vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $primary;
  line-height: 1;
}
.pdp-price__old {
  font-size: 1.15rem;
  color: #9aa3b8;
}
.pdp-save {
  align-self: center;
  font-size: 0.8rem;
  font-weight: 700;
  color: #16a34a;
  background: #e8f7ee;
  padding: 4px 12px;
  border-radius: 999px;
}
.pdp-price__note {
  margin-top: 6px;
  font-size: 0.8rem;
  color: $muted;
}
.pdp-stock {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  font-size: 0.88rem;
  font-weight: 600;
  &.is-in {
    color: #16a34a;
  }
  &.is-out {
    color: #dc2626;
  }
}
.pdp-stock__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.15);
}
.is-out .pdp-stock__dot {
  box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.15);
}
.pdp-stock__few {
  color: #d97706;
}
.pdp-desc {
  margin: 16px 0 0;
  font-size: 1rem;
  line-height: 1.65;
  color: #3f4763;
  white-space: pre-line;
}

/* Compra */
.pdp-buy {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 26px;
}
.pdp-qty {
  display: inline-flex;
  align-items: center;
  height: 52px;
  border: 1px solid #d8dde9;
  border-radius: 999px;
  background: #fff;
  flex: none;

  button {
    width: 46px;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    &:disabled {
      opacity: 0.35;
    }
  }
  span {
    min-width: 28px;
    text-align: center;
    font-weight: 700;
    color: $ink;
  }
  &.is-disabled {
    opacity: 0.5;
  }
}
.pdp-cta {
  flex: 1;
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.9) !important;
}
.pdp-secondary {
  display: flex;
  gap: 12px;
  margin-top: 12px;
  flex-wrap: wrap;
}
.pdp-perks {
  list-style: none;
  padding: 16px 18px !important;
  margin-top: 24px;
  display: grid;
  gap: 10px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 18px;
  font-size: 0.88rem;
  color: $ink;

  li {
    display: flex;
    align-items: center;
    gap: 10px;
  }
}

/* Detalles */
.pdp-details {
  margin-top: 48px;
}
.pdp-section-title {
  font-size: clamp(1.4rem, 2.4vw, 1.9rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  margin-bottom: 18px;
}
.pdp-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  overflow: hidden;
}
.pdp-tabs {
  border-bottom: 1px solid $line;
  padding: 0 12px;
}
.pdp-rich {
  padding: 28px 32px 32px;
  color: #3f4763;
  line-height: 1.7;
  font-size: 1rem;
  overflow-wrap: anywhere;

  ::v-deep h1,
  ::v-deep h2,
  ::v-deep h3 {
    color: $ink;
    font-weight: 800;
    letter-spacing: -0.01em;
    line-height: 1.25;
    margin: 1.2em 0 0.5em;
  }
  ::v-deep h2 {
    font-size: 1.4rem;
  }
  ::v-deep h3 {
    font-size: 1.15rem;
  }
  ::v-deep p {
    margin-bottom: 0.9em;
  }
  ::v-deep strong {
    color: $ink;
  }
  ::v-deep img {
    max-width: 100%;
    height: auto;
    border-radius: 14px;
  }
  ::v-deep ul,
  ::v-deep ol {
    margin-bottom: 1em;
  }
  /* Alineaciones que pone el editor del panel (Quill) */
  ::v-deep .ql-align-center {
    text-align: center;
  }
  ::v-deep .ql-align-right {
    text-align: right;
  }
  ::v-deep .ql-align-justify {
    text-align: justify;
  }
}
.pdp-include {
  white-space: pre-line;
}

.pdp-empty {
  text-align: center;
  color: $muted;
  padding: 64px 16px;
  border: 1px dashed #d8dde9;
  border-radius: 20px;
  background: #fff;
}

@media (max-width: 960px) {
  .pdp-info {
    padding-left: 0;
  }
}
@media (max-width: 600px) {
  .pdp-gallery__main {
    padding: 14px;
    border-radius: 18px;
  }
  .pdp-buy {
    flex-wrap: wrap;
  }
  .pdp-cta {
    flex-basis: 100%;
  }
  .pdp-secondary > * {
    flex: 1 1 100%;
  }
  .pdp-rich {
    padding: 20px;
  }
}
</style>
