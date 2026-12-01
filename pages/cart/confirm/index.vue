<template>
  <v-container>
    <v-toolbar color="primary" dark dense flat>
      <v-toolbar-title class="h5 ml-2"
        >Detalle de Orden de Pago</v-toolbar-title
      >
    </v-toolbar>

    <v-row>
      <v-col cols="12" md="6" class="mt-4">
        <v-row>
          <v-col cols="12" md="12">
            <v-text-field
              v-model="informationPayment.cedula"
              label="Cedula o Ruc"
              rounded
              outlined
              type="number"
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="6" class="mt-n10">
            <v-text-field
              v-model="informationPayment.name"
              label="Nombre"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="12" md="6" class="mt-n10">
            <v-text-field
              v-model="informationPayment.lastName"
              label="Apellido"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="6" md="6" class="mt-n10">
            <v-text-field
              v-model="informationPayment.province"
              label="Provincia"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="6" md="6" class="mt-n10">
            <v-text-field
              v-model="informationPayment.city"
              label="Ciudad"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="6" md="12" class="mt-n10">
            <v-text-field
              v-model="informationPayment.main_street"
              label="Calle principal"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="6" md="12" class="mt-n10">
            <v-text-field
              v-model="informationPayment.secondary_street"
              label="Calle Secundaria"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="6" md="12" class="mt-n10">
            <v-text-field
              v-model="informationPayment.sector_or_barrio"
              label="Sector / Barrio"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
          <v-col cols="6" md="12" class="mt-n10">
            <v-text-field
              v-model="informationPayment.house_number_or_reference"
              label="Numero de Casa  / Referencia"
              rounded
              outlined
              dense
              readonly
            ></v-text-field>
          </v-col>
        </v-row>
      </v-col>
      <v-col cols="12" md="6" class="mt-2">
        <v-container class="blue-grey lighten-5">
          <h3>Su Pedido</h3>

          <!-- Data Products -->
          <v-data-table
            :headers="headers"
            :items="$store.getters.getProductCart"
            class="elevation-1"
            hide-default-footer
            disable-pagination
          >
            <template #[`item.name`]="{ item }">
              <span> {{ item.productsCart.name }}</span>
            </template>

            <template #[`item.pricePvp`]="{ item }">
              <div v-if="$auth.user">
                <span v-if="$auth.user.role === 'networking'">
                  $ {{ item.productsCart.pricePartnetValue.toFixed(2) }}</span
                >
                <span
                  v-if="
                    $auth.user.role === 'cliente' ||
                    $auth.user.role === 'distribuidor' ||
                    $auth.user.role === 'administrador' ||
                    !$auth.user
                  "
                >
                  $ {{ item.productsCart.pricePvp.toFixed(2) }}</span
                >
                <span v-if="$auth.user.role === 'vip'">
                  $ {{ item.productsCart.priceVipValue.toFixed(2) }}</span
                >
              </div>
              <div v-else>
                <span> $ {{ item.productsCart.pricePvp.toFixed(2) }}</span>
              </div>
            </template>
            <template #[`item.quantity`]="{ item }">
              <span> {{ item.quantity }}</span>
            </template>
            <template #[`item.valorFinal`]="{ item }">
              <div v-if="$auth.user">
                <span v-if="$auth.user.role === 'networking'">
                  $
                  {{
                    (
                      item.productsCart.pricePartnetValue * item.quantity
                    ).toFixed(2)
                  }}</span
                >
                <span
                  v-if="
                    $auth.user.role === 'cliente' ||
                    $auth.user.role === 'distribuidor' ||
                    $auth.user.role === 'administrador' ||
                    !$auth.user
                  "
                >
                  $
                  {{
                    (item.productsCart.pricePvp * item.quantity).toFixed(2)
                  }}</span
                >
                <span v-if="$auth.user.role === 'vip'">
                  $
                  {{
                    (item.productsCart.priceVipValue * item.quantity).toFixed(2)
                  }}</span
                >
              </div>
              <div v-else>
                <span>
                  $
                  {{
                    (item.productsCart.pricePvp * item.quantity).toFixed(2)
                  }}</span
                >
              </div>
            </template>
          </v-data-table>

          <!-- Type Delivery  -->
          <v-card class="pa-2 my-2">
            <h4>Tipo de Envio Seleccionado</h4>
            <p>{{ getTypeDelivery(infoEnvio.tipoEnvio) }}</p>
          </v-card>

          <!-- Detail order -->
          <v-card class="pa-4">
            <div class="d-flex justify-space-between">
              <h4>Sub total</h4>
              <span> ${{ $store.getters.getSubTotal }} </span>
            </div>
            <v-divider></v-divider>
            <div class="d-flex justify-space-between">
              <h4>Total Iva</h4>
              <span> ${{ $store.getters.getTotalIva }} </span>
            </div>
            <v-divider></v-divider>
            <div class="d-flex justify-space-between">
              <h4>Costo de Envio</h4>
              <span> $ {{ infoEnvio.costoEnvio }}</span>
            </div>
            <v-divider></v-divider>
            <div class="d-flex justify-space-between">
              <h4>Total a pagar</h4>
              <b>$ {{ $store.getters.getTotal }}</b>
            </div>
          </v-card>
          <v-divider></v-divider>
          <v-col>
            <div>
              <h4>
                Método de pago seleccionado:
                {{ getTypePayment(infoTypePayment) }}
              </h4>
            </div>
          </v-col>

          <div v-if="infoTypePayment === 'transfer'" class="text-justify">
            <div class="d-flex flex-column">
              <span>
                Realiza tu pago directamente en nuestra cuenta bancaria: Gema
                Andrea Garcia Mera 1313587550001 Produbanco Nro de cuenta:
                12125119191 Tipo de cuenta: Ahorros Tu pedido no se procesará
                hasta que se haya recibido el importe en nuestra cuenta. Una vez
                realizado el pedido sube el comprobante de pago en la
                plataforma.
              </span>
              <v-btn
                :loading="loadingSendOrder"
                rounded
                color="primary"
                class="my-2"
                dark
                @click="createOrder()"
              >
                Realizar el Pedido
              </v-btn>
            </div>
          </div>

          <v-col v-else cols="12" class="pt-2">
            <div>
              <span>
                Realiza tu pago en línea de manera segura, fácil y rápida.
              </span>
              <div id="pp-button"></div>
            </div>
          </v-col>

          <!--  <v-btn
            class="my-2"
            depressed
            color="primary"
            @click="createOrderPayPhone()"
            >Test order</v-btn
          > -->
        </v-container>
      </v-col>
    </v-row>
  </v-container>
