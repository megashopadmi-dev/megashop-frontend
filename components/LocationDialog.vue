<template>
  <v-dialog
    :value="value"
    max-width="620"
    persistent
    scrollable
    @input="$emit('input', $event)"
  >
    <v-card class="ld">
      <v-card-title class="ld__title">
        <h3>{{ location ? 'Editar ubicación' : 'Agregar ubicación' }}</h3>
        <v-spacer />
        <v-btn icon :disabled="saving" aria-label="Cerrar" @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="pt-2">
        <v-btn
          block
          large
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          :loading="locating"
          :disabled="saving"
          @click="useGps"
        >
          <v-icon left>mdi-crosshairs-gps</v-icon>
          Usar mi ubicación GPS
        </v-btn>
        <p class="ld__hint">
          Úselo si está en el local. Si no, toque el mapa o arrastre el pin.
        </p>

        <v-alert
          v-if="notice.text"
          dense
          text
          :type="notice.type"
          class="ld__notice"
          >{{ notice.text }}</v-alert
        >

        <LocationMap v-if="value" v-model="point" editable :height="280" />

        <v-form ref="form" class="mt-5" @submit.prevent="save">
          <v-text-field
            v-model="coordinates"
            label="Coordenadas (latitud, longitud)"
            placeholder="-4.003565, -79.207628"
            hint="Puede pegarlas desde Google Maps"
            persistent-hint
            prepend-inner-icon="mdi-crosshairs"
            outlined
            dense
            class="mb-3"
            :rules="[
              (v) => !!parse(v) || 'Marque el punto o escriba latitud, longitud',
            ]"
            @input="onCoordinates"
          />
          <v-text-field
            v-model="mainStreet"
            label="Dirección o referencia"
            placeholder="Av. Principal y Calle 2, junto al parque"
            prepend-inner-icon="mdi-map-marker-outline"
            outlined
            dense
            maxlength="200"
            :rules="[
              (v) => !!(v && v.trim()) || 'Ingrese la dirección o referencia',
            ]"
          />
        </v-form>
      </v-card-text>

      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn text rounded class="text-none" :disabled="saving" @click="close"
          >Cancelar</v-btn
        >
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold px-6"
          :loading="saving"
          :disabled="locating"
          @click="save"
          >Guardar</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
const GPS_ERRORS = {
  1: 'El navegador no tiene permiso para usar la ubicación. Actívelo en el candado de la barra de direcciones e inténtelo de nuevo.',
  2: 'No se pudo obtener la ubicación. Revise que el GPS esté activado o marque el punto en el mapa.',
  3: 'El GPS tardó demasiado. Inténtelo de nuevo o marque el punto en el mapa.',
}

export default {
  props: {
    value: { type: Boolean, default: false },
    // Ubicación a editar; null para agregar una nueva
    location: { type: Object, default: null },
    defaultStreet: { type: String, default: '' },
    saving: { type: Boolean, default: false },
  },

  data() {
    return {
      point: null,
      coordinates: '',
      mainStreet: '',
      locating: false,
      notice: { type: 'info', text: '' },
    }
  },

  watch: {
    value(open) {
      // Descarta una lectura de GPS pendiente de una apertura anterior
      this.request = (this.request || 0) + 1
      this.locating = false
      if (!open) return
      const l = this.location
      this.notice = { type: 'info', text: '' }
      this.point = l ? { latitude: l.latitude, longitude: l.longitude } : null
      this.coordinates = l ? `${l.latitude}, ${l.longitude}` : ''
      this.mainStreet = l ? l.mainStreet || '' : this.defaultStreet
      this.$nextTick(
        () => this.$refs.form && this.$refs.form.resetValidation()
      )
    },
    point(p) {
      if (!p) return
      const current = this.parse(this.coordinates)
      if (
        !current ||
        current.latitude !== p.latitude ||
        current.longitude !== p.longitude
      )
        this.coordinates = `${p.latitude}, ${p.longitude}`
    },
  },

  methods: {
    close() {
      this.$emit('input', false)
    },

    parse(text) {
      const m = String(text || '')
        .trim()
        .match(/^\(?\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*\)?$/)
      if (!m) return null
      const latitude = Number(m[1])
      const longitude = Number(m[2])
      if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null
      return { latitude, longitude }
    },

    onCoordinates(text) {
      this.point = this.parse(text)
    },

    useGps() {
      if (!navigator.geolocation) {
        this.notice = { type: 'warning', text: GPS_ERRORS[2] }
        return
      }
      const request = (this.request = (this.request || 0) + 1)
      this.locating = true
      this.notice = { type: 'info', text: '' }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (request !== this.request) return
          this.locating = false
          const accuracy = Math.round(coords.accuracy)
          this.point = {
            latitude: Number(coords.latitude.toFixed(6)),
            longitude: Number(coords.longitude.toFixed(6)),
            accuracy,
          }
          this.notice =
            accuracy > 100
              ? {
                  type: 'warning',
                  text: `Ubicación aproximada (±${accuracy} m). Ajuste el pin en el mapa o use un celular con GPS.`,
                }
              : {
                  type: 'success',
                  text: `Ubicación obtenida (±${accuracy} m).`,
                }
        },
        (error) => {
          if (request !== this.request) return
          this.locating = false
          this.notice = {
            type: 'warning',
            text: GPS_ERRORS[error.code] || GPS_ERRORS[2],
          }
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      )
    },

    save() {
      if (this.saving || !this.$refs.form.validate()) return
      this.$emit('save', {
        ...this.parse(this.coordinates),
        mainStreet: this.mainStreet.trim(),
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.ld {
  border-radius: 22px !important;
}
.ld__title h3 {
  font-size: 1.2rem;
  font-weight: 800;
  color: #1c2340;
}
.ld__hint {
  margin: 8px 0 14px;
  text-align: center;
  font-size: 0.82rem;
  color: #6b7490;
}
.ld__notice {
  font-size: 0.85rem;
}
</style>
