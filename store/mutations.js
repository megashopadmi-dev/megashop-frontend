export default {
  searchProducts(state, search) {
    state.search = search
  },

  SET_DRAWER(state, payload) {
    state.drawer = payload
  },
  IMAGE_PROFILE(state) {
    state.usuario = JSON.parse(localStorage.getItem('user'))
  },
  deleteCart(state) {
    state.productsCart = []
    state.cart = null
    state.order = 1
    state.total = 0
    state.subTotal = 0
    state.totalIva = 0

    // datos del envio
    state.cedula = ''
    state.name = ''
    state.lastName = ''
    state.province = ''
    state.city = ''
    state.main_street = ''
    state.secondary_street = ''
    state.sector_or_barrio = ''
    state.house_number_or_reference = ''
    // datos de envio
    state.tipoEnvio = ''
    state.costoEnvio = 0
    // datos de pago
    state.tipoPago = ''
  },
  userProfile(state) {
    if (typeof window !== 'undefined') {
      state.usuario = JSON.parse(localStorage.getItem('user'))
    }
  },
  TOGGLE_DRAWER(state) {
    state.drawer = !state.drawer
  },
  SETPRODUCTSCART(state, productsCart) {
    state.productsCart.push({
      productsCart,
      quantity: 1,
    })
  },

  INCREMENT_ITEM_QUANTITY(state, cartItem) {
    cartItem.quantity++
  },

  DECREMENT_ITEM_QUANTITY(state, cartItem) {
    if (cartItem.quantity <= 1) {
      const i = state.productsCart.indexOf(cartItem)
      if (i !== -1) {
        state.productsCart.splice(i, 1)
      }
    } else {
      cartItem.quantity--
    }
  },
  SET_TOTAL(state) {
    if (state.usuario.role === undefined) {
      let suma = 0
      for (let i = 0; i < state.productsCart.length; i++) {
        suma +=
          state.productsCart[i].productsCart.pricePvp *
          state.productsCart[i].quantity
      }

      const subtotal = suma / 1.15
      const ivaValue = Math.round((suma - subtotal) * 100) / 100

      // state.subTotal = subtotal
      state.subTotal = Math.round(subtotal * 100) / 100
      state.totalIva = ivaValue
      // state.totalIva = state.totalIva.toFixed(2)

      state.total = parseFloat(state.subTotal) + parseFloat(state.totalIva)
      state.total = Math.round(state.total * 100) / 100
    } else if (
      state.usuario.role === 'cliente' ||
      state.usuario.role === 'distribuidor' ||
      state.usuario.role === 'administrador' ||
      state.usuario.role === 'admin' ||
      state.usuario.role === 'aliado' ||
      !state.usuario
    ) {
      let suma = 0
      for (let i = 0; i < state.productsCart.length; i++) {
        suma +=
          state.productsCart[i].productsCart.pricePvp *
          state.productsCart[i].quantity
      }

      const subtotal = suma / 1.15
      const ivaValue = suma - subtotal

      state.subTotal = subtotal
      state.subTotal = subtotal.toFixed(2)

      state.totalIva = ivaValue
      state.totalIva = state.totalIva.toFixed(2)

      state.total = parseFloat(state.subTotal) + parseFloat(state.totalIva)
      state.total = state.total.toFixed(2)
    } else if (state.usuario.role === 'networking') {
      let suma = 0
      for (let i = 0; i < state.productsCart.length; i++) {
        suma +=
          state.productsCart[i].productsCart.pricePartnetValue *
          state.productsCart[i].quantity
      }

      const subtotal = suma / 1.15
      const ivaValue = suma - subtotal

      state.subTotal = subtotal
      state.subTotal = subtotal.toFixed(2)

      state.totalIva = ivaValue
      state.totalIva = state.totalIva.toFixed(2)

      state.total = parseFloat(state.subTotal) + parseFloat(state.totalIva)
      state.total = state.total.toFixed(2)
    } else if (state.usuario.role === 'vip') {
      let suma = 0
      for (let i = 0; i < state.productsCart.length; i++) {
        suma +=
          state.productsCart[i].productsCart.priceVipValue *
          state.productsCart[i].quantity
      }

      const subtotal = suma / 1.15
      const ivaValue = suma - subtotal

      state.subTotal = subtotal
      state.subTotal = subtotal.toFixed(2)

      state.totalIva = ivaValue
      state.totalIva = state.totalIva.toFixed(2)

      state.total = parseFloat(state.subTotal) + parseFloat(state.totalIva)
      state.total = state.total.toFixed(2)
    }
  },

  REMOVE_ITEM_CART(state, item) {
    const i = state.productsCart.indexOf(item)
    if (i !== -1) {
      state.productsCart.splice(i, 1)
    }
  },
  ADD_INFO_PAYMENT(state, payload) {
    state.cedula = payload.cedula
    state.name = payload.name
    state.lastName = payload.lastName
    state.province = payload.province
    state.city = payload.city
    state.main_street = payload.main_street
    state.secondary_street = payload.secondary_street
    state.sector_or_barrio = payload.sector_or_barrio
    state.house_number_or_reference = payload.house_number_or_reference
    state.tipoEnvio = payload.tipoEnvio
    state.costoEnvio = payload.costoEnvio
    state.tipoPago = payload.tipoPago
  },
}
