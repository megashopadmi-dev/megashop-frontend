export default {
  searchProducts(context, search) {
    context.commit('searchProducts', search)
  },

  imageProfile(context, user) {
    localStorage.setItem('user', JSON.stringify(user))
    context.commit('IMAGE_PROFILE')
  },
  userProfile(context) {
    context.commit('userProfile')
  },
  total(context) {
    context.commit('SET_TOTAL')
  },

  decrement(context, product) {
    context.commit('DECREMENT_ITEM_QUANTITY', product)
  },

  deleteProductCart(context, product) {
    const cartItem = context.state.productsCart.find(
      (item) => item._id === product._id
    )
    if (cartItem) {
      context.commit('REMOVE_ITEM_CART', product)
    }
  },

  addItem(context, product) {
    const cartItem = context.state.productsCart.find(
      (item) => item.productsCart._id === product.productsCart._id
    )
    if (cartItem) {
      context.commit('INCREMENT_ITEM_QUANTITY', cartItem)
    }
  },
  deleteCart(context) {
    context.commit('deleteCart')
  },
  addProducsCart(context, product) {
    const cartItem = context.state.productsCart.find(
      (item) => item.productsCart._id === product._id
    )
    if (!cartItem) {
      context.commit('SETPRODUCTSCART', product)
      // fijar nuevo total y  subtotal
    } else {
      context.commit('INCREMENT_ITEM_QUANTITY', cartItem)
    }
  },
  addInfoPayment(context, payload) {
    context.commit('ADD_INFO_PAYMENT', payload)
  },
}
