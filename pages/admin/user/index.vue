<template>
  <v-container>
    <v-card>
      <v-toolbar color="blue" dark dense flat>
        <v-toolbar-title>Listado de Usuarios</v-toolbar-title>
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
        :items="users"
        :search="search"
        sort-by="calories"
        class="elevation-1"
      >
        <template #top>
          <v-toolbar flat color="white">
            <v-toolbar-title>Listado de Usuarios</v-toolbar-title>
            <v-divider class="mx-4" inset vertical></v-divider>
            <v-spacer></v-spacer>
            <v-dialog v-model="dialog" max-width="800px" persistent>
              <template #activator="{ on, attrs }">
                <v-btn
                  color="primary"
                  dark
                  class="mb-2"
                  v-bind="attrs"
                  v-on="on"
                  @click="loadProvinces()"
                  >Nuevo Usuario</v-btn
                >
              </template>
              <v-card>
                <v-toolbar color="blue" dark dense flat>
                  <v-toolbar-title class="body-1"
                    >Registrar nuevo usuario</v-toolbar-title
                  >
                </v-toolbar>
                <v-card-text>
                  <v-container>
                    <v-form ref="form" v-model="valid" lazy-validation>
                      <h3>Datos Personales</h3>
                      <v-row>
                        <v-col class="d-flex" cols="12" sm="6">
                          <v-text-field
                            v-model="formUser.name"
                            label="Nombres"
                            outlined
                            dense
                            required
                            :rules="nameRules"
                          ></v-text-field>
                        </v-col>
                        <v-col class="d-flex" cols="12" sm="6">
                          <v-text-field
                            v-model="formUser.lastName"
                            label="Apellidos"
                            outlined
                            required
                            dense
                            :rules="lastNameRules"
                          ></v-text-field>
                        </v-col>
                        <v-col class="d-flex mt-n6" cols="12" sm="6">
                          <v-text-field
                            v-model="formUser.email"
                            label="Correo"
                            outlined
                            dense
                            required
                            :rules="emailRules"
                          ></v-text-field>
                        </v-col>
                        <v-col class="d-flex mt-n6" cols="12" sm="6">
                          <v-text-field
                            v-model="formUser.phone"
                            label="Teléfono"
                            outlined
                            dense
                            required
                            prefix="+593"
                            maxlength="9"
                            counter
                            :rules="phoneRules"
                          ></v-text-field>
                        </v-col>
                        <v-col class="d-flex mt-n6" cols="12" sm="6">
                          <v-text-field
                            v-model="formUser.cedula"
                            label="Cédula"
                            outlined
                            required
                            dense
                            maxlength="10"
                            counter
                            :rules="cedulaRules"
                          ></v-text-field>
                        </v-col>

                        <v-col class="d-flex mt-n6" cols="12" sm="6">
                          <v-select
                            v-model="formUser.role"
                            outlined
                            :items="role"
                            label="Tipo de Usuario"
                            item-text="name"
                            item-value="name"
                            required
                            class="text-capitalize"
                            dense
                            :rules="[(v) => !!v || 'Seleccione un rol']"
                            @change="onRoleChange"
                          ></v-select>
                        </v-col>
                        <template v-if="isAliado">
                          <v-col class="d-flex mt-n6" cols="12" sm="6">
                            <v-select
                              v-model="formUser.category"
                              :items="allyCategories"
                              item-text="name"
                              item-value="_id"
                              :rules="[(v) => !!v || 'Seleccione la categoría del aliado']"
                              :loading="loadingCategories"
                              :no-data-text="
                                loadingCategories
                                  ? 'Cargando categorías...'
                                  : 'No hay categorías de aliados. Créelas primero.'
                              "
                              :menu-props="{ offsetY: true, maxHeight: 320 }"
                              prepend-inner-icon="mdi-shape-outline"
                              label="Categoría del aliado"
                              outlined
                              dense
                              required
                            ></v-select>
                          </v-col>
                          <v-col class="d-flex mt-n6" cols="12" sm="6">
                            <v-text-field
                              v-model="formUser.businessName"
                              label="Nombre del negocio (opcional)"
                              hint="Si se deja vacío se usa el nombre y apellido"
                              prepend-inner-icon="mdi-storefront-outline"
                              outlined
                              dense
                              maxlength="80"
                            ></v-text-field>
                          </v-col>
                        </template>
                        <v-col class="d-flex mt-n6" cols="12" sm="6">
                          <v-autocomplete
                            v-model="formUser.province"
                            :items="provinceOptions"
                            label="Provincia"
                            outlined
                            required
                            dense
                            no-data-text="No hay provincias con ese nombre"
                            :menu-props="{ offsetY: true, maxHeight: 320 }"
                            :rules="[(v) => !!v || 'Seleccione una provincia']"
                          ></v-autocomplete>
                        </v-col>

                        <v-col class="d-flex mt-n6" cols="12" sm="6">
                          <v-text-field
                            v-model="formUser.city"
                            label="Ciudad"
                            outlined
                            required
                            dense
                            maxlength="40"
                            :rules="[(v) => !!(v && v.trim()) || 'Ingrese la ciudad']"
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
                    @click="newUser()"
                    >Crear Usuario</v-btn
                  >
                </v-card-actions>
              </v-card>
            </v-dialog>
          </v-toolbar>
        </template>
        <template #[`item.image_profile`]="{}">
          <v-avatar>
            <img
              alt="image profile"
              src="https://cdn.pixabay.com/photo/2020/07/01/12/58/icon-5359553_1280.png"
            />
          </v-avatar>
        </template>
        <template #[`item.role`]="{ item }">
          <v-chip
            :color="getColorRol(item.role)"
            class="ma-2 text-capitalize"
            label
            width="100"
            text-color="white"
          >
            {{ item.role }}
          </v-chip>
        </template>
        <template #[`item.createdAt`]="{ item }">
          {{ getDate(item.createdAt) }}
        </template>
        <template #[`item.state`]="{ item }">
          <v-chip :color="getColor(item.state)" dark>{{
            getText(item.state)
          }}</v-chip>
        </template>
        <template #[`item.actions`]="item">
          <!-- <v-icon small @click="editItem(item)"> mdi-eye </v-icon> -->
          <NuxtLink
            :to="`/admin/user/user_detail/${item.item._id}`"
            class="routerLink"
          >
            <v-icon small> mdi-eye </v-icon>
          </NuxtLink>
          <v-icon small @click="deleteUser(item)"> mdi-delete </v-icon>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
