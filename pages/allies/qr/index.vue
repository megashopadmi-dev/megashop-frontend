<template>
  <v-container class="d-flex justify-center">
    <v-card class="mx-auto" width="420" max-width="100%" outlined>
      <v-toolbar color="primary" dark dense flat>
        <v-toolbar-title class="body-1">Mi Código QR</v-toolbar-title>
      </v-toolbar>

      <v-card-text v-if="failed" class="text-center py-8">
        <p>No se pudo cargar el código QR. Recargue la página.</p>
      </v-card-text>

      <v-card-text v-else-if="!allies._id" class="text-center py-8">
        <p>Registre su establecimiento para obtener su código QR.</p>
        <v-btn color="primary" depressed class="text-none" to="/allies"
          >Registrar establecimiento</v-btn
        >
      </v-card-text>

      <v-card-text v-else class="text-center py-6">
        <h3 class="mb-3">{{ allies.name }}</h3>
        <img
          :src="qr"
          class="qr"
          :alt="`Código QR del establecimiento ${allies.name}`"
        />
        <v-alert
          v-if="allies.state === false"
          type="warning"
          dense
          text
          class="mt-4 mb-0 text-left"
          >Su establecimiento está desactivado: los clientes no podrán verlo al
          escanear el código.</v-alert
        >
        <template v-else>
          <p class="mt-3">
            Al escanearlo, sus clientes verán el perfil de su establecimiento.
          </p>
          <v-btn
            color="primary"
            depressed
            class="text-none"
            :href="`/affiliates/product/${allies._id}`"
            target="_blank"
            rel="noopener"
            >Ver mi establecimiento</v-btn
          >
        </template>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'allies',
  middleware: ['auth', 'allies'],

  async asyncData({ $axios, $auth }) {
    try {
      const [user, allies] = await Promise.all([
        $axios.$get(`/user/getOneUser/${$auth.user.id}`),
        $axios.$get(`/allies/getOneByUser/${$auth.user.id}`),
      ])
      return { qr: user.data.qr, allies: allies.data || {}, failed: false }
    } catch (error) {
      return { qr: '', allies: {}, failed: true }
    }
  },
}
</script>

<style scoped>
.qr {
  display: block;
  width: 260px;
  max-width: 100%;
  margin: 0 auto;
}
</style>
