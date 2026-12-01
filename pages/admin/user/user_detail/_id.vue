<template>
  <v-container>
    <v-sheet outlined color="blue" rounded>
      <v-card>
        <v-toolbar color="blue" outlined elevation="0" dark dense flat>
          <v-btn
            depressed
            color="light-blue"
            dark
            class="text-capitalize"
            nuxt
            @click="to"
          >
            <v-icon left> mdi-arrow-left </v-icon>
          </v-btn>
          <v-toolbar-title class="h5 ml-2"
            >Detalles del Usuario</v-toolbar-title
          >
        </v-toolbar>
        <v-row class="pa-4">
          <v-col cols="4">
            <v-card elevation="24" max-width="444" class="mx-auto">
              <v-system-bar lights-out></v-system-bar>
              <v-sheet height="100%" tile>
                <v-row class="fill-height" align="center" justify="center">
                  <v-img
                    lazy-src="https://picsum.photos/id/11/10/6"
                    max-height="100%"
                    max-width="250"
                    :src="user.imageProfile"
                  ></v-img>
                </v-row>
              </v-sheet>
            </v-card>
          </v-col>
          <v-col cols="8">
            <v-row>
              <h1>{{ user.name }} {{ user.lastName }}</h1>
            </v-row>

            <v-row>
              <p class="font-weight-black">Email: &nbsp;</p>
              <p>{{ user.email }}</p>
            </v-row>
            <v-row>
              <p class="font-weight-black">Cedula: &nbsp;</p>
              <p>{{ user.cedula }}</p>
            </v-row>
            <v-row>
              <p class="font-weight-black">Telefono: &nbsp;</p>
              <p>{{ user.phone }}</p>
            </v-row>
            <v-row>
              <p class="font-weight-black">Ciudad: &nbsp;</p>
              <p>{{ user.city }}</p>
            </v-row>
            <v-row>
              <p class="font-weight-black">Rol: &nbsp;</p>
              <p>{{ user.role }}</p>
            </v-row>

            <v-row>
              <p>
                Estado:

                <v-chip :color="getColor(user.state)" dark>{{
                  getText(user.state)
                }}</v-chip>
              </p>
            </v-row>
          </v-col>
        </v-row>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="blue" depressed class="white--text text-capitalize">
            Editar
          </v-btn>
          <v-btn
            color="red"
            depress
            class="white--text text-capitalize"
            @click="deleteUser(user)"
          >
            Eliminar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-sheet>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],

  async asyncData({ $axios, $auth, params }) {
    try {
      const user = await $axios.$get(`/user/getOneUser/${params.id}`)
      return {
        user: user.data,
      }
    } catch (error) {
      return {
        user: [],
      }
    }
  },
  methods: {
    deleteUser(user) {
      this.$swal({
        title: `¿Eliminar al Usuario: ${user.name} ${user.lastName} ?`,
        text: 'Esta acción eliminara definitivamente al usuario',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/user/deleteUserAlly/${user._id}`)
            this.to()
            this.$swal(
              'Eliminado!',
              `el usuario se  elimino correctamente`,
              'success'
            )
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },
    to() {
      this.$router.back()
    },
    getColor(state) {
      if (state) return 'green accent-5'
      else return 'red accent-3'
    },
    getText(text) {
      if (text) {
        return 'Habilitado'
      } else return 'Inabilitado'
    },
  },
}
</script>