import { PROVINCES } from '~/utils/provinces'
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios, params }) {
    try {
      const users = await $axios.$get(`/user/getUsers`)
      return { users: users.data }
    } catch (error) {
      return { users: [] }
    }
  },
  data() {
    return {
      dialog: false,
      search: '',
      users: [],
      valid: true,
      loading: false,
      headers: [
        { text: 'Imagen', value: 'image_profile' },
        {
          text: 'Nombres',
          align: 'start',
          value: 'name',
        },
        {
          text: 'Apellidos',
          align: 'start',
          value: 'lastName',
        },
        { text: 'Rol', align: 'start', value: 'role' },
        { text: 'Correo', value: 'email' },
        { text: 'Telefono', value: 'phone' },
        { text: 'Fecha Registro', value: 'createdAt' },
        { text: 'Estado', value: 'state' },
        { text: 'Acciones', value: 'actions', sortable: false },
      ],
      // Rules
      nameRules: [
        (v) => !!v || 'El nombre es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
      lastNameRules: [
        (v) => !!v || 'El apellido es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
      emailRules: [
        (v) => !!v || 'El campo correo es requerido',
        (v) =>
          /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(.\w{2,3})+$/.test(v) ||
          'Ingrese un correo válido',
      ],
      phoneRules: [
        (v) => !!v || 'El campo teléfono es requerido',
        (v) =>
          (v && v.length === 9) || 'El campo telefono debe tener 9 caracteres',
      ],
      cedulaRules: [
        (v) => !!v || 'El campo cédula es requerido',
        (v) =>
          (v && v.length === 10) || 'El campo cédula debe tener 10 caracteres',
      ],
      passwordRules: [
        (v) => !!v || 'El campo contraseña es requerido',
        (v) =>
          (v && v.length >= 6) ||
          'El campo contraseña minimo 6 caracteres es requerido',
      ],
      passwordConfirmationRules: [
        (v) => !!v || 'El campo de verificaciond e contraseña es obligatorio',
        (v) =>
          v.length >= 6 ||
          'El campo Confirm Password minimo 6 caracteres es requerido',
        (v) => v === this.formUser.password || 'La contraseñas no coinciden',
      ],
      formUser: {
        name: '',
        lastName: '',
        email: '',
        phone: '',
        cedula: '',
        city: '',
        province: '',
        password: '',
        confirmPassword: '',
        role: '',
        category: '',
        businessName: '',
      },
      allyCategories: [],
      loadingCategories: false,
      provinceOptions: PROVINCES,
      provinces: [],
      citys: [],
      listCities: ['Loja ', 'Cuenca'],
      role: ['networking', 'vip', 'aliado', 'distribuidor'],
    }
  },

  computed: {
    isAliado() {
      return this.formUser.role === 'aliado'
    },
    formTitle() {
      return this.editedIndex === -1 ? 'Nuevo Usuario' : 'Editar Usuario'
    },
  },

  watch: {
    dialog(val) {
      val || this.close()
    },
  },

  methods: {
     loadProvinces() {
      this.dialog = true
     
      this.provinces = []
    },

    onRoleChange(role) {
      if (role === 'aliado') this.loadAllyCategories()
      else this.formUser.category = ''
    },
    async loadAllyCategories() {
      if (this.allyCategories.length || this.loadingCategories) return
      this.loadingCategories = true
      try {
        const res = await this.$axios.$get('/categoryAllies/getAll')
        this.allyCategories = (res && res.data) || []
      } catch (error) {
        this.allyCategories = []
      } finally {
        this.loadingCategories = false
      }
    },

     loadCity() {
      this.citys = []

    },
    deleteUser(item) {
      this.$swal({
        title: `¿Eliminar al usuario ${item.item.name} ${item.item.lastName || ''}?`,
        text: `Rol: ${item.item.role}. Se eliminará definitivamente su cuenta de acceso y toda la información relacionada. Esta acción no se puede deshacer.`,
        icon: 'error',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            const res = await this.$axios.$delete(
              `/user/delete/${item.item._id}`
            )
            this.$swal(
              '¡Eliminado!',
              (res && res.message) || 'El usuario se eliminó correctamente',
              'success'
            )
            this.getUser()
          } catch (error) {
            const data = error.response && error.response.data
            this.$swal(
              'No se pudo eliminar',
              (data && data.message) ||
                'Ocurrió un error al eliminar el usuario. Inténtelo de nuevo.',
              'error'
            )
            this.getUser()
          }
        }
      })
    },
    async getUser() {
      try {
        const users = await this.$axios.$get(`/user/getUsers`)
        this.users = users.data
      } catch (error) {
        this.users = {}
      }
    },
    getImgUrl(urlImage) {
      return urlImage
    },

    close() {
      this.dialog = false
      this.formUser.name = ''
      this.formUser.lastName = ''
      this.formUser.email = ''
      this.formUser.phone = ''
      this.formUser.cedula = ''
      this.formUser.city = ''
      this.formUser.role = ''
      this.formUser.password = ''
      this.formUser.confirmPassword = ''
      this.formUser.province = ''
      this.formUser.category = ''
      this.formUser.businessName = ''
      this.$refs.form && this.$refs.form.resetValidation()
    },
    async newUser() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true
          const userNew = {
            name: this.formUser.name.trim(),
            lastName: this.formUser.lastName.trim(),
            email: this.formUser.email.trim().toLowerCase(),
            password: this.formUser.password,
            phone: `+593${this.formUser.phone}`,
            cedula: this.formUser.cedula,
            province: this.formUser.province.trim(),
            city: this.formUser.city.trim(),
            role: this.formUser.role,
          }
          if (this.isAliado) {
            userNew.category = this.formUser.category
            userNew.businessName = this.formUser.businessName.trim()
          }

          const res = await this.$axios.$post('/user/createUser/', userNew)
          this.loading = false
          this.close()
          this.$swal({
            icon: res && res.emailSent === false ? 'warning' : 'success',
            title: 'Usuario agregado',
            text: (res && res.message) || 'El usuario se agregó correctamente',
          })
          this.getUser()
        } catch (error) {
          this.loading = false
          const data = error.response && error.response.data
          this.$swal({
            icon: 'error',
            title: 'Error al agregar usuario',
            text:
              (data && data.message) ||
              (data && data.errors && data.errors[0] && data.errors[0].msg) ||
              'Ocurrió un error inesperado. Inténtelo de nuevo.',
          })
        }
      }
    },
    getColor(state) {
      if (state) return 'teal accent-3'
      else return 'red accent-3'
    },
    getColorRol(role) {
      if (role === 'networking') {
        return 'light-blue darken-3'
      } else if (role === 'vip') {
        return 'amber darken-3'
      } else if (role === 'aliado') {
        return 'green darken-3'
      } else if (role === 'cliente') {
        return 'teal darken-3'
      }
    },
    getText(text) {
      if (text) {
        return 'Activo'
      } else return 'Inactivo'
    },
    getDate(date) {
      return this.$dayjs(date).format('YYYY/MM/DD')
    },
    async getUsers() {
      try {
        const users = await this.$axios.$get(`/user/getUsers`)
        this.users = users.data
      } catch (error) {
        console.log(error)
      }
    },
  },
}
</script>
<style scoped></style>
