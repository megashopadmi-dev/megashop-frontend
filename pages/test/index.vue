<template>
  <v-container>
    <v-row justify="center">
      <v-dialog v-model="dialog" persistent max-width="800px">
        <template #activator="{ on, attrs }">
          <v-btn color="primary" dark v-bind="attrs" v-on="on">
            Open Dialog
          </v-btn>
        </template>
        <v-card>
          <v-card-title>
            <span class="text-h5">User Profile</span>
          </v-card-title>
          <v-card-text>
            <v-container>
              <v-row>
                <v-col cols="6">
                  <div id="map" class="text-center">
                    <Map />
                  </div>
                </v-col>
                <v-col class="mt-6" cols="6">
                  <v-text-field
                    v-model="latitudNewLocation"
                    readonly
                    label="Latitud"
                    outlined
                    dense
                  ></v-text-field>
                  <v-text-field
                    v-model="longitudNewLocation"
                    readonly
                    label="Longitud"
                    outlined
                    dense
                  ></v-text-field>

                  <v-text-field
                    v-model="mainStreetNewLocation"
                    readonly
                    label="Calle Principal"
                    outlined
                    dense
                  ></v-text-field>
                  <v-card-actions>
                    <v-spacer></v-spacer>

                    <v-btn
                      color="blue"
                      depressed
                      class="white--text text-capitalize"
                      dark
                      @click="editLocation()"
                    >
                      Editar Ubicación
                    </v-btn>

                    <v-btn
                      color="red"
                      depress
                      class="white--text text-capitalize"
                      @click="deleteLocation(allies)"
                    >
                      Eliminar ubicacion
                    </v-btn>
                  </v-card-actions>
                </v-col>
              </v-row>
            </v-container>
            <small>*indicates required field</small>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="blue darken-1" text @click="dialog = false">
              Close
            </v-btn>
            <v-btn color="blue darken-1" text @click="dialog = false">
              Save
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
      <pre>
      {{ categories }}
    </pre
      >
    </v-row>
  </v-container>
</template>

<script>
export default {
  async asyncData({ $axios }) {
    try {
      const categories = await $axios.$get(`/category/getAll`)

      return {
        categories: categories.data,
      }
    } catch (error) {
      return {
        categories: [],
      }
    }
  },

  data: () => ({
    dialog: false,
    // New Establishment Location
    coordinatesNewLocation: [-79.207628, -4.003565],
    longitudNewLocation: 0,
    latitudNewLocation: 0,
    mainStreetNewLocation: '',
  }),

  created() {
    this.$axios.$get(`/category/getAll`).then((response) => {})
  },
  methods: {},
}
</script>

<style></style>
