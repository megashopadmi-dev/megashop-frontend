<template>
  <v-container>
    <v-row>
      <v-btn
        depressed
        color="blue darken-2"
        dark
        class="text-capitalize"
        nuxt
        @click="to"
      >
        <v-icon left> mdi-arrow-left </v-icon>
      </v-btn>
      <v-spacer></v-spacer>
      <h3 class="">Mis Aliados</h3>
      <v-spacer></v-spacer>

      <v-dialog v-model="dialog" max-width="800px" persistent>
        <template #activator="{ on, attrs }">
          <v-btn
            color="primary"
            dark
            depressed
            class="text-capitalize"
            v-bind="attrs"
            v-on="on"
          >
            Nuevo Aliado
            <v-icon right> mdi-plus </v-icon>
          </v-btn>
        </template>
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1">Nuevo Aliado</v-toolbar-title>
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-alert
                type="info"
                text
                dense
                class="mb-6 body-2"
                icon="mdi-email-outline"
              >
                Se creará la cuenta del aliado en la categoría elegida y le llegará su
                contraseña por correo. Después, el aliado completa su perfil
                (fotos, redes sociales y dirección) desde su cuenta.
              </v-alert>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12" class="py-1">
                    <v-select
                      v-model="formAlly.category"
                      :items="categories"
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
                      outlined
                      dense
                      required
                      label="Categoría del aliado"
                    >
                      <template #item="{ item }">
                        <v-list-item-avatar size="32" class="my-1">
                          <v-img v-if="item.image" :src="item.image" />
                          <v-icon v-else>mdi-tag-outline</v-icon>
                        </v-list-item-avatar>
                        <v-list-item-content>
                          <v-list-item-title class="font-weight-bold">{{
                            item.name
                          }}</v-list-item-title>
                          <v-list-item-subtitle v-if="item.description">{{
                            item.description
                          }}</v-list-item-subtitle>
                        </v-list-item-content>
                      </template>
                      <template #selection="{ item }">
                        <v-avatar v-if="item.image" size="22" class="mr-2">
                          <v-img :src="item.image" />
                        </v-avatar>
                        <span class="font-weight-bold">{{ item.name }}</span>
                      </template>
                    </v-select>
                  </v-col>
                  <v-col cols="12" class="py-1">
                    <v-text-field
                      v-model="formAlly.businessName"
                      outlined
                      dense
                      maxlength="100"
                      prepend-inner-icon="mdi-storefront-outline"
                      label="Nombre del negocio (opcional)"
                      hint="Si lo deja vacío se usará el nombre y apellido"
                      persistent-hint
                      class="mb-2"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.name"
                      :rules="nameRules"
                      outlined
                      dense
                      required
                      label="Nombres"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.lastName"
                      :rules="lastNameRules"
                      outlined
                      dense
                      required
                      label="Apellidos"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.email"
                      :rules="emailRules"
                      outlined
                      dense
                      required
                      type="email"
                      label="Correo"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.phone"
                      :rules="phoneRules"
                      outlined
                      dense
                      required
                      prefix="+593"
                      maxlength="9"
                      counter="9"
                      label="Celular (sin el 0)"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.cedula"
                      :rules="cedulaRules"
                      outlined
                      dense
                      required
                      maxlength="13"
                      counter="13"
                      label="Cédula o RUC"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.province"
                      :rules="[(v) => !!v || 'La provincia es requerida']"
                      outlined
                      dense
                      required
                      label="Provincia"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6" class="py-1">
                    <v-text-field
                      v-model="formAlly.city"
                      :rules="[(v) => !!v || 'La ciudad es requerida']"
                      outlined
                      dense
                      required
                      label="Ciudad"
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
              :disabled="loading"
              @click="close"
              >Cancelar</v-btn
            >
            <v-btn
              color="blue darken-1"
              depressed
              class="text-capitalize white--text"
              :loading="loading"
              @click="newAlly()"
              >Crear Aliado</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-row v-if="affiliates.length > 0">
      <v-col
        v-for="item in affiliates"
        :key="item._id"
        cols="12"
        xs="6"
        sm="4"
        md="3"
      >
        <allies-card
          :category="{
            ...item,
            description: categoryName(item.category) || item.direction,
          }"
          :router="'/admin/affiliate/' + item._id"
        ></allies-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AlliesCard from '../../../components/AlliesCard.vue'
