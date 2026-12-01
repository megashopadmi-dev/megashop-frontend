<template>
  <v-container>
    <p class="display-3 font-weight-light text-center pa-4">
      CARRITO DE COMPRAS
    </p>

    <v-row>
      <v-col cols="12" sm="9">
        <v-data-table
          :headers="headers"
          :items="products"
          sort-by="calories"
          class="elevation-1"
        >
          <template #top>
            <v-toolbar flat>
              <v-toolbar-title>Mis Productos</v-toolbar-title>
              <v-divider class="mx-4" inset vertical></v-divider>
              <v-spacer></v-spacer>
            </v-toolbar>
          </template>

          <template #[`item.productsCart`]="{ item }">
            <div v-if="$auth.user">
              <p v-if="$auth.user.role === 'networking'">
                {{ item.productsCart.pricePartnetValue.toFixed(2) }}
              </p>
              <p v-if="$auth.user.role === 'vip'">
                {{ item.productsCart.priceVipValue.toFixed(2) }}
              </p>
              <p
                v-if="
                  $auth.user.role === 'cliente' ||
                  $auth.user.role === 'distribuidor' ||
                  $auth.user.role === 'administrador' ||
                  !$auth.user
                "
              >
                {{ item.productsCart.pricePvp.toFixed(2) }}
              </p>
            </div>
            <div v-else>
              <p>
                {{ item.productsCart.pricePvp.toFixed(2) }}
              </p>
            </div>
          </template>
          <template #[`item.quantity`]="{ item }">
            <v-icon color="primary" @click="decrementItem(item)">
              mdi-arrow-left-drop-circle
            </v-icon>
            <v-chip>
              {{ item.quantity }}
            </v-chip>
            <v-icon color="primary" @click="addItem(item)"
              >mdi-arrow-right-drop-circle</v-icon
            >
          </template>

          <template #[`item.total`]="{ item }">
            <div v-if="$auth.user">
              <p v-if="$auth.user.role === 'networking'">
                {{
                  calculateTotal(
                    item.productsCart.pricePartnetValue,
                    item.quantity
                  ).toFixed(2)
                }}
              </p>
              <p
                v-if="
                  $auth.user.role === 'cliente' ||
                  $auth.user.role === 'distribuidor' ||
                  $auth.user.role === 'administrador' ||
                  !$auth.user
                "
              >
                {{
                  calculateTotal(
                    item.productsCart.pricePvp,
                    item.quantity
                  ).toFixed(2)
                }}
              </p>
              <p v-if="$auth.user.role === 'vip'">
                {{
                  calculateTotal(
                    item.productsCart.priceVipValue,
                    item.quantity
                  ).toFixed(2)
                }}
              </p>
            </div>
            <div v-else>
              <p>
                {{
                  calculateTotal(
                    item.productsCart.pricePvp,
                    item.quantity
                  ).toFixed(2)
                }}
              </p>
            </div>
          </template>

          <template #[`item.actions`]="{ item }">
            <v-icon small @click="deleteProductCart(item)"> mdi-delete </v-icon>
          </template>
          <template #no-data>
            <v-btn nuxt color="primary" to="/"> Agregar Productos </v-btn>
          </template>
        </v-data-table>
      </v-col>
      <v-col
        v-if="products.length > 0"
        cols="12"
        sm="3"
        style="background-color: lightgray"
      >
        <p class="headline">Orden de Compra</p>
        <p class="overline">LOS GASTOS DE ENVÍO SON ADICIONALES</p>
        <v-simple-table>
          <template #default>
            <tbody>
              <tr>
                <td>Orden Subtotal</td>

                <td class="text-right" style="width: 50px">${{ subTotal }}</td>
              </tr>
              <tr>
                <td>Total Iva</td>
                <td class="text-right" style="width: 50px">${{ iva }}</td>
              </tr>
              <tr>
                <td>Iva</td>
                <td class="text-right" style="width: 50px">12%</td>
              </tr>
              <tr>
                <td>Total</td>
                <td class="text-right" style="width: 50px">
                  <b>{{ total }} </b>
                </td>
              </tr>
            </tbody>
          </template>
        </v-simple-table>

        <div class="text-center">
          <v-btn class="primary white--text mt-5" outlined to="/cart/checkout">
            Checkout</v-btn
          >
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios }) {
    try {
      const product = await $axios.$get(`/product/getAll`)

      return {
        productsData: product.data,
      }
    } catch (error) {
      return {
        productsData: [],
      }
    }
  },
  data: () => ({
    headers: [
      {
        text: 'Producto',
        align: 'start',
        sortable: false,
        value: 'productsCart.name',
      },
      { text: 'Precio', value: 'productsCart', sortable: false },
      { text: 'Cantidad', value: 'quantity', sortable: false },
      { text: 'Total', value: 'total', sortable: false },

      { text: 'Eliminar', value: 'actions', sortable: false },
    ],
  }),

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
  },
  created() {
    this.calculatePrice()
  },
  methods: {
    decrementItem(item) {
      this.$store.dispatch('decrement', item)
      this.calculatePrice()
    },
    addItem(item) {
      this.$store.dispatch('addItem', item)
      this.calculatePrice()
    },
    calculatePrice() {
      this.$store.dispatch('total')
    },

    calculateTotal(price, quantity) {
      return price * quantity
    },

    deleteProductCart(item) {
      this.$store.dispatch('deleteProductCart', item)
      this.calculatePrice()
    },

    validateAuthUser() {
      if (this.$auth.user) {
        this.$router.push('/cart/checkout')
      } else {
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
      }
    },
  },
}
</script>

<style></style>
