export default () => ({
  authUser: null,
  isLoggedIn: false,
  drawer: false,
  productsCart: [],
  cart: null,
  order: 1,
  total: 0,
  subTotal: 0,
  totalIva: 0,
  imageProfile: '',
  usuario: [],
  search: '',
  // datos del envio
  cedula: '',
  name: '',
  lastName: '',
  province: '',
  city: '',
  main_street: '',
  secondary_street: '',
  sector_or_barrio: '',
  house_number_or_reference: '',
  // datos de envio
  tipoEnvio: '',
  costoEnvio: 0,
  // datos de pago
  tipoPago: '',
})
