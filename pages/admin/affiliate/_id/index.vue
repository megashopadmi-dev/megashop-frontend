<template>
  <v-container>
    <v-card class="mx-auto" tile>
      <v-img height="250px" cover :src="allies.imageProfile"></v-img>
      <v-col class="d-flex justify-center mb-6" flat tile>
        <v-avatar
          size="200"
          class="justify-center"
          style="position: absolute; top: 130px"
        >
          <v-img height="200px" :src="allies.imageCover"></v-img>
        </v-avatar>
      </v-col>
      <v-list-item color="rgba(0, 0, 0, .4)">
        <v-list-item-content class="d-flex justify-center mb-6" flat tile>
          <v-list-item-title class="d-flex justify-center mt-8" flat tile>
            <h1>{{ allies.name }}</h1></v-list-item-title
          >
          <v-list-item-subtitle class="d-flex justify-center" flat tile
            >{{ allies.direction }}
          </v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
      <v-col cols="12" class="d-flex justify-center" flat tile>
        <v-row no-gutters class="d-flex justify-center">
          <v-col class="d-flex justify-center">
            <div>
              <a class="white--text" :href="allies.facebook" target="_blank">
                <img width="30" src="/social/facebook.png" />
              </a>
              <a
                class="white--text"
                target="_blank"
                @click="sentToWhatsapp(allies.whatsapp)"
              >
                <img width="30" src="/social/whatsapp.png" />
              </a>
              <a class="white--text" :href="allies.instagram" target="_blank">
                <img width="30" src="/social/instagram.png" />
              </a>
            </div>
          </v-col>
        </v-row>
      </v-col>
      <v-col cols="12" class="d-flex justify-center" flat tile>
        <v-row no-gutters class="d-flex justify-center">
          <v-col class="d-flex justify-center">
            <div>
              <v-chip :color="getColor(allies.state)" dark>{{
                getText(allies.state)
              }}</v-chip>
            </div>
          </v-col>
        </v-row>
      </v-col>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-switch
          v-model="switch1"
          class="my-8 mr-8"
          label="Estado"
          :color="getColor(allies.state)"
          hide-details
          inset
          @click="updateState(allies)"
        ></v-switch>

        <v-btn
          color="red"
          depress
          class="white--text text-capitalize"
          @click="deleteAllies(allies)"
        >
          Eliminar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ params, $axios }) {
    try {
      const allies = await $axios.$get(`/allies/getOneAdmin/${params.id}`)

      return {
        allies: allies.data,
      }
    } catch (error) {
      return {
        allies: {},
      }
    }
  },

  data() {
    return {
      switch1: true,
      loading: false,
      id: '',
      allies: {},
    }
  },

  methods: {
    async updateState(allies) {
      try {
        this.loading = true

        await this.$axios({
          method: 'put',
          url: `/allies/updateState/${allies._id}`,
          data: {
            state: this.switch1,
          },
        })

        this.loading = false
        this.getAllies()
        this.$swal(
          'Actualizado!',
          `Estado actualizado correctamente`,
          'success'
        )
      } catch (error) {
        this.loading = false

        this.$swal({
          icon: 'error',
          position: 'center',
          title: 'Error al actualizar el Estado',
          text: 'Por favor intentelo nuevamente',
          showConfirmButton: false,
          showCloseButton: false,
          timer: 3000,
        })
      }
    },

    async getAllies() {
      try {
        const alliesData = await this.$axios.$get(
          `/allies/getOneAdmin/${this.$route.params.id}`
        )

        this.allies = alliesData.data
        this.switch1 = this.allies.state
      } catch (error) {
        this.allies = {}
      }
    },

    to() {
      this.$router.back()
    },

    deleteAllies(allies) {
      this.$swal({
        title: `¿Eliminar el Aliado: ${allies.name} ?`,
        text: 'Esta acción eliminar definitivamente al aliado seleccionado',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/allies/deleteAdmin/${allies._id}`)

            this.$router.back()
            this.$swal('Eliminado!', `Aliado eliminado`, 'success')
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },

    getColor(state) {
      if (state) {
        this.switch1 = true
        return 'green accent-5'
      } else {
        this.switch1 = false
        return 'red accent-3'
      }
    },
    getText(text) {
      if (text) {
        return 'Habilitado'
      } else return 'Inabilitado'
    },
  },
}
</script>

<style></style>