export default {
  components: { AlliesCard },
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    const [affiliates, categories] = await Promise.all([
      $axios.$get('/allies/getAllAdmin').catch(() => null),
      $axios.$get('/categoryAllies/getAll').catch(() => null),
    ])
    return {
      affiliates: (affiliates && affiliates.data) || [],
      categories: (categories && categories.data) || [],
    }
  },
  data: () => ({
    dialog: false,
    valid: true,
    loading: false,
    loadingCategories: false,
    affiliates: [],
    categories: [],
    // Reglas
    nameRules: [
      (v) => !!v || 'Los nombres son requeridos',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    lastNameRules: [
      (v) => !!v || 'Los apellidos son requeridos',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    emailRules: [
      (v) => !!v || 'El correo es requerido',
      (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Ingrese un correo válido',
    ],
    phoneRules: [
      (v) => !!v || 'El celular es requerido',
      (v) => /^\d{9}$/.test(v) || 'Ingrese los 9 dígitos del celular sin el 0',
    ],
    cedulaRules: [
      (v) => !!v || 'La cédula o RUC es requerida',
      (v) =>
        /^(\d{10}|\d{13})$/.test(v) ||
        'La cédula tiene 10 dígitos y el RUC 13 dígitos',
    ],
    // Formulario del aliado
    formAlly: {
      category: '',
      businessName: '',
      name: '',
      lastName: '',
      email: '',
      phone: '',
      cedula: '',
      province: '',
      city: '',
    },
  }),
  watch: {
    dialog(open) {
      if (open && !this.categories.length) this.getCategories()
    },
  },
  methods: {
    categoryName(category) {
      const id =
        category && typeof category === 'object' ? category._id : category
      const c = this.categories.find((c) => c._id === id)
      return c ? c.name : ''
    },
    async getCategories() {
      this.loadingCategories = true
      try {
        const res = await this.$axios.$get('/categoryAllies/getAll')
        this.categories = (res && res.data) || []
      } catch (error) {
        this.categories = []
      } finally {
        this.loadingCategories = false
      }
    },
    to() {
      this.$router.back()
    },
    async newAlly() {
      if (!this.$refs.form.validate()) return
      this.loading = true
      try {
        const res = await this.$axios.$post('/user/createUser/', {
          name: this.formAlly.name.trim(),
          lastName: this.formAlly.lastName.trim(),
          email: this.formAlly.email.trim().toLowerCase(),
          phone: `+593${this.formAlly.phone}`,
          cedula: this.formAlly.cedula,
          province: this.formAlly.province.trim(),
          city: this.formAlly.city.trim(),
          role: 'aliado',
          category: this.formAlly.category,
          businessName: this.formAlly.businessName.trim(),
        })
        this.loading = false
        this.close()
        this.$swal({
          icon: res && res.emailSent === false ? 'warning' : 'success',
          title: 'Aliado creado',
          text:
            (res && res.message) ||
            'La cuenta del aliado se creó y se le envió su contraseña por correo.',
        })
        this.getAffiliates()
      } catch (error) {
        this.loading = false
        const data = error.response && error.response.data
        const text =
          (data && data.message) ||
          (data && data.errors && data.errors[0] && data.errors[0].msg) ||
          'No se pudo crear el aliado. Revise los datos e inténtelo de nuevo.'
        this.$swal({
          icon: 'error',
          title: 'Error al crear el aliado',
          text,
        })
      }
    },
    close() {
      this.dialog = false
      this.formAlly = {
        category: '',
        businessName: '',
        name: '',
        lastName: '',
        email: '',
        phone: '',
        cedula: '',
        province: '',
        city: '',
      }
      if (this.$refs.form) this.$refs.form.resetValidation()
    },
    async getAffiliates() {
      try {
        const affiliates = await this.$axios.$get(`/allies/getAllAdmin`)
        this.affiliates = affiliates.data
      } catch (error) {
        this.affiliates = []
      }
    },
  },
}
</script>

<style></style>
