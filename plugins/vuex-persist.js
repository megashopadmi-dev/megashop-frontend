import VuexPersistence from 'vuex-persist'

// Guarda el carrito y los datos de compra en localStorage.
// El módulo "auth" queda fuera: la sesión la maneja @nuxtjs/auth con sus
// cookies, y restaurar una copia vieja ocultaba "Mi perfil" y el carrito.
const withoutAuth = (state) => {
  if (!state || typeof state !== 'object') return {}
  const { auth, ...rest } = state
  return rest
}

export default ({ store }) => {
  new VuexPersistence({
    key: 'vuex',
    storage: window.localStorage,
    reducer: withoutAuth,
    restoreState: (key, storage) => {
      try {
        return withoutAuth(JSON.parse(storage.getItem(key) || '{}'))
      } catch (e) {
        return {}
      }
    },
  }).plugin(store)
}
