export default {
  getSearchProduct(state) {
    return state.search
  },
  getProductCart(state) {
    return state.productsCart
  },
  getOrderCart(state) {
    return state.order
  },

  getImageProfile(state) {
    return state.usuario
  },

  getTotal(state) {
    return state.total
  },
  getSubTotal(state) {
    return state.subTotal
  },
  getTotalIva(state) {
    return state.totalIva
  },
  authUser(state) {
    return state.authUser
  },
  isLoggedIn: (state) => {
    try {
      return state.authUser.uid !== null
    } catch (error) {
      return false
    }
  },
  getInfoUserPayment(state) {
    return {
      cedula: state.cedula,
      name: state.name,
      lastName: state.lastName,
      province: state.province,
      city: state.city,
      main_street: state.main_street,
      secondary_street: state.secondary_street,
      sector_or_barrio: state.sector_or_barrio,
      house_number_or_reference: state.house_number_or_reference,
    }
  },
  getInfoTypePayment(state) {
    return state.tipoPago
  },
  getInfoEnvio(state) {
    return {
      tipoEnvio: state.tipoEnvio,
      costoEnvio: state.costoEnvio,
    }
  },
}
