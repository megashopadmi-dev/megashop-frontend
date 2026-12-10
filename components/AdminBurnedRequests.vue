<template>
  <div class="bq">
    <div class="bq-head">
      <v-btn-toggle v-model="filter" mandatory rounded dense>
        <v-btn v-for="f in filters" :key="f.value" :value="f.value" small class="text-none">
          {{ f.text }} ({{ count(f.value) }})
        </v-btn>
      </v-btn-toggle>
      <v-btn rounded outlined small color="primary" class="text-none font-weight-bold" :loading="loading" @click="load">
        <v-icon left small>mdi-refresh</v-icon>
        Actualizar
      </v-btn>
    </div>

    <div v-if="loading && !requests.length" class="bq-empty">Cargando solicitudes…</div>
    <div v-else-if="!visible.length" class="bq-empty">
      <v-icon size="36" color="#c9d1e6">mdi-inbox-outline</v-icon>
      <p>No hay solicitudes {{ filter === 'all' ? '' : 'en este estado' }}.</p>
    </div>

    <v-row>
      <v-col v-for="r in visible" :key="r._id" cols="12" lg="6">
        <article class="bq-card">
          <div class="bq-card__top">
            <div>
              <span class="bq-type">
                <v-icon x-small color="#4f7cff">{{ r.type === 'vehiculo' ? 'mdi-car-side' : 'mdi-laptop' }}</v-icon>
                {{ r.type === 'vehiculo' ? 'Vehículo' : 'Tecnología' }}
              </span>
              <h3>{{ r.title }}</h3>
              <small>{{ [r.brand, r.model, r.year].filter(Boolean).join(' · ') || '—' }} · Uso: {{ r.usageTime }}</small>
            </div>
            <div class="bq-price">
              <b>{{ money(r.price) }}</b>
              <span class="bq-state" :class="`is-${r.state}`">{{ stateText[r.state] }}</span>
            </div>
          </div>

          <p class="bq-desc">{{ r.description }}</p>

          <div v-if="r.stateFunctional || r.stateFisico" class="bq-scores">
            <span class="bq-scores__who">Según el vendedor:</span>
            <span v-for="sc in scoresOf(r)" :key="sc.label" class="bq-scores__item">
              {{ sc.label }}
              <span class="bq-scores__bar"><i :style="{ width: `${sc.value * 10}%`, background: scoreColor(sc.value) }" /></span>
              <b :style="{ color: scoreColor(sc.value) }">{{ sc.value }}/10</b>
            </span>
          </div>

          <div class="bq-label">Fotos ({{ r.photos.length }})</div>
          <div class="bq-imgs">
            <a v-for="(u, i) in r.photos" :key="u" :href="u" target="_blank" rel="noopener">
              <img :src="thumb(u)" :alt="`Foto ${i + 1}`" />
            </a>
          </div>

          <div class="bq-label bq-label--doc">
            <v-icon x-small color="#b86e00">mdi-file-document-check-outline</v-icon>
            {{ r.documentType }} ({{ r.documents.length }})
          </div>
          <div class="bq-imgs">
            <a v-for="(u, i) in r.documents" :key="u" :href="u" target="_blank" rel="noopener" class="is-doc">
              <img :src="thumb(u)" :alt="`Documento ${i + 1}`" />
            </a>
          </div>

          <div class="bq-seller">
            <span><v-icon x-small>mdi-account-outline</v-icon> {{ r.sellerName }}</span>
            <span><v-icon x-small>mdi-email-outline</v-icon> {{ r.email }}</span>
            <a :href="waLink(r.whatsapp)" target="_blank" rel="noopener">
              <v-icon x-small color="#25d366">mdi-whatsapp</v-icon> {{ r.whatsapp }}
            </a>
            <span><v-icon x-small>mdi-calendar-outline</v-icon> {{ formatDate(r.createdAt) }}</span>
          </div>
          <p v-if="r.state === 'rejected' && r.adminNote" class="bq-note">Motivo: {{ r.adminNote }}</p>
          <p v-if="r.burned" class="bq-published">
            <v-icon x-small color="#15925f">mdi-check-circle</v-icon>
            Publicado en Burned ·
            <NuxtLink :to="`/burned/${r.burned}`" target="_blank">ver publicación</NuxtLink>
          </p>

          <div class="bq-actions">
            <v-btn
              v-if="!r.burned && r.state !== 'rejected'"
              small
              rounded
              depressed
              color="success"
              class="text-none font-weight-bold"
              :disabled="busy === r._id"
              @click="openPublish(r)"
            >
              <v-icon left small>mdi-check</v-icon> Aprobar y publicar
            </v-btn>
            <v-btn
              v-if="!r.burned && r.state !== 'rejected'"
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
              v-if="r.state === 'rejected'"
              small
              rounded
              text
              class="text-none"
              :loading="busy === r._id"
              @click="setState(r, 'pending', '')"
            >
              Volver a revisión
            </v-btn>
          </div>
        </article>
      </v-col>
    </v-row>

    <!-- Aprobar y publicar -->
    <v-dialog v-model="publish.open" max-width="560" persistent>
      <v-card class="bq-dialog">
        <div class="bq-dialog__bar">
          <b>Aprobar y publicar en Burned</b>
          <v-btn icon small aria-label="Cerrar" :disabled="publish.sending" @click="publish.open = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
        <v-card-text class="pt-5">
          <p class="bq-dialog__hint">
            Antes de publicar, confirma que la factura o los documentos corresponden al producto y al vendedor.
          </p>
          <v-form ref="publishForm" lazy-validation>
            <v-text-field v-model.trim="publish.name" label="Nombre en Burned" :rules="[req]" maxlength="120" outlined dense />
            <v-select
              v-model="publish.category"
              :items="categories"
              item-text="name"
              item-value="_id"
              label="Categoría"
              :loading="!categories.length"
              :rules="[req]"
              outlined
              dense
            />
            <v-row dense>
              <v-col cols="6">
                <v-text-field v-model="publish.price" label="Precio" prefix="$" type="number" :rules="[priceRule]" outlined dense />
              </v-col>
              <v-col cols="6">
                <v-text-field v-model.trim="publish.whatsapp" label="WhatsApp de contacto" :rules="[req]" outlined dense />
              </v-col>
            </v-row>
            <p v-if="publish.sellerScores" class="bq-dialog__seller">
              El vendedor calificó: funcional {{ publish.sellerScores.f }}/10 · físico {{ publish.sellerScores.p }}/10.
              Ajústalo según lo que verificaste.
            </p>
            <div class="bq-score">
              <span>Estado físico: <b>{{ publish.stateFisico }}/10</b></span>
              <v-slider v-model="publish.stateFisico" min="1" max="10" step="1" ticks hide-details color="primary" />
            </div>
            <div class="bq-score">
              <span>Estado funcional: <b>{{ publish.stateFunctional }}/10</b></span>
              <v-slider v-model="publish.stateFunctional" min="1" max="10" step="1" ticks hide-details color="primary" />
            </div>
            <v-text-field
              v-model.trim="publish.include"
              label="Incluye (accesorios)"
              placeholder="Ej. cargador, caja, manual"
              :rules="[req]"
              maxlength="300"
              outlined
              dense
              class="mt-4"
            />
            <div class="bq-label">Foto principal</div>
            <div class="bq-imgs">
              <button
                v-for="u in publish.photos"
                :key="u"
                type="button"
                class="bq-pick"
                :class="{ 'is-active': publish.image === u }"
                @click="publish.image = u"
              >
                <img :src="thumb(u)" alt="" />
              </button>
            </div>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn rounded text class="text-none" :disabled="publish.sending" @click="publish.open = false">Cancelar</v-btn>
          <v-btn rounded depressed color="success" class="text-none font-weight-bold" :loading="publish.sending" @click="confirmPublish">
            Publicar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'