</template>
<script>
export default {
  data: () => ({
    headers: [
      {
        text: 'Nombre del Producto',
        align: 'start',
        value: 'name',
      },
      { text: 'Valor unitario', value: 'pricePvp' },
      { text: 'Cntd', value: 'quantity' },
      { text: 'Valor Final', value: 'valorFinal' },
    ],
    products: [],
    loadingSendOrder: false,
  }),
  head() {
    return {
      title: 'Payment',
      script: [
        {
          hid: 'payphone',
          src: 'https://pay.payphonetodoesposible.com/api/button/js?appId=f5lRdOb5lU6WATgxImyVdQ',
          defer: true,
          body: true,
          // Changed after script load
          callback: () => {
            if (this.infoTypePayment !== 'transfer') {
              this.payment()
            } else {
              console.log('cargar transferencia')
            }
          },
        },
      ],
    }
  },
  computed: {
    informationPayment() {
      return this.$store.getters.getInfoUserPayment
    },
    infoTypePayment() {
      return this.$store.getters.getInfoTypePayment
    },
    infoEnvio() {
      return this.$store.getters.getInfoEnvio
    },
  },
  created() {
    this.calculatePrice()
  },

  methods: {
    getFecha() {
      const aux = Date.now()
      const date = new Date(aux)
      const dd_mm_yyyy = date.toLocaleDateString()
      const yyyy_mm_dd = dd_mm_yyyy.replace(/(\d+)\/(\d+)\/(\d+)/g, '$3-$2-$1')
      return yyyy_mm_dd
    },
    getProducts() {
      let aux = ''
      let qntt = ''
      for (let i = 0; i < this.$store.getters.getProductCart.length; i++) {
        aux = this.$store.getters.getProductCart[i].productsCart._id
        qntt = this.$store.getters.getProductCart[i].quantity

        const productsCart = {
          _id: aux,
          quantity: qntt,
        }
        this.products.push(productsCart)
      }

      return this.products
    },

    getQuantity() {
      let quantity = 0
      for (let i = 0; i < this.$store.getters.getProductCart.length; i++) {
        quantity += this.$store.getters.getProductCart[i].quantity
      }

      return quantity
    },

    async createOrder() {
      if (!this.$auth.loggedIn) {
        this.$swal({
          title:
            'Por favor inicie sesión para continuar con el registro de su orden',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Iniciar sesión',
          cancelButtonText: 'Cancelar',
        }).then(async (result) => {
          if (result.isConfirmed) {
            await this.$router.push('/auth/login/')
          }
        })
      } else
        try {
          this.loadingSendOrder = true
          this.getProducts()
          const variables = {
            products: this.products,
          }
          const checkProducts = await this.$axios.$post(
            `/order/checkStock/`,
            variables
          )
          if (checkProducts.productsNoStock.length > 0) {
            this.$swal({
              icon: 'warning',
              title: 'Productos sin stock',
              text: `Los siguientes productos se encuentran sin stock: ${checkProducts.productsNoStock[0].name},por favor eliminelos del carrito o reduzca la cantidad para poder continuar con la compra`,
            })
            this.products = []
            this.loadingSendOrder = false
          } else {
            const paymentType = {
              type: this.infoTypePayment,
              titular: this.$auth.user.email,
              monto: this.$store.getters.getTotal,
              photo: '',
            }
            const shipment = {
              type: this.infoEnvio.tipoEnvio,
              amount: this.infoEnvio.costoEnvio,
            }
            const variables = {
              user: this.$auth.user.id,
              products: this.products,
              cantProducts: this.getQuantity(),
              date: this.getFecha(),
              paymentType,
              observation: '100% Con Garantia',
              state: 'review',
              subtotal: this.$store.getters.getSubTotal,
              totalOrder: this.$store.getters.getTotal,
              iva: 12,
              shipment,
              direction: {
                provincie: this.informationPayment.province,
                city: this.informationPayment.city,
                main_street: this.informationPayment.main_street,
                secondary_street: this.informationPayment.secondary_street,
                sector_or_barrio: this.informationPayment.sector_or_barrio,
                house_number_or_reference:
                  this.informationPayment.house_number_or_reference,
              },
              discount: 15,
            }

            // console.log('variables', variables)
            const created = await this.$axios.$post(`/order/create/`, variables)
            this.loadingSendOrder = false
            this.$swal({
              icon: 'success',
              title: 'Orden Generada Correctamente',
              text: 'La orden se agrego correctamente',
            })
            this.$store.dispatch('deleteCart')
            const urlRole = this.getURL()

            this.$router.push(this.orderRoute(urlRole, created))
            this.products = []
          }
        } catch (error) {
          this.loadingSendOrder = false
          console.log('eeror', error)
          this.products = []
          this.$swal({
            icon: 'error',
            title: 'ERROR',
            text: 'La orden no se agrego correctamente',
          })
        }
    },

    async createOrderPayPhone() {
      this.getProducts()
      const variablesProductsCheck = {
        products: this.products,
      }
      const checkProducts = await this.$axios.$post(
        `/order/checkStock/`,
        variablesProductsCheck
      )
      if (checkProducts.productsStock <= 0) {
        this.$swal({
          icon: 'warning',
          title: 'Productos sin stock',
          text: `Los siguientes productos se encuentran sin stock: ${checkProducts.productsNoStock[0].name},por favor eliminelos del carrito o reduzca la cantidad para poder continuar con la compra`,
        })
      }
      const paymentType = {
        type: this.infoTypePayment,
        titular: this.$auth.user.email,
        monto: this.$store.getters.getTotal,
        photo: '',
      }
      const shipment = {
        type: this.infoEnvio.tipoEnvio,
        amount: this.infoEnvio.costoEnvio,
      }
      const variables = {
        user: this.$auth.user.id,
        // user: '61892b211b3f559e54849765',
        products: this.products,
        cantProducts: this.getQuantity(),
        date: this.getFecha(),
        paymentType,
        observation: '100% Con Garantia',
        state: 'paid',
        subtotal: this.$store.getters.getSubTotal,
        totalOrder: this.$store.getters.getTotal,
        iva: 12,
        shipment,
        direction: {
          provincie: this.informationPayment.province,
          city: this.informationPayment.city,
          main_street: this.informationPayment.main_street,
          secondary_street: this.informationPayment.secondary_street,
          sector_or_barrio: this.informationPayment.sector_or_barrio,
          house_number_or_reference:
            this.informationPayment.house_number_or_reference,
        },
      }

      try {
        const created = await this.$axios.$post(`/order/create/`, variables)
        this.$swal({
          icon: 'success',
          title: 'Orden Generada Correctamente',
          text: 'La orden se agrego correctamente',
        })
        this.$store.dispatch('deleteCart')
        const urlRole = this.getURL()
        this.$router.push(this.orderRoute(urlRole, created))
        this.products = []
      } catch (error) {
        this.$swal({
          title: 'Error al crear la orden',
          text: 'Por favor verifique los datos o contactese con el administrador',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Iniciar sesión',
          cancelButtonText: 'Cancelar',
        })
      }
    },

    payment() {
      window.payphone
        .Button({
          // token obtenido desde la consola de developer
          token:
            'yB7tv7GUifA7CBq_Ds1PNrB8umwca3Z5TYzY81IZ1jAcsh1xP2gRK-vmaHoyj8x3Pu-r60lEXUoFYyLSMCkkV0iN-nsjPSqBbYxM2G02_mOn3gXrir6WVOyefhKSDD0gEfIDOOL6GDU6DwLqGe-0vakzZP1HGzoS5IxsaZbLR5KA3YY-I4jAwWcqDWXp_CwIu4WCPul089wIdqFegy0kbNxOuHm1fIXfbupaHMFXme9NA88yp1xIs5GevBj-WS0gTrJfc7cY62wmxuSTiqS-ihVAhNxOiu4w9duq_SQ3hA5w4AOW2CUvrKxC4HgwEA6bRSzgAozM9OI5vBFHXSmnzjE7PQA',

          // PARÁMETROS DE CONFIGURACIÓN
          btnHorizontal: true,
          btnCard: false,

          createOrder: (actions) => {
            // Se ingresan los datos de la transaccion ej. monto, impuestos, etc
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
            // Se confirma el pago realizado
            // window.location.href = `http://localhost:3000/api/v1/payphone/payPayphone?id=${model.id}&clientTransactionId=${model.clientTxId}`
            try {
              const data = await actions.confirm({
                id: model.id,
                clientTxId: model.clientTxId,
              })

              // EN ESTA SECCIÓN SE RECIBE LA RESPUESTA Y SE MUESTRA AL USUARIO
              if (data.transactionStatus === 'Approved') {
                this.createOrderPayPhone()
                /*  alert(
                  'Pago ' +
                    data.transactionId +
                    ' recibido, estado ' +
                    data.transactionStatus
                ) */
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
      if (this.$auth.user.role === 'networking') return 'networking'
      if (this.$auth.user.role === 'cliente') return 'client'
      if (this.$auth.user.role === 'vip') return 'vip'
      if (this.$auth.user.role === 'distribuidor') return 'distribuidor'
      if (this.$auth.user.role === 'administrador') return 'admin'
      if (this.$auth.user.role === 'admin') return 'admin'
      return 'client'
    },
    calculatePrice() {
      this.$store.dispatch('total')
    },

    getTypeDelivery(typeDelivery) {
      let typeSelected = ''
      switch (typeDelivery) {
        case 'physical':
          typeSelected = 'Retiro desde el Local'
          break
        case 'site':
          typeSelected = 'Delivery Ciudad de  Loja'
          break
        case 'province':
          typeSelected = 'Delivery Nivel Nacional'
          break
        default:
          break
      }
      return typeSelected
    },

    getTypePayment(typePayment) {
      let typeSelected = ''
      switch (typePayment) {
        case 'transfer':
          typeSelected = 'Transferencia'
          break
        case 'payphone':
          typeSelected = 'Payphone'
          break

        default:
          break
      }
      return typeSelected
    },
  },
}
</script>
