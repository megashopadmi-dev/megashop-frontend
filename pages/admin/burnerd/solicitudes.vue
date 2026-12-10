<template>
  <v-container>
    <div class="bq-head">
      <div>
        <v-btn icon small nuxt to="/admin/burnerd" aria-label="Volver a Burned"><v-icon>mdi-arrow-left</v-icon></v-btn>
        <h1>Solicitudes para vender en Burned</h1>
      </div>
      <v-btn-toggle v-model="filter" mandatory rounded dense>
        <v-btn v-for="f in filters" :key="f.value" :value="f.value" small class="text-none">
          {{ f.text }} ({{ count(f.value) }})
        </v-btn>
      </v-btn-toggle>
    </div>

    <p v-if="!visible.length" class="bq-empty">No hay solicitudes {{ filter === 'all' ? '' : 'en este estado' }}.</p>

    <v-row>
      <v-col v-for="r in visible" :key="r._id" cols="12" lg="6">
        <v-card outlined class="bq-card">
          <div class="bq-card__top">
            <div>
              <span class="bq-type">{{ r.type === 'vehiculo' ? 'Vehículo' : 'Tecnología' }}</span>
              <h2>{{ r.title }}</h2>
              <small>{{ [r.brand, r.model, r.year].filter(Boolean).join(' · ') || '—' }} · Uso: {{ r.usageTime }}</small>
            </div>
            <div class="bq-price">
              <b>${{ Number(r.price).toFixed(2) }}</b>
              <span class="bq-state" :class="`is-${r.state}`">{{ stateText[r.state] }}</span>
            </div>
          </div>

          <p class="bq-desc">{{ r.description }}</p>

          <div class="bq-label">Fotos</div>
          <div class="bq-imgs">
            <a v-for="(u, i) in r.photos" :key="u" :href="u" target="_blank" rel="noopener">
              <img :src="thumb(u)" :alt="`Foto ${i + 1}`" />
            </a>
          </div>

          <div class="bq-label bq-label--doc">
            <v-icon x-small color="#b86e00">mdi-file-document-check-outline</v-icon>
            {{ r.documentType }}
          </div>
          <div class="bq-imgs">
            <a v-for="(u, i) in r.documents" :key="u" :href="u" target="_blank" rel="noopener" class="is-doc">
              <img :src="thumb(u)" :alt="`Documento ${i + 1}`" />
            </a>
          </div>

          <div class="bq-seller">
            <span><v-icon x-small>mdi-account-outline</v-icon> {{ r.sellerName }}</span>
            <span><v-icon x-small>mdi-email-outline</v-icon> {{ r.email }}</span>
            <a :href="waLink(r)" target="_blank" rel="noopener">
              <v-icon x-small color="#25d366">mdi-whatsapp</v-icon> {{ r.whatsapp }}
            </a>
            <span><v-icon x-small>mdi-calendar-outline</v-icon> {{ formatDate(r.createdAt) }}</span>
          </div>
          <p v-if="r.adminNote" class="bq-note">Nota: {{ r.adminNote }}</p>

          <v-card-actions class="px-0 pb-0">
            <v-btn
              v-if="r.state !== 'approved'"
              small
              rounded
              depressed
              color="success"
              class="text-none"
              :loading="busy === r._id"
              @click="setState(r, 'approved')"
            >
              <v-icon left small>mdi-check</v-icon> Aprobar
            </v-btn>
            <v-btn
              v-if="r.state !== 'rejected'"
              small
              rounded
              outlined
              color="error"
              class="text-none"
              :disabled="busy === r._id"
              @click="reject(r)"
            >
              <v-icon left small>mdi-close</v-icon> Rechazar
            </v-btn>
            <v-btn
              v-if="r.state !== 'pending'"
              small
              rounded
              text
              class="text-none"
              :disabled="busy === r._id"
              @click="setState(r, 'pending')"
            >
              Volver a revisión
            </v-btn>
            <v-spacer />
            <v-btn v-if="r.state === 'approved'" small rounded text color="primary" class="text-none" nuxt to="/admin/burnerd">
              Publicar en Burned
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'

