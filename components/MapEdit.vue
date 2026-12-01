<template>
  <div>
    <div id="mapbox"></div>
    <pre id="coordinates" class="coordinates"></pre>
  </div>
</template>

<script>
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
export default {
  props: {
    center: {
      type: Object,
      default: () => {
        return {
          lat: -34.603722,
          lng: -58.381592,
        }
      },
    },
    marker: {
      type: Object,
      default: () => {
        return {
          lat: -34.603722,
          lng: -58.381592,
        }
      },
    },
    zoom: {
      type: Number,
      default: 12,
    },
  },
  data() {
    return {
      access_token: process.env.MAPBOX_TOKEN,
      map: {},
    }
  },
  mounted() {
    this.createMap()
  },
  methods: {
    createMap() {
      mapboxgl.accessToken = this.access_token
      this.map = new mapboxgl.Map({
        container: 'mapbox',
        style: 'mapbox://styles/mapbox/streets-v11',
        center: this.center,
        zoom: this.zoom,
      })
      // const popup = new mapboxgl.Popup().setHTML('<h1>Hello World!</h1>')
      console.log(this.marker)
      const marker = new mapboxgl.Marker({
        draggable: true,
      })
        .setLngLat([this.marker.lng, this.marker.lat])
        //  .setPopup(popup)
        .addTo(this.map)

      // Add zoom and rotation controls to the map.
      this.map.addControl(new mapboxgl.NavigationControl())
      const vm = this
      marker.on('dragend', () => {
        const lngLat = marker.getLngLat()
        vm.draggeMarker(lngLat)
        this.map.flyTo({
          center: lngLat,
        })
        // coordinates.innerHTML = `Longitude: ${lngLat.lng}<br />Latitude: ${lngLat.lat}`
      })
    },
    draggeMarker(lngLat) {
      this.$emit('draggeMarker', [lngLat.lat, lngLat.lng])
    },
  },
}
</script>

<style>
#mapbox {
  width: 100%;
  height: 300px;
}
.coordinates {
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  position: absolute;
  bottom: 40px;
  left: 10px;
  padding: 5px 10px;
  margin: 0;
  font-size: 11px;
  line-height: 18px;
  border-radius: 3px;
}
</style>
