<template>
  <div>
    <h1>Template checkout</h1>
    <div id="pp-button"></div>
    <v-btn @click="payment()">Pagar</v-btn>
    <v-text-field v-model="amount" />
  </div>
</template>
<script>
export default {
  data() {
    return {
      amount: 500,
    }
  },
  head() {
    return {
      title: 'Payment',
      script: [
        {
          hid: 'payphone',
          src: 'https://pay.payphonetodoesposible.com/api/button/js?appId=Ib3vGJ08UOMewlg8yQtNQ',
          defer: true,
          body: true,
          // Changed after script load
          callback: () => {
            console.log('cargo script')
          },
        },
      ],
    }
  },

  created() {
    console.log('created')
  },
  mounted() {
    window.onload = function () {}
  },
  methods: {
    payment() {
      window.payphone
        .Button({
          // token obtenido desde la consola de developer
          token:
            'rZu_dWybwfrWDt6V_o40nLsoe7KRTVxhCw2X5l4u9Zd_RkDuyKCpalT6DSg84b0G_si1v752ugeV3cghmbs-xZ3hst0ehqeOGxs6I8wX1QEOz-dgBM_cNVdSvWIlxAfhnNDhrZTci_xH0nlHCYAzLbWXvkk3giB6-DdRgBkvWRJybLu5Yq7GO1uH1G9pI9nDK8A-rpSUVlQw6ijkvKNE2fk1Jvj12tv42ZfmcV1NFPnrGVl-ud2motIpH4ZpRLeWoXdlsYsDi9PYFU4IL6p5wyc5SHCsHTvC-PC2W4nog4pEqaeZ-bSC-9nfPyi-EoWNaGC6bA',

          // PARÁMETROS DE CONFIGURACIÓN
          btnHorizontal: true,
          btnCard: true,

          createOrder: (actions) => {
            // Se ingresan los datos de la transaccion ej. monto, impuestos, etc
            return actions.prepare({
              amount: this.amount,
              amountWithoutTax: 500,
              currency: 'USD',
              clientTransactionId: 'KSMpmHatk0GXYhwYThHw2qggb',
            })
          },
          onComplete: (model, actions) => {
            // Se confirma el pago realizado
            actions
              .confirm({
                id: model.id,
                clientTxId: model.clientTxId,
              })
              .then(function (value) {
                // EN ESTA SECCIÓN SE RECIBE LA RESPUESTA Y SE MUESTRA AL USUARIO
                console.log('pago confirmado', value)
                if (value.transactionStatus === 'Approved') {
                  alert(
                    'Pago ' +
                      value.transactionId +
                      ' recibido, estado ' +
                      value.transactionStatus
                  )
                }
              })
              .catch(function (err) {
                console.log(err)
              })
          },
        })
        .render('#pp-button')
    },
  },
}
</script>
