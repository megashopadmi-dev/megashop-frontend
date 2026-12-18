<template>
  <div class="ap">
    <v-container class="pt-4 pb-12">
      <!-- Barra superior -->
      <div class="ap-top">
        <button class="ap-back" aria-label="Volver" @click="to">
          <v-icon small color="#1c2340">mdi-arrow-left</v-icon>
        </button>
        <div class="ap-top__title">
          <span class="ap-eyebrow">Mis aliados</span>
          <h1>Perfil del aliado</h1>
        </div>
        <v-spacer />
        <template v-if="allies._id">
          <v-btn
            rounded
            outlined
            color="primary"
            class="text-none font-weight-bold"
            :href="`/affiliates/product/${allies._id}`"
            target="_blank"
          >
            <v-icon left small>mdi-open-in-new</v-icon>
            Ver perfil público
          </v-btn>
          <v-btn
            rounded
            depressed
            color="primary"
            class="text-none font-weight-bold"
            @click="openEdit"
          >
            <v-icon left small>mdi-pencil-outline</v-icon>
            Editar perfil
          </v-btn>
        </template>
      </div>

      <!-- No encontrado -->
      <div v-if="!allies._id" class="ap-empty">
        <v-icon size="40" color="#2b4ba3">mdi-account-question-outline</v-icon>
        <h2>No encontramos este aliado</h2>
        <p>Puede que haya sido eliminado.</p>
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          to="/admin/affiliate"
          >Volver a Mis aliados</v-btn
        >
      </div>

      <template v-else>
        <!-- Encabezado del perfil -->
        <section class="ap-hero">
          <div class="ap-hero__banner">
            <v-img
              v-if="allies.imageProfile"
              :src="optimizeImage(allies.imageProfile, 1400)"
              height="100%"
              cover
            />
            <button class="ap-hero__edit" @click="pickImage('imageProfile')">
              <v-icon small color="#fff">mdi-camera-outline</v-icon>
              {{ allies.imageProfile ? 'Cambiar portada' : 'Agregar portada' }}
            </button>
          </div>
          <div class="ap-hero__body">
            <button
              class="ap-logo"
              :title="allies.imageCover ? 'Cambiar logo' : 'Agregar logo'"
              @click="pickImage('imageCover')"
            >
              <v-img
                v-if="allies.imageCover"
                :src="optimizeImage(allies.imageCover, 300)"
                aspect-ratio="1"
                cover
              />
              <span v-else>{{ initials }}</span>
              <span class="ap-logo__overlay">
                <v-progress-circular
                  v-if="uploading === 'imageCover'"
                  indeterminate
                  size="22"
                  width="2"
                  color="#fff"
                />
                <v-icon v-else color="#fff">mdi-camera-outline</v-icon>
              </span>
            </button>
            <div class="ap-hero__info">
              <div class="ap-hero__chips">
                <span v-if="allies.category && allies.category.name" class="ap-chip">
                  {{ allies.category.name }}
                </span>
                <span class="ap-chip" :class="state ? 'is-on' : 'is-off'">
                  <span class="ap-dot" />
                  {{ state ? 'Visible en la tienda' : 'Oculto' }}
                </span>
              </div>
              <h2 class="ap-name">{{ allies.name }}</h2>
              <p v-if="allies.direction" class="ap-addr">
                <v-icon x-small color="#6b7490">mdi-map-marker-outline</v-icon>
                {{ allies.direction }}
              </p>
            </div>
            <div class="ap-hero__state">
              <v-switch
                v-model="state"
                inset
                hide-details
                color="success"
                :loading="savingState"
                :disabled="savingState"
                :label="state ? 'Habilitado' : 'Deshabilitado'"
                @change="updateState"
              />
            </div>
          </div>
          <div v-if="uploading === 'imageProfile'" class="ap-hero__busy">
            <v-progress-circular indeterminate color="#fff" />
          </div>
        </section>

        <!-- Progreso del perfil -->
        <section v-if="missing.length" class="ap-progress">
          <div class="ap-progress__head">
            <strong>Perfil {{ completion }}% completo</strong>
            <span>Falta: {{ missing.join(', ') }}</span>
          </div>
          <v-progress-linear
            :value="completion"
            height="8"
            rounded
            color="primary"
            background-color="#eef0f5"
          />
        </section>

        <v-row class="mt-1">
          <!-- Columna izquierda -->
          <v-col cols="12" md="7">
            <section class="ap-card">
              <div class="ap-card__head">
                <h3>Información del negocio</h3>
                <button class="ap-link" @click="openEdit">Editar</button>
              </div>
              <div class="ap-field">
                <small>Descripción</small>
                <!-- eslint-disable-next-line prettier/prettier -->
                <p v-if="allies.description" class="ap-desc">{{ allies.description }}</p>
                <p v-else class="ap-muted">
                  Sin descripción. Cuenta qué ofrece el negocio.
                </p>
              </div>
              <div class="ap-grid">
                <div class="ap-field">
                  <small>Horario de atención</small>
                  <p>{{ allies.schedule || '—' }}</p>
                </div>
                <div class="ap-field">
                  <small>Dirección</small>
                  <p>{{ allies.direction || '—' }}</p>
                </div>
                <div class="ap-field">
                  <small>Categoría</small>
                  <p>
                    {{ (allies.category && allies.category.name) || '—' }}
                  </p>
                </div>
                <div class="ap-field">
                  <small>Sitio web</small>
                  <p>
                    <a
                      v-if="allies.website"
                      :href="websiteUrl(allies.website)"
                      target="_blank"
                      rel="noopener"
                      >{{ allies.website }}</a
                    >
                    <template v-else>—</template>
                  </p>
                </div>
              </div>
            </section>

            <section class="ap-card">
              <div class="ap-card__head">
                <h3>
                  Ubicaciones
                  <span class="ap-count ml-1">{{ locations.length }}</span>
                </h3>
                <button
                  v-if="locations.length"
                  class="ap-link"
                  @click="openLocation(null)"
                >
                  + Agregar
                </button>
              </div>
              <LocationMap
                v-if="mapPoints.length"
                :points="mapPoints"
                class="mb-3"
              />
              <ul v-if="locations.length" class="ap-locations">
                <li v-for="loc in locations" :key="loc._id">
                  <span class="ap-locations__icon">
                    <v-icon small color="#2b4ba3">mdi-map-marker</v-icon>
                  </span>
                  <span class="ap-locations__text">{{
                    loc.mainStreet || 'Ubicación sin nombre'
                  }}</span>
                  <a
                    v-if="mapsUrl(loc)"
                    :href="mapsUrl(loc)"
                    target="_blank"
                    rel="noopener"
                    class="ap-link"
                    >Cómo llegar</a
                  >
                  <v-btn
                    icon
                    small
                    aria-label="Editar ubicación"
                    @click="openLocation(loc)"
                  >
                    <v-icon small>mdi-pencil-outline</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    color="error"
                    aria-label="Eliminar ubicación"
                    :loading="deletingLocation === loc._id"
                    @click="deleteLocation(loc)"
                  >
                    <v-icon small>mdi-delete-outline</v-icon>
                  </v-btn>
                </li>
              </ul>
              <div v-else class="ap-noloc">
                <span class="ap-noloc__icon">
                  <v-icon color="#2b4ba3">mdi-map-marker-plus-outline</v-icon>
                </span>
                <p>
                  Agregue la ubicación GPS del local para que los clientes sepan
                  cómo llegar.
                </p>
                <v-btn
                  rounded
                  depressed
                  color="primary"
                  class="text-none font-weight-bold"
                  @click="openLocation(null)"
                >
                  <v-icon left small>mdi-crosshairs-gps</v-icon>
                  Agregar ubicación
                </v-btn>
              </div>
            </section>
          </v-col>

          <!-- Columna derecha -->
          <v-col cols="12" md="5">
            <section class="ap-card">
              <div class="ap-card__head">
                <h3>Redes y contacto</h3>
                <button class="ap-link" @click="openEdit">Editar</button>
              </div>
              <div class="ap-socials">
                <component
                  :is="s.url ? 'a' : 'div'"
                  v-for="s in socials"
                  :key="s.key"
                  :href="s.url || null"
                  :target="s.url ? '_blank' : null"
                  :rel="s.url ? 'noopener' : null"
                  class="ap-social"
                  :class="[`ap-social--${s.key}`, { 'is-empty': !s.url }]"
                >
                  <span class="ap-social__icon">
                    <TikTokIcon v-if="s.key === 'tiktok'" :size="18" />
                    <v-icon v-else small>{{ s.icon }}</v-icon>
                  </span>
                  <span class="ap-social__text">
                    <strong>{{ s.label }}</strong>
                    <small>{{ s.value || 'No agregado' }}</small>
                  </span>
                  <v-icon v-if="s.url" small color="#6b7490">mdi-open-in-new</v-icon>
                </component>
              </div>
            </section>

            <section v-if="owner" class="ap-card">
              <div class="ap-card__head">
                <h3>Cuenta del aliado</h3>
              </div>
              <ul class="ap-owner">
                <li>
                  <v-icon small color="#6b7490">mdi-account-outline</v-icon>
                  {{ owner.name }} {{ owner.lastName }}
                </li>
                <li v-if="owner.email">
                  <v-icon small color="#6b7490">mdi-email-outline</v-icon>
                  <a :href="`mailto:${owner.email}`">{{ owner.email }}</a>
                </li>
                <li v-if="owner.phone">
                  <v-icon small color="#6b7490">mdi-phone-outline</v-icon>
                  {{ owner.phone }}
                </li>
                <li v-if="owner.cedula">
                  <v-icon small color="#6b7490">mdi-card-account-details-outline</v-icon>
                  {{ owner.cedula }}
                </li>
                <li v-if="owner.city || owner.province">
                  <v-icon small color="#6b7490">mdi-city-variant-outline</v-icon>
                  {{ [owner.city, owner.province].filter(Boolean).join(', ') }}
                </li>
              </ul>
            </section>

            <section class="ap-card ap-danger">
              <div>
                <h3>Eliminar ficha del aliado</h3>
                <p>
                  Borra la ficha, sus ubicaciones y productos. La cuenta de
                  usuario se conserva (puede borrarla desde Usuarios).
                </p>
              </div>
              <v-btn
                rounded
                outlined
                color="error"
                class="text-none font-weight-bold"
                @click="deleteAllies"
              >
                <v-icon left small>mdi-delete-outline</v-icon>
                Eliminar
              </v-btn>
            </section>
          </v-col>
        </v-row>
      </template>
    </v-container>

    <input
      ref="imageInput"
      type="file"
      accept="image/png,image/jpeg,image/webp"
      class="d-none"
      @change="onImagePicked"
    />

    <LocationDialog
      v-model="locationDialog"
      :location="editingLocation"
      :default-street="allies.direction || ''"
      :saving="savingLocation"
      @save="saveLocation"
    />

    <!-- Editar perfil -->
    <v-dialog v-model="editDialog" max-width="760" persistent scrollable>
      <v-card class="ap-dialog">
        <v-card-title class="ap-dialog__title">
          <div>
            <span class="ap-eyebrow">Editar</span>
            <h3>Perfil del aliado</h3>
          </div>
          <v-spacer />
          <v-btn icon :disabled="saving" aria-label="Cerrar" @click="editDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text class="pt-2">
          <v-form ref="form" v-model="valid" lazy-validation>
            <h4 class="ap-form-title">Imágenes</h4>
            <div class="ap-uploads">
              <div class="ap-upload ap-upload--banner">
                <v-img
                  v-if="form.imageProfile"
                  :src="optimizeImage(form.imageProfile, 800)"
                  height="120"
                  cover
                  class="ap-upload__preview"
                />
                <div v-else class="ap-upload__placeholder">Portada 1200 × 400</div>
                <v-btn
                  small
                  rounded
                  depressed
                  class="text-none font-weight-bold"
                  :loading="uploading === 'form.imageProfile'"
                  @click="pickImage('imageProfile', true)"
                >
                  <v-icon left small>mdi-image-outline</v-icon>
                  {{ form.imageProfile ? 'Cambiar portada' : 'Subir portada' }}
                </v-btn>
              </div>
              <div class="ap-upload ap-upload--logo">
                <v-img
                  v-if="form.imageCover"
                  :src="optimizeImage(form.imageCover, 300)"
                  aspect-ratio="1"
                  cover
                  class="ap-upload__preview is-round"
                />
                <div v-else class="ap-upload__placeholder is-round">Logo</div>
                <v-btn
                  small
                  rounded
                  depressed
                  class="text-none font-weight-bold"
                  :loading="uploading === 'form.imageCover'"
                  @click="pickImage('imageCover', true)"
                >
                  <v-icon left small>mdi-image-outline</v-icon>
                  {{ form.imageCover ? 'Cambiar logo' : 'Subir logo' }}
                </v-btn>
              </div>
            </div>

            <h4 class="ap-form-title">Negocio</h4>
            <v-row dense>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.name"
                  :rules="[(v) => !!(v && v.trim()) || 'El nombre es requerido']"
                  label="Nombre del negocio"
                  outlined
                  dense
                  maxlength="100"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-select
                  v-model="form.category"
                  :items="categories"
                  item-text="name"
                  item-value="_id"
                  :rules="[(v) => !!v || 'Seleccione la categoría']"
                  :menu-props="{ offsetY: true, maxHeight: 300 }"
                  label="Categoría"
                  outlined
                  dense
                >
                  <template #item="{ item }">
                    <v-list-item-avatar size="28" class="my-1">
                      <v-img v-if="item.image" :src="item.image" />
                      <v-icon v-else small>mdi-tag-outline</v-icon>
                    </v-list-item-avatar>
                    <v-list-item-content>
                      <v-list-item-title class="font-weight-bold">{{
                        item.name
                      }}</v-list-item-title>
                    </v-list-item-content>
                  </template>
                </v-select>
              </v-col>
              <v-col cols="12">
                <v-textarea
                  v-model="form.description"
                  label="Descripción"
                  placeholder="Qué ofrece, especialidades, promociones para clientes Megashop…"
                  outlined
                  dense
                  auto-grow
                  rows="3"
                  counter="600"
                  :rules="[(v) => !v || v.length <= 600 || 'Máximo 600 caracteres']"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.schedule"
                  label="Horario de atención"
                  placeholder="Lun a Sáb 10:00 – 22:00"
                  prepend-inner-icon="mdi-clock-outline"
                  outlined
                  dense
                  maxlength="200"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.direction"
                  label="Dirección"
                  prepend-inner-icon="mdi-map-marker-outline"
                  outlined
                  dense
                  maxlength="200"
                />
              </v-col>
            </v-row>

            <h4 class="ap-form-title">Redes y contacto</h4>
            <v-row dense>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.whatsapp"
                  label="WhatsApp"
                  prefix="+593"
                  placeholder="9 dígitos sin el 0"
                  prepend-inner-icon="mdi-whatsapp"
                  outlined
                  dense
                  maxlength="9"
                  :rules="[(v) => !v || /^\d{9}$/.test(v) || 'Ingrese 9 dígitos sin el 0']"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="form.website"
                  label="Sitio web"
                  placeholder="www.minegocio.com"
                  prepend-inner-icon="mdi-web"
                  outlined
                  dense
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="form.facebook"
                  label="Facebook"
                  placeholder="Enlace o usuario"
                  prepend-inner-icon="mdi-facebook"
                  outlined
                  dense
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="form.instagram"
                  label="Instagram"
                  placeholder="@usuario o enlace"
                  prepend-inner-icon="mdi-instagram"
                  outlined
                  dense
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="form.tiktok"
                  label="TikTok"
                  placeholder="@usuario o enlace"
                  outlined
                  dense
                >
                  <template #prepend-inner>
                    <TikTokIcon :size="18" color="#5f6577" class="mt-1 mr-1" />
                  </template>
                </v-text-field>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn
            text
            rounded
            class="text-none"
            :disabled="saving"
            @click="editDialog = false"
            >Cancelar</v-btn
          >
          <v-btn
            rounded
            depressed
            color="primary"
            class="text-none font-weight-bold px-6"
            :loading="saving"
            :disabled="!!uploading"
            @click="save"
            >Guardar cambios</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { optimizeImage } from '~/utils/cloudinary'
