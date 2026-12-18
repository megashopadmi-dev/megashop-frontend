<template>
  <div
    ref="map"
    class="location-map"
    :style="{ height: `${height}px` }"
    role="application"
    aria-label="Mapa de ubicaciones"
  />
</template>

<script>
import 'leaflet/dist/leaflet.css'

// Loja: centro inicial cuando aún no hay ningún punto
const DEFAULT_CENTER = [-4.003565, -79.207628]

const PIN =
  '<svg viewBox="0 0 24 24" width="38" height="38"><path fill="#2b4ba3" stroke="#fff" stroke-width="1" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>'

export default {
  props: {
    // Puntos a mostrar (solo lectura): [{ latitude, longitude, mainStreet }]
    points: { type: Array, default: () => [] },
    // Punto editable: { latitude, longitude, accuracy } (v-model)
    value: { type: Object, default: null },
    editable: { type: Boolean, default: false },
    height: { type: Number, default: 220 },
  },

  watch: {
    points() {
      this.draw(true)
    },
    value() {
      // Al mover el pin a mano el mapa no debe saltar
      this.draw(!this.movedByHand)
      this.movedByHand = false
    },
  },

  async mounted() {
    // Leaflet usa window: se carga solo en el navegador
    const module = await import('leaflet')
    if (!this.$refs.map) return
    this.L = module.default || module
    this.map = this.L.map(this.$refs.map, {
      center: DEFAULT_CENTER,
      zoom: 13,
      scrollWheelZoom: this.editable,
    })
    this.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }).addTo(this.map)
    this.layer = this.L.layerGroup().addTo(this.map)
    if (this.editable) this.map.on('click', (e) => this.pick(e.latlng))
    // El tamaño cambia mientras se abre el diálogo
    if (window.ResizeObserver) {
      this.observer = new ResizeObserver(() => this.map.invalidateSize())
      this.observer.observe(this.$refs.map)
    }
    this.draw(true)
  },

  beforeDestroy() {
    if (this.observer) this.observer.disconnect()
    if (this.map) this.map.remove()
    this.map = null
  },

  methods: {
    pick(latlng) {
      const { lat, lng } = latlng.wrap()
      this.movedByHand = true
      this.$emit('input', {
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lng.toFixed(6)),
      })
    },

    draw(fit) {
      if (!this.map) return
      const { L } = this
      this.layer.clearLayers()
      const icon = L.divIcon({
        className: 'location-map__pin',
        html: PIN,
        iconSize: [38, 38],
        iconAnchor: [19, 35],
      })
      const points = this.editable
        ? [this.value].filter(Boolean)
        : this.points
      points.forEach((p) => {
        const marker = L.marker([p.latitude, p.longitude], {
          icon,
          draggable: this.editable,
          alt: p.mainStreet || 'Ubicación',
        }).addTo(this.layer)
        if (this.editable) {
          marker.on('dragend', () => this.pick(marker.getLatLng()))
        } else if (p.mainStreet) {
          // Como texto, no como HTML
          const label = document.createElement('span')
          label.textContent = p.mainStreet
          marker.bindTooltip(label, { direction: 'top', offset: [0, -32] })
        }
        if (p.accuracy) {
          L.circle([p.latitude, p.longitude], {
            radius: p.accuracy,
            color: '#4f7cff',
            weight: 1,
            fillOpacity: 0.12,
            interactive: false,
          }).addTo(this.layer)
        }
      })
      if (!fit || !points.length) return
      this.map.fitBounds(
        L.latLngBounds(points.map((p) => [p.latitude, p.longitude])),
        { padding: [40, 40], maxZoom: 16, animate: false }
      )
    },
  },
}
</script>

<style>
.location-map {
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  /* Mantiene los controles del mapa por debajo de diálogos y menús */
  position: relative;
  z-index: 0;
  background: #eef2fd;
}
.location-map__pin {
  background: none;
  border: 0;
}
</style>
