<template>
  <v-container>
    <v-toolbar color="primary" dark dense flat>
      <v-toolbar-title class="h5 ml-2">Orden de Pago</v-toolbar-title>
    </v-toolbar>
    <v-alert v-if="!$auth.loggedIn" dense type="info" class="mt-4">
      ¿Tienes un cuenta en Megashop?
      <a href="/allies" class="text--red">Haz clic aquí para ingresar</a>
    </v-alert>

    <v-row>
      <v-col cols="12" md="6" class="mt-2">
        <v-form ref="form" v-model="valid" lazy-validation>
          <v-row>
            <v-col cols="12" md="12">
              <v-text-field
                v-model="form.cedula"
                label="Cedula o Ruc"
                required
                rounded
                :rules="cedulaRules"
                outlined
                type="number"
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6" class="mt-n8">
              <v-text-field
                v-model="form.name"
                label="Nombre"
                :rules="nameRules"
                required
                rounded
                outlined
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6" class="mt-n8">
              <v-text-field
                v-model="form.lastName"
                label="Apellido"
                required
                rounded
                :rules="lastNameRules"
                outlined
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="6" md="6" class="mt-n8">
              <v-text-field
                v-model="province"
                outlined
                rounded
                label="Provincia"
                required
                dense
                :rules="[(v) => !!v || 'Ingrese una provincia']"
              ></v-text-field>
            </v-col>

            <v-col cols="6" md="6" class="mt-n8">
              <v-text-field
                v-model="city"
                outlined
                rounded
                label="Ciudad"
                required
                dense
                :rules="[(v) => !!v || 'Ingrese una ciudad']"
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="12" class="mt-n8">
              <v-text-field
                v-model="form.main_street"
                label="Calle principal"
                :rules="main_streetRules"
                required
                rounded
                outlined
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="12" class="mt-n8">
              <v-text-field
                v-model="form.secondary_street"
                label="Calle Secundaria"
                :rules="secondary_streetRules"
                required
                rounded
                outlined
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="12" class="mt-n8">
              <v-text-field
                v-model="form.sector_or_barrio"
                :rules="sector_or_barrioRules"
                label="Sector / Barrio"
                required
                rounded
                outlined
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="12" class="mt-n8">
              <v-text-field
                v-model="form.house_number_or_reference"
                :rules="house_number_or_referenceRules"
                label="Numero de Casa  / Referencia"
                required
                rounded
                outlined
                dense
              ></v-text-field>
            </v-col>
          </v-row>
        </v-form>
      </v-col>
      <v-col cols="12" md="6" class="mt-2">
        <v-container class="blue-grey lighten-5">
          <h1>Formas de pago</h1>
          <v-divider></v-divider>
          <h3>Su Pedido</h3>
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
                  {{ item.productsCart.pricePartnetValue.toFixed(2) }}</span
                >
                <span
                  v-if="
                    $auth.user.role === 'cliente' ||
                    $auth.user.role === 'distribuidor' ||
                    $auth.user.role === 'administrador' ||
                    !$auth.user
                  "
                >
                  {{ item.productsCart.pricePvp.toFixed(2) }}</span
                >
                <span v-if="$auth.user.role === 'vip'">
                  {{ item.productsCart.priceVipValue.toFixed(2) }}</span
                >
              </div>
              <div v-else>
                <span> {{ item.productsCart.pricePvp.toFixed(2) }}</span>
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

          <v-card>
            <h4 class="ml-2">Opciones de Envio</h4>
            <v-radio-group
              v-model.number="radioGroup"
              required
              class="ml-4"
              mandatory
            >
              <v-radio label="Retirada en el Local" :value="0"> </v-radio>
              <v-radio label="Delivery Ciudad de Loja" :value="1.25"></v-radio>
              <v-radio
                label="Delivery Provincia de Loja y Nivel Nacional"
                :value="5.0"
              ></v-radio>
            </v-radio-group>
          </v-card>

          <v-card>
            <div>
              <h4 class="ml-2">Sub total</h4>
              <span class="d-flex flex-row-reverse mr-12">
                $ {{ $store.getters.getSubTotal }}
              </span>
            </div>
            <v-divider></v-divider>

            <h4 class="ml-2">Total Iva</h4>
            <span class="d-flex flex-row-reverse mr-12">
              $ {{ $store.getters.getTotalIva }}
            </span>

            <v-divider></v-divider>

            <h4 class="ml-2">Costo de Envío</h4>
            <span class="d-flex flex-row-reverse mr-12">
              $ {{ radioGroup }}
            </span>

            <v-divider></v-divider>
            <v-row class="mt-2">
              <v-col>
                <h4 class="ml-2">Total a pagar</h4>
              </v-col>
              <v-col>
                <span
                  v-if="radioGroup === null || radioGroup === 0"
                  class="d-flex flex-row-reverse mr-12"
                >
                  <b>${{ parseFloat($store.getters.getTotal) }}</b>
                </span>
                <span
                  v-if="radioGroup === 1.25"
                  class="d-flex flex-row-reverse mr-12"
                >
                  <b
                    >${{
                      parseFloat($store.getters.getTotal) +
                      parseFloat(radioGroup)
                    }}</b
                  >
                </span>

                <span
                  v-if="radioGroup === 5.0"
                  class="d-flex flex-row-reverse mr-12"
                >
                  <b
                    >${{
                      parseFloat($store.getters.getTotal) +
                      parseFloat(radioGroup)
                    }}</b
                  >
                </span>
              </v-col>
            </v-row>
          </v-card>
          <v-col cols="12">
            <v-checkbox v-model="acceptTerms" color="green" class="">
              <template #label>
                <div class="mt-4">
                  Al continuar, aceptas los
                  <a @click="term()">términos y condiciones </a>
                  de uso y la
                  <a @click="politics()">política de privacidad</a>
                  de Megashop.*
                </div>
              </template>
            </v-checkbox>
          </v-col>
          <v-divider></v-divider>
          <v-col>
            <v-radio-group v-model="radioTypePayment" :disabled="!acceptTerms">
              <template v-slot:label>
                <div>Seleccione su método de pago:</div>
              </template>
              <v-radio value="transfer">
                <template v-slot:label>
                  <div>
                    Pagar con
                    <strong class="success--text"
                      >Transferencia Bancaria Directa</strong
                    >
                  </div>
                </template>
              </v-radio>
            </v-radio-group>
          </v-col>

          <v-btn
            class="my-2"
            block
            depressed
            color="primary"
            @click="saveInfoClientAndShipment"
            >Revisar Pedido</v-btn
          >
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
    nameRules: [
      (v) => !!v || 'Se requiere el Nombre',
      (v) => (v && v.length <= 25) || 'El nombre de tener maximo 25 caracteres',
    ],
    lastNameRules: [
      (v) => !!v || 'Se requiere el Apellido',
      (v) =>
        (v && v.length <= 25) || 'El Apellido de tener maximo 25 caracteres',
    ],
    cedulaRules: [
      (v) => !!v || 'Se requiere el numero de Identificaciòn',
      (v) =>
        (v && v.length <= 10) ||
        'El numero de identificacion debe tener un maximo 10 caracteres',
      (v) =>
        (v && v.length >= 10) ||
        'El numero de identificacion debe tener un minimo 10 caracteres',
    ],

    main_streetRules: [
      (v) => !!v || 'Se requiere la calle principal ',
      (v) =>
        (v && v.length <= 25) || 'El nombre de tener maximo 100 caracteres',
    ],
    secondary_streetRules: [
      (v) => !!v || 'Se requiere la calle secundaria',
      (v) =>
        (v && v.length <= 25) || 'El nombre de tener maximo 100 caracteres',
    ],
    sector_or_barrioRules: [
      (v) => !!v || 'Se requiere el sector o barrio ',
      (v) =>
        (v && v.length <= 25) || 'El nombre de tener maximo 100 caracteres',
    ],
    house_number_or_referenceRules: [
      (v) => !!v || 'Se requiere el numero de casa o una referencia',
      (v) =>
        (v && v.length <= 25) || 'El nombre de tener maximo 100 caracteres',
    ],
    form: {
      cedula: '',
      name: '',
      lastName: '',
      province: '',
      city: '',
      main_street: '',
      secondary_street: '',
      sector_or_barrio: '',
      house_number_or_reference: '',
    },
    target: false,
    radioGroup: '0',
    radioTypePayment: 'transfer',
    national: '',
    local: false,
    acceptTerms: false,
    transfert: false,
    paystore: false,
    products: [],
    valid: true,
    city: '',
    province: '',
    provinces: [],
    citys: [],
  }),
  created() {
    this.calculatePrice()
    this.addInfo()
    this.loadProvinces()
  },

  methods: {
    term() {
      this.$router.push('/termAndConditions/')
    },
    politics() {
      this.$router.push('/politics/')
    },
    loadProvinces() {
      this.dialog = true

      this.provinces = []
    },

    loadCity() {
      this.citys = []
    },
    getFecha() {
      const aux = Date.now()
      const date = new Date(aux)
      const dd_mm_yyyy = date.toLocaleDateString()
      const yyyy_mm_dd = dd_mm_yyyy.replace(/(\d+)\/(\d+)\/(\d+)/g, '$3-$2-$1')

      return yyyy_mm_dd
    },
    selectPayment() {
      if (this.transfert === true) {
        this.target = false
      }
      if (this.target === true) {
        this.transfert = false
      }
    },
    getProducts() {
      let aux = ''
      let qntt = ''
      for (let i = 0; i < this.$store.getters.getProductCart.length; i++) {
        aux = this.$store.getters.getProductCart[i].productsCart._id
        qntt = this.$store.getters.getProductCart[i].quantity

        const products = {
          _id: aux,
          quantity: qntt,
        }
        this.products.push(products)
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
    getPaymentType() {
      let paymentType = {}
      if (this.transfert === true) {
        paymentType = {
          type: 'transfer',
          photo: '',
        }
      } else {
        paymentType = {
          type: 'payphone',
          titular: 'usertest',
          monto: 0,
          photo: '',
        }
      }
      return paymentType
    },
    getEnvio() {
      let envio = ''
      if (this.radioGroup === null || this.radioGroup === 0) {
        envio = 'physical'
      }
      if (this.radioGroup === 1.25) {
        envio = 'site'
      } else if (this.radioGroup === 5.0) {
        envio = 'province'
      }
      return envio
    },

    addInfo() {
      if (this.$auth.loggedIn) {
        this.form.lastName = this.$auth.user.lastName

        this.form.name = this.$auth.user.name
      }
    },
    async createOrder() {
      if (this.radioTypePayment === '') {
        this.$swal({
          title: 'Por favor seleccione una forma de Pago',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Seleccionar',
          cancelButtonText: 'Cancelar',
        })
      } else if (!this.$auth.loggedIn) {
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
      } else if (this.$refs.form.validate()) {
        try {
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
              text: `Los siguientes pridcutos se encuentran sin stock: ${checkProducts.productsNoStock[0].name},por favor eliminelos del carrito o reduzca la cantidad para poder continuar con la compra`,
            })
            this.products = []
          } else {
            const variables = {
              user: this.$auth.user.id,
              products: this.products,
              cantProducts: this.getQuantity(),
              date: this.getFecha(),
              paymentType: this.getPaymentType(),
              observation: '100% Con Garantia',
              state: 'review',
              subtotal: this.$store.getters.getSubTotal,
              totalOrder: this.$store.getters.getTotal,
              iva: 12,
              shipment: this.getEnvio(),
              direction: {
                provincie: this.province.name,
                city: this.city,
                main_street: this.form.main_street,
                secondary_street: this.form.secondary_street,
                sector_or_barrio: this.form.sector_or_barrio,
                house_number_or_reference: this.form.house_number_or_reference,
              },
              discount: 15,
            }

            await this.$axios.$post(`/order/create/`, variables)

            this.$swal({
              icon: 'success',
              title: 'Orden Generada Correctamente',
              text: 'La orden se agrego correctamente',
            })
            this.$store.dispatch('deleteCart')

            this.products = []
          }
        } catch (error) {
          this.products = []
          this.$swal({
            icon: 'error',
            title: 'ERROR',
            text: 'La orden no se agrego correctamente',
          })
        }
      }
    },

    calculatePrice() {
      this.$store.dispatch('total')
    },

    async saveInfoClientAndShipment() {
      // validate select data
      if (this.radioTypePayment === '') {
        this.$swal({
          title:
            'Por favor aceptar términos y condiciones y seleccione un método de Pago',
          icon: 'warning',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Seleccionar',
          cancelButtonText: 'Cancelar',
        })
      } else if (!this.$auth.loggedIn) {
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
      } else if (this.$refs.form.validate()) {
        try {
          const payment = {
            cedula: this.form.cedula,
            name: this.form.name,
            lastName: this.form.lastName,
            province: this.province,
            city: this.city,
            main_street: this.form.main_street,
            secondary_street: this.form.secondary_street,
            sector_or_barrio: this.form.sector_or_barrio,
            house_number_or_reference: this.form.house_number_or_reference,
            // datos de envio
            tipoEnvio: this.getEnvio(),
            costoEnvio: this.radioGroup,
            // datos de pago
            tipoPago: this.radioTypePayment,
          }
          this.$store.dispatch('addInfoPayment', payment)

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
          } else {
            // url to confirm order
            this.$router.push('/cart/confirm')
          }
        } catch (error) {
          this.products = []
          this.$swal({
            icon: 'error',
            title: 'ERROR',
            text: 'La orden no se agrego correctamente, por favor intente de nuevo',
          })
        }
      } else {
        this.$swal({
          title: 'Por favor Completa todos los campos del formulario',
          icon: 'warning',
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Aceptar',
        })
      }
    },
  },
}
</script>