import { socialUrl, websiteUrl, whatsappUrl, mapsUrl } from '~/utils/social'

const EMPTY_FORM = {
  name: '',
  category: '',
  description: '',
  schedule: '',
  direction: '',
  whatsapp: '',
  website: '',
  facebook: '',
  instagram: '',
  tiktok: '',
  imageProfile: '',
  imageCover: '',
}

export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ params, $axios }) {
    const [one, cats] = await Promise.all([
      $axios.$get(`/allies/getOneAdmin/${params.id}`).catch(() => null),
      $axios.$get('/categoryAllies/getAll').catch(() => null),
    ])
    const allies = (one && one.data) || {}
    return {
      allies,
      state: allies.state !== false,
      categories: (cats && cats.data) || [],
    }
  },

  data() {
    return {
      allies: {},
      categories: [],
      state: true,
      savingState: false,
      editDialog: false,
      valid: true,
      saving: false,
      uploading: '',
      uploadTarget: null,
      form: { ...EMPTY_FORM },
      locationDialog: false,
      editingLocation: null,
      savingLocation: false,
      deletingLocation: '',
    }
  },

  head() {
    return {
      title: this.allies.name
        ? `${this.allies.name} · Aliado | Megashop`
        : 'Aliado | Megashop',
    }
  },

  computed: {
    owner() {
      return this.allies.user && typeof this.allies.user === 'object'
        ? this.allies.user
        : null
    },
    locations() {
      return (this.allies.location || []).filter(
        (l) => l && typeof l === 'object'
      )
    },
    mapPoints() {
      return this.locations.filter(
        (l) => Number.isFinite(l.latitude) && Number.isFinite(l.longitude)
      )
    },
    initials() {
      return String(this.allies.name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('')
    },
    socials() {
      const a = this.allies
      return [
        {
          key: 'whatsapp',
          label: 'WhatsApp',
          icon: 'mdi-whatsapp',
          value: a.whatsapp ? `+593 ${a.whatsapp}` : '',
          url: whatsappUrl(a.whatsapp),
        },
        {
          key: 'facebook',
          label: 'Facebook',
          icon: 'mdi-facebook',
          value: a.facebook,
          url: socialUrl('facebook', a.facebook),
        },
        {
          key: 'instagram',
          label: 'Instagram',
          icon: 'mdi-instagram',
          value: a.instagram,
          url: socialUrl('instagram', a.instagram),
        },
        {
          key: 'tiktok',
          label: 'TikTok',
          icon: '',
          value: a.tiktok,
          url: socialUrl('tiktok', a.tiktok),
        },
        {
          key: 'website',
          label: 'Sitio web',
          icon: 'mdi-web',
          value: a.website,
          url: websiteUrl(a.website),
        },
      ]
    },
    checklist() {
      const a = this.allies
      return [
        ['portada', a.imageProfile],
        ['logo', a.imageCover],
        ['descripción', a.description],
        ['horario', a.schedule],
        ['WhatsApp', a.whatsapp],
        ['redes sociales', a.facebook || a.instagram || a.tiktok],
        ['ubicación', this.locations.length],
      ]
    },
    missing() {
      return this.checklist.filter(([, ok]) => !ok).map(([label]) => label)
    },
    completion() {
      const total = this.checklist.length
      return Math.round(((total - this.missing.length) / total) * 100)
    },
  },

  methods: {
    optimizeImage,
    websiteUrl,
    mapsUrl,

    to() {
      if (window.history.length > 1) this.$router.back()
      else this.$router.push('/admin/affiliate')
    },

    openEdit() {
      const a = this.allies
      this.form = {
        ...EMPTY_FORM,
        name: a.name || '',
        category: (a.category && a.category._id) || a.category || '',
        description: a.description || '',
        schedule: a.schedule || '',
        direction: a.direction || '',
        whatsapp: String(a.whatsapp || '')
          .replace(/\D/g, '')
          .replace(/^593/, '')
          .replace(/^0/, ''),
        website: a.website || '',
        facebook: a.facebook || '',
        instagram: a.instagram || '',
        tiktok: a.tiktok || '',
        imageProfile: a.imageProfile || '',
        imageCover: a.imageCover || '',
      }
      this.editDialog = true
      this.$nextTick(() => this.$refs.form && this.$refs.form.resetValidation())
    },

    async refresh() {
      try {
        const res = await this.$axios.$get(
          `/allies/getOneAdmin/${this.$route.params.id}`
        )
        this.allies = (res && res.data) || {}
        this.state = this.allies.state !== false
      } catch (e) {
        // Se mantiene lo que ya se muestra
      }
    },

    errorText(error, fallback) {
      const data = error && error.response && error.response.data
      return (
        (data && data.message) ||
        (data && data.errors && data.errors[0] && data.errors[0].msg) ||
        fallback
      )
    },

    async putAdmin(data) {
      return await this.$axios.$put(
        `/allies/updateAdmin/${this.allies._id}`,
        data
      )
    },

    async save() {
      if (!this.$refs.form.validate()) return
      this.saving = true
      const f = this.form
      try {
        await this.putAdmin({
          name: f.name.trim(),
          category: f.category,
          description: f.description.trim(),
          schedule: f.schedule.trim(),
          direction: f.direction.trim(),
          whatsapp: f.whatsapp.trim(),
          website: f.website.trim(),
          facebook: socialUrl('facebook', f.facebook),
          instagram: socialUrl('instagram', f.instagram),
          tiktok: socialUrl('tiktok', f.tiktok),
          imageProfile: f.imageProfile,
          imageCover: f.imageCover,
        })
        await this.refresh()
        this.editDialog = false
        this.$swal({
          icon: 'success',
          title: 'Perfil actualizado',
          timer: 1600,
          showConfirmButton: false,
        })
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo guardar',
          text: this.errorText(error, 'Revise los datos e inténtelo de nuevo.'),
        })
      } finally {
        this.saving = false
      }
    },

    openLocation(location) {
      this.editingLocation = location
      this.locationDialog = true
    },

    async saveLocation(data) {
      const editing = this.editingLocation
      this.savingLocation = true
      try {
        if (editing)
          await this.$axios.$put(`/location/updateAdmin/${editing._id}`, data)
        else
          await this.$axios.$post(
            `/location/createAdmin/${this.allies._id}`,
            data
          )
        await this.refresh()
        this.locationDialog = false
        this.$swal({
          icon: 'success',
          title: editing ? 'Ubicación actualizada' : 'Ubicación agregada',
          timer: 1600,
          showConfirmButton: false,
        })
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo guardar la ubicación',
          text: this.errorText(error, 'Inténtelo de nuevo.'),
        })
      } finally {
        this.savingLocation = false
      }
    },

    async deleteLocation(location) {
      const result = await this.$swal({
        title: '¿Eliminar esta ubicación?',
        text: location.mainStreet || '',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6b7490',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
      })
      if (!result.isConfirmed) return
      this.deletingLocation = location._id
      try {
        await this.$axios.$delete(`/location/deleteAdmin/${location._id}`)
        await this.refresh()
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo eliminar la ubicación',
          text: this.errorText(error, 'Inténtelo de nuevo.'),
        })
      } finally {
        this.deletingLocation = ''
      }
    },

    pickImage(field, inForm = false) {
      if (this.uploading) return
      this.uploadTarget = { field, inForm }
      this.$refs.imageInput.click()
    },

    async onImagePicked(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file || !this.uploadTarget) return
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
        this.$swal({
          icon: 'warning',
          title: 'Formato no válido',
          text: 'Elija una imagen JPG, PNG o WEBP.',
        })
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        this.$swal({
          icon: 'warning',
          title: 'Imagen demasiado grande',
          text: 'La imagen debe pesar como máximo 5 MB.',
        })
        return
      }
      const { field, inForm } = this.uploadTarget
      this.uploading = inForm ? `form.${field}` : field
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
        const uploaded = await this.$cloudinary.upload(dataUrl, {
          folder: 'allies',
          uploadPreset: 'megashop_unsigned',
        })
        if (inForm) {
          this.form[field] = uploaded.secure_url
        } else {
          await this.putAdmin({ [field]: uploaded.secure_url })
          await this.refresh()
          this.$swal({
            icon: 'success',
            title: field === 'imageCover' ? 'Logo actualizado' : 'Portada actualizada',
            timer: 1500,
            showConfirmButton: false,
          })
        }
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo subir la imagen',
          text: this.errorText(error, 'Inténtelo de nuevo.'),
        })
      } finally {
        this.uploading = ''
      }
    },

    async updateState(value) {
      this.savingState = true
      try {
        await this.$axios.$put(`/allies/updateState/${this.allies._id}`, {
          state: value,
        })
        this.allies = { ...this.allies, state: value }
        this.$swal({
          icon: 'success',
          title: value ? 'Aliado visible en la tienda' : 'Aliado oculto',
          timer: 1500,
          showConfirmButton: false,
        })
      } catch (error) {
        this.state = !value
        this.$swal({
          icon: 'error',
          title: 'No se pudo cambiar el estado',
          text: this.errorText(error, 'Inténtelo de nuevo.'),
        })
      } finally {
        this.savingState = false
      }
    },

    deleteAllies() {
      this.$swal({
        title: `¿Eliminar la ficha de ${this.allies.name}?`,
        text: 'Se borrarán su perfil, ubicaciones y productos. Esta acción no se puede deshacer.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6b7490',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (!result.isConfirmed) return
        try {
          await this.$axios.$delete(`/allies/deleteAdmin/${this.allies._id}`)
          this.$swal({
            icon: 'success',
            title: 'Ficha eliminada',
            timer: 1500,
            showConfirmButton: false,
          })
          this.$router.push('/admin/affiliate')
        } catch (error) {
          this.$swal({
            icon: 'error',
            title: 'No se pudo eliminar',
            text: this.errorText(error, 'Inténtelo de nuevo.'),
          })
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
$ink: #1c2340;
$muted: #6b7490;
$primary: #2b4ba3;
$accent: #4f7cff;
$line: #eef0f5;

.ap-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;

  h1 {
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: $ink;
    line-height: 1.1;
  }
}
.ap-back {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #fff;
  border: 1px solid $line;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover {
    box-shadow: 0 8px 18px -10px rgba(43, 75, 163, 0.6);
  }
}
.ap-eyebrow {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
}

/* Encabezado */
.ap-hero {
  position: relative;
  background: #fff;
  border: 1px solid $line;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 30px 60px -45px rgba(28, 35, 64, 0.45);
}
.ap-hero__banner {
  position: relative;
  height: 210px;
  background: linear-gradient(135deg, $primary, $accent);
}
.ap-hero__edit {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(28, 35, 64, 0.55);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
  backdrop-filter: blur(4px);
  &:hover {
    background: rgba(28, 35, 64, 0.75);
  }
}
.ap-hero__busy {
  position: absolute;
  inset: 0 0 auto 0;
  height: 210px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(28, 35, 64, 0.35);
}
.ap-hero__body {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 18px;
  padding: 0 24px 20px;
}
.ap-logo {
  position: relative;
  width: 116px;
  height: 116px;
  margin-top: -58px;
  border-radius: 50%;
  overflow: hidden;
  background: #eaf0ff;
  border: 5px solid #fff;
  box-shadow: 0 16px 30px -18px rgba(28, 35, 64, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $primary;
  font-size: 2rem;
  font-weight: 800;

  .v-image {
    width: 100%;
    height: 100%;
  }
  &:hover .ap-logo__overlay {
    opacity: 1;
  }
}
.ap-logo__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(28, 35, 64, 0.45);
  opacity: 0;
  transition: opacity 0.2s ease;
}
.ap-hero__info {
  flex: 1 1 260px;
  padding-top: 12px;
}
.ap-hero__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ap-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;

  &.is-on {
    background: #e6f7ef;
    color: #15925f;
  }
  &.is-off {
    background: #fdecec;
    color: #c62828;
  }
}
.ap-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.ap-name {
  margin-top: 6px;
  font-size: clamp(1.5rem, 2.6vw, 2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $ink;
  line-height: 1.15;
}
.ap-addr {
  margin: 4px 0 0;
  color: $muted;
  font-size: 0.88rem;
}
.ap-hero__state {
  padding-bottom: 4px;
  ::v-deep .v-label {
    font-size: 0.85rem;
    font-weight: 700;
    color: $ink;
  }
}

/* Progreso */
.ap-progress {
  margin-top: 16px;
  padding: 14px 18px;
  background: #fff;
  border: 1px solid $line;
  border-radius: 18px;
}
.ap-progress__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 0.85rem;

  strong {
    color: $ink;
  }
  span {
    color: $muted;
  }
}

/* Tarjetas */
.ap-card {
  background: #fff;
  border: 1px solid $line;
  border-radius: 20px;
  padding: 18px 20px;
  margin-bottom: 16px;
}
.ap-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;

  h3 {
    font-size: 1rem;
    font-weight: 800;
    color: $ink;
  }
}
.ap-link {
  font-size: 0.82rem;
  font-weight: 700;
  color: $primary;
  text-decoration: none;
}
.ap-count {
  min-width: 26px;
  text-align: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eef2fd;
  color: $primary;
  font-size: 0.75rem;
  font-weight: 700;
}
.ap-field {
  margin-bottom: 12px;

  small {
    display: block;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: $muted;
    margin-bottom: 2px;
  }
  p {
    margin: 0;
    color: $ink;
    font-size: 0.92rem;
    word-break: break-word;
  }
  a {
    color: $primary;
  }
}
.ap-desc {
  white-space: pre-line;
  line-height: 1.55;
}
.ap-muted {
  color: $muted !important;
  font-size: 0.88rem;
}
.ap-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;
  padding-top: 12px;
  border-top: 1px solid $line;
}
.ap-locations {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 8px;

  li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background: #f6f8fc;
    border-radius: 14px;
  }
}
.ap-locations__icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ap-locations__text {
  flex: 1;
  font-size: 0.88rem;
  color: $ink;
}