export default {
  name: 'AdminBurnedRequests',
  data: () => ({
    requests: [],
    categories: [],
    loading: false,
    filter: 'pending',
    busy: null,
    filters: [
      { value: 'pending', text: 'En revisión' },
      { value: 'approved', text: 'Publicadas' },
      { value: 'rejected', text: 'Rechazadas' },
      { value: 'all', text: 'Todas' },
    ],
    stateText: { pending: 'En revisión', approved: 'Publicada', rejected: 'Rechazada' },
    publish: {
      open: false,
      sending: false,
      id: null,
      name: '',
      category: null,
      price: '',
      whatsapp: '',
      stateFisico: 8,
      stateFunctional: 8,
      sellerScores: null,
      include: '',
      image: '',
      photos: [],
    },
  }),
  computed: {
    visible() {
      return this.filter === 'all' ? this.requests : this.requests.filter((r) => r.state === this.filter)
    },
    pendingCount() {
      return this.count('pending')
    },
  },
  watch: {
    pendingCount: {
      immediate: true,
      handler(n) {
        this.$emit('pending', n)
      },
    },
  },
  mounted() {
    this.load()
  },
  methods: {
    req: (v) => !!(v && String(v).trim()) || 'Campo requerido',
    priceRule: (v) => Number(v) > 0 || 'Precio no válido',
    async load() {
      this.loading = true
      try {
        const res = await this.$axios.$get('/burned/requests')
        this.requests = (res && res.data) || []
      } catch (error) {
        this.requests = []
      } finally {
        this.loading = false
      }
    },
    async loadCategories() {
      if (this.categories.length) return
      try {
        const res = await this.$axios.$get('/category/getAll')
        this.categories = (res && res.data) || []
      } catch (error) {
        this.categories = []
      }
    },
    scoresOf(r) {
      return [
        { label: 'Funcional', value: Number(r.stateFunctional) || 0 },
        { label: 'Físico', value: Number(r.stateFisico) || 0 },
      ]
    },
    scoreColor(v) {
      if (v >= 8) return '#15925f'
      if (v >= 5) return '#e08a00'
      return '#c62828'
    },
    count(state) {
      return state === 'all' ? this.requests.length : this.requests.filter((r) => r.state === state).length
    },
    money(v) {
      return `$${(Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    thumb(url) {
      return optimizeImage(url, 200)
    },
    formatDate(value) {
      const d = this.$dayjs(value)
      return d.isValid() ? d.format('DD/MM/YYYY HH:mm') : ''
    },
    waLink(phone) {
      const n = String(phone || '').replace(/\D/g, '').replace(/^0/, '593')
      return `https://wa.me/${n.startsWith('593') ? n : `593${n}`}`
    },
    openPublish(r) {
      this.loadCategories()
      Object.assign(this.publish, {
        open: true,
        sending: false,
        id: r._id,
        name: r.title,
        category: null,
        price: r.price,
        whatsapp: r.whatsapp,
        stateFisico: r.stateFisico || 8,
        stateFunctional: r.stateFunctional || 8,
        sellerScores: r.stateFunctional && r.stateFisico ? { f: r.stateFunctional, p: r.stateFisico } : null,
        include: '',
        image: r.photos[0] || '',
        photos: r.photos,
      })
      this.$nextTick(() => this.$refs.publishForm && this.$refs.publishForm.resetValidation())
    },
    async confirmPublish() {
      if (!this.$refs.publishForm.validate()) return
      this.publish.sending = true
      try {
        const p = this.publish
        const res = await this.$axios.$post(`/burned/requests/${p.id}/publish`, {
          name: p.name,
          category: p.category,
          price: Number(p.price),
          whatsapp: p.whatsapp,
          stateFisico: p.stateFisico,
          stateFunctional: p.stateFunctional,
          include: p.include,
          image: p.image,
        })
        this.replace(res.data)
        this.publish.open = false
        this.$swal({
          icon: 'success',
          title: 'Publicado en Burned',
          text: 'El producto ya aparece en la página de Burned.',
          confirmButtonColor: '#2b4ba3',
        })
      } catch (error) {
        const msg = error && error.response && error.response.data && error.response.data.message
        this.$swal({ icon: 'error', title: 'No se pudo publicar', text: msg || 'Inténtalo de nuevo.', confirmButtonColor: '#2b4ba3' })
      } finally {
        this.publish.sending = false
      }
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
    async setState(r, state, adminNote) {
      this.busy = r._id
      try {
        const res = await this.$axios.$put(`/burned/requests/${r._id}/state`, { state, adminNote })
        this.replace(res.data)
      } catch (error) {
        this.$swal({ icon: 'error', title: 'No se pudo actualizar', confirmButtonColor: '#2b4ba3' })
      } finally {
        this.busy = null
      }
    },
    replace(updated) {
      if (!updated) return
      const i = this.requests.findIndex((x) => x._id === updated._id)
      if (i !== -1) this.$set(this.requests, i, updated)
    },
  },
}
</script>

<style lang="scss" scoped>
$ink: #1c2340;
$muted: #6b7490;
$line: #eef0f5;

.bq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}
.bq-empty {
  color: $muted;
  text-align: center;
  padding: 40px 0;
  p {
    margin: 8px 0 0;
  }
}
.bq-card {
  height: 100%;
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  padding: 16px 18px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.bq-card__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  h3 {
    font-size: 1.05rem;
    font-weight: 800;
    color: $ink;
    margin: 2px 0;
  }
  small {
    color: $muted;
  }
}
.bq-type {
  display: inline-flex;
  align-items: center;
  gap: 4px;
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
    font-size: 1.15rem;
    color: $ink;
  }
}
.bq-state {
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  white-space: nowrap;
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
.bq-scores {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0 0 6px;
  font-size: 0.8rem;
  color: #3b4260;
}
.bq-scores__who {
  color: #6b7490;
  font-weight: 600;
}
.bq-scores__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.bq-scores__bar {
  width: 70px;
  height: 6px;
  border-radius: 999px;
  background: #eef0f5;
  overflow: hidden;
  i {
    display: block;
    height: 100%;
    border-radius: inherit;
  }
}
.bq-dialog__seller {
  font-size: 0.82rem;
  color: #3b4260;
  margin: 0 0 8px;
}
.bq-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  font-weight: 700;
  color: $muted;
  margin: 8px 0 6px;
}
.bq-label--doc {
  color: #b86e00;
}
.bq-imgs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  a,
  .bq-pick {
    width: 72px;
    height: 72px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid $line;
  }
  a.is-doc {
    border-color: #f0cf8f;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.bq-pick {
  padding: 0;
  border-width: 2px !important;
  &.is-active {
    border-color: #2b4ba3 !important;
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
.bq-published {
  font-size: 0.82rem;
  color: #15925f;
  font-weight: 600;
  margin: 8px 0 0;
}
.bq-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.bq-dialog {
  border-radius: 22px !important;
}
.bq-dialog__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 14px 14px 24px;
  border-bottom: 1px solid $line;
  color: $ink;
}
.bq-dialog__hint {
  font-size: 0.85rem;
  color: #8a5300;
  background: #fff7e8;
  border-radius: 12px;
  padding: 10px 12px;
}
.bq-score {
  span {
    font-size: 0.85rem;
    color: $ink;
  }
}
</style>
