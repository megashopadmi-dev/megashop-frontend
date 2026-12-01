<template>
  <v-container>
    <v-btn
      depressed
      color="light-blue"
      dark
      class="text-capitalize"
      nuxt
      @click="to()"
    >
      <v-icon left> mdi-arrow-left </v-icon>
      <h1></h1>
    </v-btn>
    <div class="row mt-2">
      <div class="col-md-5 col-sm-5 col-xs-12">
        <v-carousel height="400">
          <v-carousel-item v-for="(image, i) in product.image" :key="i">
            <v-img contain :src="image"></v-img
          ></v-carousel-item>
        </v-carousel>
      </div>
      <div class="col-md-7 col-sm-7 col-xs-12">
        <div class="pl-6">
          <p class="display-1 mb-0">{{ product.name }}</p>

          <v-card-actions class="pa-0">
            <div v-if="product.promotion != null">
              <p class="display-2 font-weight-light pt-3">
                ${{ calculatePrice(product.pricePvp, product.promotion) }}

                <del style="" class="headline font-weight-thin"
                  >${{ product.pricePvp }}</del
                >

                <v-chip class="ma-2" color="orange" label text-color="white">
                  Promoción
                </v-chip>
              </p>
            </div>

            <div v-else-if="$auth.user === null">
              <p class="headline font-weight-light pt-3">
                ${{ product.pricePvp }}
              </p>
            </div>

            <div
              v-else-if="
                $auth.user === false ||
                $auth.user.role === 'admin' ||
                $auth.user.role === 'cliente'
              "
            >
              <p class="headline font-weight-light pt-3">
                ${{ product.pricePvp }}
              </p>
            </div>
            <div v-else-if="$auth.user.role === 'vip'">
              <p class="headline font-weight-light pt-3">
                $ {{ roundPrice(product.priceVipValue) }}

                <strike class="subtitle-1"> ${{ product.pricePvp }} </strike>
              </p>
            </div>
            <div v-else-if="$auth.user.role === 'networking'">
              <p class="headline font-weight-light pt-3">
                $ {{ roundPrice(product.pricePartnetValue) }}

                <strike class="subtitle-1"> ${{ product.pricePvp }} </strike>
              </p>
            </div>
            <v-spacer></v-spacer>
            <!-- <v-rating
              v-model="rating"
              class=""
              background-color="warning lighten-3"
              color="warning"
              dense
            ></v-rating> 
            <span class="body-2 font-weight-thin"> 25 REVIEWS</span> -->
          </v-card-actions>
          <p class="headline font-weight-light">
            {{ product.description }}
          </p>

          <p class="title">CANTIDAD</p>

          <v-text-field
            outlined
            style="width: 70px"
            :value="1"
            dense
            primary
          ></v-text-field>
          <!--  <v-btn class="primary white--text" outlined tile dense
            ><v-icon class="pr-1">mdi-cart</v-icon>Agregar a Carrito</v-btn
          > -->
          <v-btn
            class="ml-4"
            color="success"
            depressed
            target="_blank"
            @click="sentToWhatsapp(product)"
            ><v-icon class="pr-1">mdi-whatsapp</v-icon>Comprar por
            Whatsapp</v-btn
          >

          <v-menu offset-y>
            <template #activator="{ on, attrs }">
              <v-btn
                class="ml-2"
                color="primary"
                outlined
                depressed
                v-bind="attrs"
                v-on="on"
                ><v-icon class="pr-1">mdi-share-variant</v-icon>Compartir</v-btn
              >
            </template>
            <v-list dense>
              <v-list-item @click="shareTo('native', product)">
                <v-icon class="mr-2">mdi-image-multiple</v-icon>
                <v-list-item-title>Con foto (apps del celular)</v-list-item-title>
              </v-list-item>
              <v-list-item @click="shareTo('whatsapp', product)">
                <v-icon color="green" class="mr-2">mdi-whatsapp</v-icon>
                <v-list-item-title>WhatsApp</v-list-item-title>
              </v-list-item>
              <v-list-item @click="shareTo('facebook', product)">
                <v-icon color="blue darken-2" class="mr-2">mdi-facebook</v-icon>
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

          <v-btn
            text
            color="primary"
            :disabled="product.cant >= 1 ? false : true"
            @click="addCart(product)"
          >
            Agregar Carrito
          </v-btn>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-sm-12 col-xs-12 col-md-12">
        <v-tabs>
          <v-tab>INCLUYE</v-tab>
          <v-tab>ESPECIFICACIONES</v-tab>
          <v-tab-item>
            <p class="pt-10 subtitle-1 font-weight-thin">
              {{ product.include }}
            </p>
          </v-tab-item>
          <v-tab-item>
            <p
              class="pt-10 subtitle-1 font-weight-thin"
              v-html="product.specifications"
            ></p>
          </v-tab-item>
        </v-tabs>
      </div>
    </div>
  </v-container>
</template>

<script>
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
    rating: 4.5,
    aux: '',
    products: [],
    item: 5,
    apilink: '',
    items: [
      {
        avatar: 'https://cdn.vuetifyjs.com/images/lists/1.jpg',
        title: 'Lorem ipsum dolor?',
        subtitle:
          "<span class='text--primary'>Ali Connors</span> &mdash; Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Nisl tincidunt eget nullam non. Tincidunt arcu non sodales neque sodales ut etiam. Lectus arcu bibendum at varius vel pharetra. Morbi tristique senectus et netus et malesuada.\n" +
          '\n',
      },
      {
        avatar: 'https://cdn.vuetifyjs.com/images/lists/2.jpg',
        title:
          'Lorem ipsum dolor <span class="grey--text text--lighten-1">4</span>',
        subtitle:
          "<span class='text--primary'>to Alex, Scott, Jennifer</span> &mdash; Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore",
      },
      {
        avatar: 'https://cdn.vuetifyjs.com/images/lists/3.jpg',
        title: 'Lorem ipsum dolor',
        subtitle:
          "<span class='text--primary'>Sandra Adams</span> &mdash; Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      },
      {
        avatar: 'https://cdn.vuetifyjs.com/images/lists/4.jpg',
        title: 'Lorem ipsum dolor',
        subtitle: '',
      },
      {
        avatar: 'https://cdn.vuetifyjs.com/images/lists/5.jpg',
        title: 'Lorem ipsum dolor',
        subtitle:
          "<span class='text--primary'>Britta Holt</span> &mdash; Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      },
    ],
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

  methods: {
    addCart(product) {
      this.$store.dispatch('addProducsCart', product)
      this.$swal({
        icon: 'success',
        title: 'Agregado al carrito',
        showCancelButton: true,
        confirmButtonText: 'Ir al carrito',
        cancelButtonText: 'Seguir comprando',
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
        return product.priceVipValue
      } else if (this.$auth.user.role === 'networking') {
        return product.pricePartnetValue
      }
    },

    sentToWhatsapp(product) {
      // string con salto de linea
      // const text = `${product.name} \n ${product.description} \n ${this.$route.fullPath}`

      const productSend = `Hola quiero comprarlo %0A %0A*${
        product.name
      }*%0A*Precio:* ${this.priceReturn(product)} %0A*Url:* ${
        this.$config.baseURL
      }${this.$route.fullPath}%0A*Gracias.*`

      const phoneNumber = '979606138'
      window.open(
        `https://web.whatsapp.com/send?phone=593${phoneNumber}&text=${productSend}`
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
.captcha {
  font-size: 40px !important;
}
</style>