@media (max-width: 600px) {
  .ap-locations li {
    flex-wrap: wrap;
  }
  /* La dirección ocupa la primera línea y las acciones bajan a la segunda */
  .ap-locations__text {
    flex: 1 1 calc(100% - 40px);
  }
  .ap-locations .ap-link {
    margin-left: 40px;
    margin-right: auto;
  }
}
.ap-noloc {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 22px 16px;
  text-align: center;
  background: #f6f8fc;
  border: 1px dashed #d8dde9;
  border-radius: 16px;

  p {
    margin: 0;
    max-width: 340px;
    font-size: 0.88rem;
    color: $muted;
  }
}
.ap-noloc__icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* Redes */
.ap-socials {
  display: grid;
  gap: 8px;
}
.ap-social {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid $line;
  border-radius: 14px;
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:not(.is-empty):hover {
    border-color: $primary;
    transform: translateY(-1px);
  }
  &.is-empty {
    background: #fafbfd;
    .ap-social__icon {
      filter: grayscale(1);
      opacity: 0.55;
    }
  }
}
.ap-social__icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.ap-social__text {
  flex: 1;
  min-width: 0;

  strong {
    display: block;
    font-size: 0.88rem;
    color: $ink;
  }
  small {
    display: block;
    font-size: 0.76rem;
    color: $muted;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.ap-social--whatsapp .ap-social__icon {
  background: #e7f8ee;
  color: #25d366;
  .v-icon {
    color: #25d366;
  }
}
.ap-social--facebook .ap-social__icon {
  background: #e8f0fe;
  .v-icon {
    color: #1877f2;
  }
}
.ap-social--instagram .ap-social__icon {
  background: #fdecf3;
  .v-icon {
    color: #e1306c;
  }
}
.ap-social--tiktok .ap-social__icon {
  background: #111;
  color: #fff;
}
.ap-social--website .ap-social__icon {
  background: #eef2fd;
  .v-icon {
    color: $primary;
  }
}

.ap-owner {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 8px;

  li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.88rem;
    color: $ink;
    word-break: break-all;
  }
  a {
    color: $primary;
    text-decoration: none;
  }
}

.ap-danger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  border-color: #f6d5d5;
  background: #fffafa;

  h3 {
    font-size: 0.95rem;
    font-weight: 800;
    color: #b42318;
  }
  p {
    margin: 4px 0 0;
    font-size: 0.8rem;
    color: $muted;
    max-width: 300px;
  }
}

