<template>
  <v-container>
    <v-card>
      <v-toolbar color="blue" dark dense flat>
        <v-toolbar-title>Listado de Marcas</v-toolbar-title>
        <v-spacer></v-spacer>
      </v-toolbar>
      <v-card-title>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Buscar usuario"
          single-line
          hide-details
        ></v-text-field>
      </v-card-title>
      <v-data-table
        :headers="headers"
        :items="brands"
        :search="search"
        sort-by="calories"
        class="elevation-1"
      >
        <template #top>
          <v-toolbar flat color="white">
            <v-toolbar-title>Listado de Marcas</v-toolbar-title>
            <v-divider class="mx-4" inset vertical></v-divider>
            <v-spacer></v-spacer>
            <v-dialog v-model="dialog" max-width="500px" persistent>
              <template #activator="{ on, attrs }">
                <v-btn
                  color="primary"
                  dark
                  class="mb-2"
                  v-bind="attrs"
                  v-on="on"
                  >Nueva Marca</v-btn
                >
              </template>
              <v-card>
                <v-toolbar color="blue" dark dense flat>
                  <v-toolbar-title class="body-1"
                    >Registrar nueva Marca</v-toolbar-title
                  >
                </v-toolbar>
                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <h3>Nombre de la Marca</h3>
                      <v-row>
                        <v-col class="d-flex" cols="12">
                          <v-text-field
                            v-model="name"
                            label="Nombre"
                            outlined
                            dense
                            required
                            :rules="nameRules"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                    </v-form>
                  </v-container>
                </v-card-text>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="blue darken-1"
                    class="text-capitalize"
                    text
                    @click="close"
                    >Cancelar</v-btn
                  >
                  <v-btn
                    color="blue darken-1"
                    depressed
                    class="text-capitalize white--text"
                    :disabled="!valid"
                    :loading="loading"
                    @click="newBrands()"
                    >Crear Marca</v-btn
                  >
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-toolbar>
        </template>

        <template #[`item.actions`]="item">
          <v-icon small @click="deleteBrands(item)"> mdi-delete </v-icon>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const brands = await $axios.$get(`/brand/getAll`)

      return {
        brands: brands.data,
      }
    } catch (error) {
      return {
        categories: [],
      }
    }
  },
  data() {
    return {
      headers: [
        { text: 'ID', value: '_id' },
        {
          text: 'Nombres',
          align: 'start',
          value: 'name',
        },
        { text: 'Eliminar', value: 'actions', sortable: false },
      ],
      search: '',
      brands: [],
      dialog: false,
      valid: true,
      name: '',
      loading: false,
      nameRules: [
        (v) => !!v || 'El nombre de la categoria es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
    }
  },
  methods: {
    close() {
      this.name = ''
      this.dialog = false
    },
    async loadBrands() {
      try {
        const brands = await this.$axios.$get(`/brand/getAll`)
        this.brands = brands.data
      } catch (error) {
        console.log(error)
      }
    },
    async newBrands() {
      try {
        const vari = { name: this.name }
        await this.$axios.$post('/brand/create/', vari)
        this.$swal({
          icon: 'success',
          title: 'Marca Agregada',
          text: 'La marca se agrego correctamente',
        })
        this.loadBrands()
        this.dialog = false
      } catch (error) {}
    },

    deleteBrands(item) {
      this.$swal({
        title: `¿Eliminar la marca: ${item.item.name}?`,
        text: 'Esta acción eliminara definitivamente la marca',
        icon: 'error',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/brand/delete/${item.item._id}`)
            this.$swal(
              'Eliminado!',
              `la marca se  eliminó correctamente`,
              'success'
            )

            this.loadBrands()
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },
  },
}
</script>

<style></style>
