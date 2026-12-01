import Vue from 'vue'
import Mapbox from 'mapbox-gl'
import {
  MglMap,
  MglMarker,
  MglGeolocateControl,
  MglNavigationControl,
} from 'vue-mapbox'

Vue.component('MglMap', MglMap)
Vue.component('MglMarker', MglMarker)
Vue.component('MglGeolocateControl', MglGeolocateControl)
Vue.component('MglNavigationControl', MglNavigationControl)

Vue.prototype.$mapbox = Mapbox