.ap-empty {
  text-align: center;
  padding: 56px 20px;
  background: #fff;
  border: 1px dashed #d8dde9;
  border-radius: 24px;

  h2 {
    font-size: 1.2rem;
    font-weight: 800;
    color: $ink;
    margin-top: 10px;
  }
  p {
    color: $muted;
  }
}

/* Diálogo */
.ap-dialog {
  border-radius: 22px !important;
}
.ap-dialog__title {
  h3 {
    font-size: 1.2rem;
    font-weight: 800;
    color: $ink;
    line-height: 1.1;
  }
}
.ap-form-title {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $muted;
  margin: 8px 0 10px;
}
.ap-uploads {
  display: grid;
  grid-template-columns: 1fr 150px;
  gap: 14px;
  margin-bottom: 8px;
}
.ap-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border: 1px dashed #d8dde9;
  border-radius: 16px;
}
.ap-upload__preview {
  width: 100%;
  border-radius: 12px;
  &.is-round {
    width: 90px;
    height: 90px;
    border-radius: 50%;
  }
}
.ap-upload__placeholder {
  width: 100%;
  height: 120px;
  border-radius: 12px;
  background: linear-gradient(135deg, #eef2fd, #e3eaff);
  color: $muted;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-round {
    width: 90px;
    height: 90px;
    border-radius: 50%;
  }
}

@media (max-width: 600px) {
  .ap-hero__banner,
  .ap-hero__busy {
    height: 150px;
  }
  .ap-hero__body {
    padding: 0 16px 16px;
  }
  .ap-logo {
    width: 96px;
    height: 96px;
    margin-top: -48px;
  }
  .ap-grid {
    grid-template-columns: 1fr;
  }
  .ap-uploads {
    grid-template-columns: 1fr;
  }
}
</style>
