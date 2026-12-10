<template>
  <v-container>
    <div class="bq-page-head">
      <v-btn icon small nuxt to="/admin/burnerd" aria-label="Volver a Burned"><v-icon>mdi-arrow-left</v-icon></v-btn>
      <h1>Solicitudes para vender en Burned</h1>
    </div>
    <admin-burned-requests />
  </v-container>
</template>

<script>
import AdminBurnedRequests from '~/components/AdminBurnedRequests.vue'

export default {
  components: { AdminBurnedRequests },
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  head() {
    return { title: 'Solicitudes Burned' }
  },
}
</script>

<style scoped>
.bq-page-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.bq-page-head h1 {
  font-size: 1.3rem;
  font-weight: 800;
  color: #1c2340;
}
</style>
