<template>
  <v-container>
    <div class="row mt-2">
      <div class="col-md-5 col-sm-5 col-xs-12">
        <v-img height="400" contain :src="burned.image" />
      </div>
      <div class="col-md-7 col-sm-7 col-xs-12">
        <div class="pl-6">
          <v-row>
            <div class="display-1 mb-0">{{ burned.name }}</div>
          </v-row>
          <v-row>
            <div class="display-2 font-weight-light pt-3">
              ${{ burned.price }}
            </div>
          </v-row>
          <v-row
            ><p class="subtitle-1">
              {{ burned.description }}
            </p></v-row
          >

          <v-row>
            <p class="">Estado Fisico:</p>
            <p>{{ burned.stateFisico }}/10</p>
          </v-row>
          <v-row>
            <p class="">Estado Funcional:</p>
            <p>{{ burned.stateFunctional }}/10;</p>
          </v-row>
          <v-row>
            <p class="">Tiempo de Uso</p>
            <p>{{ burned.usageTime }}</p>
          </v-row>

          <p class="title">CANTIDAD</p>

          <v-text-field
            outlined
            style="width: 70px"
            :value="1"
            dense
            primary
          ></v-text-field>

          <v-btn
            class="ml-4"
            color="success"
            depressed
            @click="sentToWhatsapp(burned)"
            ><v-icon class="pr-1">mdi-whatsapp</v-icon>Comprar por
            Whatsapp</v-btn
          >
        </div>
      </div>
    </div>
    <div class="row">
      <div class="col-sm-12 col-xs-12 col-md-12">
        <v-tabs>
          <v-tab>INCLUYE</v-tab>

          <v-tab-item>
            <p class="pt-10 subtitle-1 font-weight-thin">
              {{ burned.include }}
            </p>
          </v-tab-item>
        </v-tabs>
      </div>
    </div>
  </v-container>
</template>

<script>
export default {
  async asyncData({ params, $axios }) {
    try {
      const burned = await $axios.$get(`/burned/getOne/${params.id}`)
      return {
        burned: burned.data,
      }
    } catch (error) {
      return {
        burned: {},
      }
    }
  },

  methods: {
    sentToWhatsapp(product) {
      // string con salto de linea
      // const text = `${product.name} \n ${product.description} \n ${this.$route.fullPath}`

      const productSend = `Hola quiero comprarlo%0A %0A*${product.name}* %0A*Precio:* ${product.price} %0A*Url:* ${this.$config.baseURL}${this.$route.fullPath} %0A%0A*Gracias.*`

      const phoneNumber = '979606138'

      window.open(
        `https://web.whatsapp.com/send?phone=593${phoneNumber}&text=${productSend}`
      )

      //  this.apilink = `http://web.whatsapp.com/send?phone=593${9685699999}&text=hola`
    },
  },
}
</script>