export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const res = await $axios.$get('/burned/requests')
      return { requests: (res && res.data) || [] }
    } catch (error) {
      return { requests: [] }
    }
  },
  data: () => ({
    requests: [],
    filter: 'pending',
    busy: null,
    filters: [
      { value: 'pending', text: 'En revisión' },
      { value: 'approved', text: 'Aprobadas' },
      { value: 'rejected', text: 'Rechazadas' },
      { value: 'all', text: 'Todas' },
    ],
    stateText: { pending: 'En revisión', approved: 'Aprobada', rejected: 'Rechazada' },
  }),
  head() {
    return { title: 'Solicitudes Burned' }
  },
  computed: {
    visible() {
      return this.filter === 'all' ? this.requests : this.requests.filter((r) => r.state === this.filter)
    },
  },
  methods: {
    count(state) {
      return state === 'all' ? this.requests.length : this.requests.filter((r) => r.state === state).length
    },
    thumb(url) {
      return optimizeImage(url, 200)
    },
    formatDate(value) {
      const d = this.$dayjs(value)
      return d.isValid() ? d.format('DD/MM/YYYY HH:mm') : ''
    },
    waLink(r) {
      const n = String(r.whatsapp || '').replace(/\D/g, '').replace(/^0/, '593')
      return `https://wa.me/${n}`
    },
    async reject(r) {
      const { isConfirmed, value } = await this.$swal({
        title: 'Rechazar solicitud',
        input: 'text',
        inputLabel: 'Motivo (se le envía al vendedor)',
        inputPlaceholder: 'Ej. La factura no es legible',
        showCancelButton: true,
        confirmButtonText: 'Rechazar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#c62828',
      })
      if (isConfirmed) this.setState(r, 'rejected', value || '')
    },
    async setState(r, state, adminNote = r.adminNote || '') {
      this.busy = r._id
      try {
        const res = await this.$axios.$put(`/burned/requests/${r._id}/state`, { state, adminNote })
        const i = this.requests.findIndex((x) => x._id === r._id)
        if (i !== -1) this.$set(this.requests, i, res.data)
      } catch (error) {
        this.$swal({ icon: 'error', title: 'No se pudo actualizar', confirmButtonColor: '#2b4ba3' })
      } finally {
        this.busy = null
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.bq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
  > div {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  h1 {
    font-size: 1.3rem;
    font-weight: 800;
    color: #1c2340;
  }
}
.bq-empty {
  color: #6b7490;
  text-align: center;
  padding: 40px 0;
}
.bq-card {
  border-radius: 18px !important;
  padding: 16px 18px;
  height: 100%;
}
.bq-card__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  h2 {
    font-size: 1.08rem;
    font-weight: 800;
    color: #1c2340;
    margin: 2px 0;
  }
  small {
    color: #6b7490;
  }
}
.bq-type {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #4f7cff;
}
.bq-price {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  b {
    font-size: 1.2rem;
    color: #1c2340;
  }
}
.bq-state {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  &.is-pending {
    color: #b86e00;
    background: #fff4e0;
  }
  &.is-approved {
    color: #15925f;
    background: #e3f6ee;
  }
  &.is-rejected {
    color: #c62828;
    background: #fdecec;
  }
}
.bq-desc {
  color: #3b4260;
  font-size: 0.88rem;
  margin: 10px 0;
  white-space: pre-line;
}
.bq-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: #6b7490;
  margin: 8px 0 6px;
}
.bq-label--doc {
  color: #b86e00;
}
.bq-imgs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  a {
    width: 72px;
    height: 72px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #eef0f5;
    &.is-doc {
      border-color: #f0cf8f;
    }
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.bq-seller {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 12px;
  font-size: 0.82rem;
  color: #3b4260;
  a {
    color: #15925f;
    text-decoration: none;
    font-weight: 700;
  }
}
.bq-note {
  font-size: 0.8rem;
  color: #c62828;
  margin: 6px 0 0;
}
</style>
