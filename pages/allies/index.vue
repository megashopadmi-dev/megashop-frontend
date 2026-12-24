<template>
  <v-container>
    <v-row>
      <v-spacer></v-spacer>

      <!-- Dialog Register Establecimiento-->
      <v-dialog v-model="dialogNewEstablishment" max-width="800px" persistent>
        <template #activator="{ on, attrs }">
          <div v-if="Object.keys(allies).length === 0">
            <v-btn
              color="primary"
              dark
              class="mb-2 text-capitalize"
              v-bind="attrs"
              v-on="on"
              @click="getCategories()"
              >Registrar Establecimiento<v-icon right> mdi-plus </v-icon></v-btn
            >
          </div>
        </template>
        <v-card>
          <v-toolbar color="blue" dark dense flat>
            <v-toolbar-title class="body-1"
              >Nuevo Establecimiento</v-toolbar-title
            >
          </v-toolbar>
          <v-card-text>
            <v-container>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-row>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.name"
                      :rules="nameRules"
                      counter="100"
                      outlined
                      dense
                      required
                      label="Nombre del Establecimiento"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.facebook"
                      outlined
                      dense
                      :rules="facebookRules"
                      counter="200"
                      required
                      label="Facebook (enlace o usuario)"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.instagram"
                      outlined
                      dense
                      :rules="instagramRules"
                      counter="200"
                      required
                      label="Instagram (@usuario o enlace)"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.tiktok"
                      outlined
                      dense
                      counter="200"
                      :rules="optionalRules"
                      label="TikTok (opcional)"
                      placeholder="@usuario o enlace"
                    >
                      <template #prepend-inner>
                        <TikTokIcon :size="18" color="#5f6577" class="mt-1 mr-1" />
                      </template>
                    </v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.website"
                      outlined
                      dense
                      counter="200"
                      :rules="optionalRules"
                      prepend-inner-icon="mdi-web"
                      label="Sitio web (opcional)"
                      placeholder="www.minegocio.com"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.schedule"
                      outlined
                      dense
                      counter="200"
                      :rules="optionalRules"
                      prepend-inner-icon="mdi-clock-outline"
                      label="Horario de atención (opcional)"
                      placeholder="Lun a Sáb 10:00 – 22:00"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12">
                    <v-textarea
                      v-model="formAllies.description"
                      outlined
                      dense
                      auto-grow
                      rows="2"
                      counter="600"
                      :rules="descriptionRules"
                      label="Descripción del negocio (opcional)"
                      placeholder="Qué ofreces, especialidades, promociones para clientes Megashop…"
                    ></v-textarea>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.whatsapp"
                      label="Teléfono"
                      outlined
                      dense
                      required
                      prefix="+593"
                      maxlength="9"
                      counter
                      :rules="whatsappRules"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="formAllies.direction"
                      outlined
                      dense
                      counter="200"
                      required
                      label="Dirección principal"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-select
                      v-model="categoryId"
                      dense
                      :items="categories"
                      label="Categoria"
                      item-text="name"
                      item-value="_id"
                      required
                      :rules="[(v) => !!v || 'Seleccione una categoria']"
                      outlined
                    ></v-select>
                  </v-col>
                  <v-col cols="6" class="my-n2">
                    <v-file-input
                      color="deep-purple accent-4"
                      :rules="rulesImageCover"
                      required
                      dense
                      outlined
                      accept="image/*"
                      label="Logo del negocio"
                      @change="selectFileCover"
                    >
                      <template #selection="{ index, text }">
                        <v-chip
                          v-if="index < 2"
                          color="deep-purple accent-4"
                          dark
                          label
                          small
                        >
                          {{ text }}
                        </v-chip>
                        <span
                          v-else-if="index === 2"
                          class="text-overline grey--text text--darken-3 mx-2"
                        >
                          +{{ files.length - 2 }} File(s)
                        </span>
                      </template>
                    </v-file-input>
                  </v-col>
                  <v-col cols="6" class="my-n2">
                    <v-file-input
                      color="deep-purple accent-4"
                      :rules="rulesImage"
                      required
                      dense
                      outlined
                      accept="image/*"
                      label="Imagen de Portada"
                      @change="selectFile"
                    >
                      <template #selection="{ index, text }">
                        <v-chip
                          v-if="index < 2"
                          color="deep-purple accent-4"
                          dark
                          label
                          small
                        >
                          {{ text }}
                        </v-chip>

                        <span
                          v-else-if="index === 2"
                          class="text-overline grey--text text--darken-3 mx-2"
                        >
                          +{{ files.length - 2 }} File(s)
                        </span>
                      </template>
                    </v-file-input>
                  </v-col>

                  <v-col cols="12">
                    <div class="d-flex align-center flex-wrap mb-3">
                      <span class="text-subtitle-1 font-weight-bold"
                        >Mis Ubicaciones</span
                      >
                      <v-spacer></v-spacer>
                      <v-btn
                        color="green darken-1"
                        depressed
                        class="text-none white--text"
                        @click="openLocation()"
                      >
                        <v-icon left>mdi-crosshairs-gps</v-icon>
                        Agregar ubicación
                      </v-btn>
                    </div>
                    <LocationMap
                      v-if="location.length"
                      :points="location"
                      :height="240"
                    />
                    <LocationList
                      :locations="location"
                      @edit="openLocation"
                      @remove="removePendingLocation"
                    />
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
              @click="newAllies()"
              >Crear Aliado</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
    <v-container>
      <!-- v-if=" Object.keys(allies).length === 0"  -->
      <div v-if="Object.keys(allies).length === 0">
        <p></p>
      </div>

      <!-- Show info establishment   -->
      <div v-else>
        <v-card class="mt-2">
          <v-toolbar color="primary" dark dense flat>
            <v-toolbar-title class="h5 ml-2"
              >Mi Establecimiento
            </v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn
              class="mx-1 text-capitalize"
              color="green"
              @click="addInfo(allies)"
            >
              Editar
            </v-btn>
            <v-btn class="text-capitalize" color="red" @click="deleteStbl()">
              Eliminar
            </v-btn>
          </v-toolbar>

          <!-- Show Dialog Edit info establishment   -->
          <v-dialog v-model="dialogEditBasicInfo" max-width="800px">
            <v-card>
              <v-toolbar color="blue" dark dense flat>
                <v-toolbar-title class="body-1"
                  >Editar información
                </v-toolbar-title>
              </v-toolbar>
              <v-card-text>
                <v-container>
                  <v-form ref="form" v-model="valid" lazy-validation>
                    <v-row>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.name"
                          :rules="nameRules"
                          counter="100"
                          outlined
                          dense
                          required
                          label="Nombre del Establecimiento"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.facebook"
                          outlined
                          dense
                          :rules="facebookRules"
                          counter="200"
                          required
                          label="Facebook (enlace o usuario)"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.instagram"
                          outlined
                          dense
                          :rules="instagramRules"
                          counter="200"
                          required
                          label="Instagram (@usuario o enlace)"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.tiktok"
                          outlined
                          dense
                          counter="200"
                          :rules="optionalRules"
                          label="TikTok (opcional)"
                          placeholder="@usuario o enlace"
                        >
                          <template #prepend-inner>
                            <TikTokIcon :size="18" color="#5f6577" class="mt-1 mr-1" />
                          </template>
                        </v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.website"
                          outlined
                          dense
                          counter="200"
                          :rules="optionalRules"
                          prepend-inner-icon="mdi-web"
                          label="Sitio web (opcional)"
                          placeholder="www.minegocio.com"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.schedule"
                          outlined
                          dense
                          counter="200"
                          :rules="optionalRules"
                          prepend-inner-icon="mdi-clock-outline"
                          label="Horario de atención (opcional)"
                          placeholder="Lun a Sáb 10:00 – 22:00"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12">
                        <v-textarea
                          v-model="formAllies.description"
                          outlined
                          dense
                          auto-grow
                          rows="2"
                          counter="600"
                          :rules="descriptionRules"
                          label="Descripción del negocio (opcional)"
                          placeholder="Qué ofreces, especialidades, promociones para clientes Megashop…"
                        ></v-textarea>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.whatsapp"
                          label="Teléfono"
                          outlined
                          dense
                          required
                          prefix="+593"
                          maxlength="9"
                          counter
                          :rules="whatsappRules"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="formAllies.direction"
                          outlined
                          dense
                          counter="200"
                          required
                          label="Dirección Matriz"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-select
                          v-model="formAllies.category"
                          dense
                          :items="categories"
                          label="Categoria"
                          item-text="name"
                          item-value="_id"
                          required
                          :rules="[(v) => !!v || 'Seleccione una categoria']"
                          outlined
                        ></v-select>
                      </v-col>
                      <v-col cols="6" class="my-n2">
                        <v-img
                          lazy-src="https://picsum.photos/id/11/10/6"
                          max-height="150"
                          max-width="250"
                          contain
                          :src="formAllies.imageCover"
                        ></v-img>
                        <v-file-input
                          color="deep-purple accent-4"
                          required
                          dense
                          outlined
                          accept="image/*"
                          label="Logo del negocio"
                          @change="selectFileCover"
                        >
                          <template #selection="{ index, text }">
                            <v-chip
                              v-if="index < 2"
                              color="deep-purple accent-4"
                              dark
                              label
                              small
                            >
                              {{ text }}
                            </v-chip>
                            <span
                              v-else-if="index === 2"
                              class="
                                text-overline
                                grey--text
                                text--darken-3
                                mx-2
                              "
                            >
                              +{{ files.length - 2 }} File(s)
                            </span>
                          </template>
                        </v-file-input>
                      </v-col>
                      <v-col cols="12" sm="6" class="my-n2">
                        <v-img
                          lazy-src="https://picsum.photos/id/11/10/6"
                          max-height="150"
                          max-width="250"
                          contain
                          :src="formAllies.imageProfile"
                        ></v-img>
                        <v-file-input
                          color="deep-purple accent-4"
                          required
                          dense
                          outlined
                          accept="image/*"
                          label="Portada (1200 × 400)"
                          @change="selectFile"
                        >
                          <template #selection="{ index, text }">
                            <v-chip
                              v-if="index < 2"
                              color="deep-purple accent-4"
                              dark
                              label
                              small
                            >
                              {{ text }}
                            </v-chip>

                            <span
                              v-else-if="index === 2"
                              class="
                                text-overline
                                grey--text
                                text--darken-3
                                mx-2
                              "
                            >
                              +{{ files.length - 2 }} File(s)
                            </span>
                          </template>
                        </v-file-input>
                      </v-col>

                      <v-col class="d-flex justify-center">
                        <v-btn
                          color="blue darken-1"
                          class="text-capitalize"
                          text
                          @click="dialogEditBasicInfo = false"
                          >Cancelar</v-btn
                        >
                        <v-btn
                          color="green darken-1"
                          depressed
                          :disabled="!valid"
                          :loading="loading"
                          class="text-capitalize white--text"
                          @click="updateAllies()"
                          >Actualizar Establecimiento
                        </v-btn>
                      </v-col>
                    </v-row>
                  </v-form>
                </v-container>
              </v-card-text>
            </v-card>
          </v-dialog>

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
                <v-list-item-content
                  class="d-flex justify-center mb-6"
                  flat
                  tile
                >
                  <v-list-item-title
                    class="d-flex justify-center mt-8"
                    flat
                    tile
                  >
                    <h1>{{ allies.name }}</h1>
                  </v-list-item-title>
                  <v-list-item-subtitle
                    v-if="allies.category"
                    class="d-flex justify-center"
                    flat
                    tile
                  >
                    <v-chip class="ma-2" color="primary">
                      {{ allies.category.name }}
                    </v-chip>
                  </v-list-item-subtitle>

                  <v-list-item-subtitle
                    class="d-flex justify-center"
                    flat
                    tile
                    >{{ allies.direction }}</v-list-item-subtitle
                  >
                  <v-list-item-subtitle
                    v-if="allies.schedule"
                    class="d-flex justify-center mt-1"
                  >
                    <v-icon x-small class="mr-1">mdi-clock-outline</v-icon>
                    {{ allies.schedule }}
                  </v-list-item-subtitle>
                  <p
                    v-if="allies.description"
                    class="text-center body-2 mt-3 mb-0 mx-auto"
                    style="max-width: 560px; white-space: pre-line"
                  >{{ allies.description }}</p>
                  <v-col cols="12" class="d-flex justify-center" flat tile>
                    <v-row no-gutters class="d-flex justify-center">
                      <v-col class="d-flex justify-center">
                        <div>
                          <a
                            class="white--text"
                            :href="allies.facebook"
                            target="_blank"
                          >
                            <img width="30" src="/social/facebook.png" />
                          </a>
                          <a
                            class="white--text"
                            target="_blank"
                            @click="sentToWhatsapp(allies.whatsapp)"
                          >
                            <img width="30" src="/social/whatsapp.png" />
                          </a>
                          <a
                            class="white--text"
                            :href="allies.instagram"
                            target="_blank"
                          >
                            <img width="30" src="/social/instagram.png" />
                          </a>
                          <a
                            v-if="allies.tiktok"
                            class="white--text"
                            :href="socialUrl('tiktok', allies.tiktok)"
                            target="_blank"
                            rel="noopener"
                          >
                            <img width="30" src="/social/tiktok.png" />
                          </a>
                        </div>
                      </v-col>
                    </v-row>
                  </v-col>
                </v-list-item-content>
              </v-list-item>
            </v-card>
          </v-container>

          <!-- Show  info locations   -->
          <v-container>
            <v-toolbar color="primary" dark dense flat>
              <v-toolbar-title class="h5">Mis Ubicaciones </v-toolbar-title>
              <v-spacer></v-spacer>
              <v-btn class="text-none" color="green" @click="openLocation()">
                <v-icon left>mdi-crosshairs-gps</v-icon>
                Nueva Ubicación
              </v-btn>
            </v-toolbar>
            <LocationMap
              v-if="savedLocations.length"
              :points="savedLocations"
              :height="300"
              class="mt-3"
            />
            <LocationList
              :locations="savedLocations"
              :deleting="deletingLocation"
              @edit="openLocation"
              @remove="deleteLocation"
            />
          </v-container>
        </v-card>
      </div>
    </v-container>

    <LocationDialog
      v-model="locationDialog"
      :location="editingLocation"
      :default-street="allies.direction || formAllies.direction || ''"
      :saving="savingLocation"
      @save="saveLocation"
    />
  </v-container>
</template>

<script>
import { socialUrl } from '~/utils/social'
export default {
  layout: 'allies',
  middleware: ['auth', 'allies'],
  async asyncData({ $axios, $auth }) {
    try {
      const allies = await $axios.$get(`/allies/getOneByUser/${$auth.user.id}`)

      return {
        allies: allies.data,
      }
    } catch (error) {
      return {
        allies: {},
      }
    }
  },

  data: () => ({
    categoryId: '',
    categories: [],
    /* ------ Ubicaciones --- */
    locationDialog: false,
    editingLocation: null,
    savingLocation: false,
    deletingLocation: '',

    aux: false,
    valida: false,
    dialogNewEstablishment: false,
    dialogEditBasicInfo: false,
    valid: true,
    loading: false,
    allies: {},

    /* ------ Rules --------- */
    nameRules: [
      (v) => !!v || 'El nombre de la categoria es requerido',
      (v) => (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
    ],
    facebookRules: [
      (v) => !v || v.length <= 200 || 'El tamaño máximo es de 200 caracteres',
    ],
    instagramRules: [
      (v) => !v || v.length <= 200 || 'El tamaño máximo es de 200 caracteres',
    ],
    optionalRules: [
      (v) => !v || v.length <= 200 || 'El tamaño máximo es de 200 caracteres',
    ],
    descriptionRules: [
      (v) => !v || v.length <= 600 || 'El tamaño máximo es de 600 caracteres',
    ],
    whatsappRules: [
      (v) => !!v || 'La descripción de whatsapp es requeurida',
      (v) => (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
    ],
    rulesImage: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    rulesImageCover: [
      (value) => !!value || 'La imagen es requerida',
      (value) =>
        !value ||
        value.size < 2000000 ||
        'El tamaño máximo de la imagen es de 2 MB!',
    ],
    /* ------ Rules --------- */

    // Ubicaciones del establecimiento que se está registrando
    location: [],
    formAllies: {
      name: '',
      category: '',
      instagram: '',
      tiktok: '',
      website: '',
      schedule: '',
      description: '',
      whatsapp: '',
      facebook: '',
      direction: '',
      imageCover: '',
      imageProfile: '',
      imageSelectedCover: null,
      imageSelectedProfile: null,
    },
  }),

  computed: {
    savedLocations() {
      return (this.allies.location || []).filter(Boolean)
    },
  },

  methods: {
    socialUrl,
    openLocation(location = null) {
      this.editingLocation = location
      this.locationDialog = true
    },

    async saveLocation(data) {
      const editing = this.editingLocation
      // Aún sin establecimiento: se guardan junto con el registro
      if (!this.allies._id) {
        this.location = editing
          ? this.location.map((l) => (l === editing ? data : l))
          : [...this.location, data]
        this.locationDialog = false
        return
      }
      this.savingLocation = true
      try {
        if (editing)
          await this.$axios.$put(`/location/update/${editing._id}`, data)
        else
          await this.$axios.$post(`/location/create/${this.allies._id}`, data)
        this.locationDialog = false
        this.$swal({
          icon: 'success',
          title: editing ? 'Ubicación actualizada' : 'Ubicación agregada',
          timer: 1600,
          showConfirmButton: false,
        })
        this.getAliado()
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo guardar la ubicación',
          text: 'Por favor inténtelo nuevamente.',
        })
      } finally {
        this.savingLocation = false
      }
    },

    removePendingLocation(location) {
      this.location = this.location.filter((l) => l !== location)
    },

    sentToWhatsapp(whatsapp) {
      // string con salto de linea

      const productSend = `*Hola quiero Información Gracias.*`

      const phoneNumber = whatsapp

      window.open(
        `https://web.whatsapp.com/send?phone=593${phoneNumber}&text=${productSend}`
      )

      //  this.apilink = `http://web.whatsapp.com/send?phone=593${9685699999}&text=hola`
    },
    async updateAllies() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true
          if (this.formAllies.imageSelectedProfile != null) {
            const instanceResult = await this.$cloudinary.upload(
              this.formAllies.imageSelectedProfile,
              {
                folder: 'allies',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.formAllies.imageProfile = instanceResult.secure_url
          }

          if (this.formAllies.imageSelectedCover != null) {
            const instanceResultCover = await this.$cloudinary.upload(
              this.formAllies.imageSelectedCover,
              {
                folder: 'allies',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.formAllies.imageCover = instanceResultCover.secure_url
          }

          const alliesUpdate = {
            name: this.formAllies.name,
            category: this.formAllies.category,
            imageProfile: this.formAllies.imageProfile,
            imageCover: this.formAllies.imageCover,
            facebook: socialUrl('facebook', this.formAllies.facebook),
            direction: this.formAllies.direction,
            instagram: socialUrl('instagram', this.formAllies.instagram),
            whatsapp: this.formAllies.whatsapp,
            tiktok: socialUrl('tiktok', this.formAllies.tiktok),
            website: (this.formAllies.website || '').trim(),
            schedule: (this.formAllies.schedule || '').trim(),
            description: (this.formAllies.description || '').trim(),
          }

          await this.$axios.$put(
            `/allies/update/${this.allies._id}`,
            alliesUpdate
          )
          this.loading = false
          this.getAliado()
          this.dialogEditBasicInfo = false

          this.$swal(
            'Actualizado!',
            `Localizacion  actualizada correctamente`,
            'success..'
          )
        } catch (error) {
          this.loading = false

          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'Error al actualizar el Aliado',
            text: 'Por favor intentelo nuevamente..',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },
    addInfo(allies) {
      this.dialogEditBasicInfo = true
      this.getCategories()
      this.formAllies.name = allies.name
      this.formAllies.category = allies.category ? allies.category._id : ''
      this.formAllies.facebook = allies.facebook
      this.formAllies.instagram = allies.instagram
      this.formAllies.whatsapp = allies.whatsapp
      this.formAllies.tiktok = allies.tiktok || ''
      this.formAllies.website = allies.website || ''
      this.formAllies.schedule = allies.schedule || ''
      this.formAllies.description = allies.description || ''
      this.formAllies.imageCover = allies.imageCover
      this.formAllies.imageProfile = allies.imageProfile
      this.formAllies.direction = allies.direction
    },
    deleteStbl() {
      this.$swal({
        title: `¿Eliminar el Establecimiento?`,
        text: 'Esta acción eliminará definitivamente toda la información del Establecimiento y sus Productos',
        icon: 'error',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/allies/delete/${this.allies._id}`)
            this.$swal(
              'Eliminado!',
              `Establecimiento y productos eliminados correctamente`,
              'success'
            )
            this.$router.go(0)

            this.getAliado()
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },
    async deleteLocation(location) {
      const result = await this.$swal({
        title: '¿Eliminar esta ubicación?',
        text: location.mainStreet || '',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
      })
      if (!result.isConfirmed) return
      this.deletingLocation = location._id
      try {
        await this.$axios.$put('/location/delete', {
          idLocation: location._id,
          idAllies: this.allies._id,
        })
        await this.getAliado()
      } catch (error) {
        this.$swal({
          icon: 'error',
          title: 'No se pudo eliminar la ubicación',
          text: 'Por favor inténtelo nuevamente.',
        })
      } finally {
        this.deletingLocation = ''
      }
    },

    async newAllies() {
      try {
        if (this.$refs.form.validate()) {
          this.loading = true
          /// upload image cloudinary
          const instanceResult = await this.$cloudinary.upload(
            this.formAllies.imageSelectedProfile,
            {
              folder: 'allies',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formAllies.image = instanceResult.secure_url

          const instanceResultCover = await this.$cloudinary.upload(
            this.formAllies.imageSelectedCover,
            {
              folder: 'allies',
              uploadPreset: 'megashop_unsigned',
            }
          )
          this.formAllies.imageCover = instanceResultCover.secure_url

          const alliesData = {
            user: this.$auth.user.id,
            category: this.categoryId,
            name: this.formAllies.name,
            imageProfile: this.formAllies.image,
            imageCover: this.formAllies.imageCover,
            direction: this.formAllies.direction,
            facebook: socialUrl('facebook', this.formAllies.facebook),
            instagram: socialUrl('instagram', this.formAllies.instagram),
            whatsapp: this.formAllies.whatsapp,
            tiktok: socialUrl('tiktok', this.formAllies.tiktok),
            website: (this.formAllies.website || '').trim(),
            schedule: (this.formAllies.schedule || '').trim(),
            description: (this.formAllies.description || '').trim(),
            location: this.location,
          }

          await this.$axios.$post(`/allies/create`, alliesData)

          this.$swal({
            icon: 'success',
            title: 'Aliado Agregado',
            text: 'El aliado se agrego correctamente',
          })
          this.loading = false
          this.getAliado()
          this.close()
        }
      } catch (error) {
        this.loading = false

        this.$swal({
          icon: 'error',
          title: 'Error al agregar el aliado',
          text: 'Por favor verifique todos los campos e intentelo nuevamente',
        })
      }
    },
    async getAliado() {
      try {
        const allies = await this.$axios.$get(
          `/allies/getOneByUser/${this.$auth.user.id}`
        )

        this.allies = allies.data
      } catch (error) {
        this.allies = {}
      }
    },
    selectFile(event) {
      // Reference to the DOM input element
      // Ensure that you have a file before attempting to read it
      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formAllies.imageSelectedProfile = e.target.result
      }
      reader.readAsDataURL(event)
    },
    selectFileCover(event) {
      // Reference to the DOM input element
      // Ensure that you have a file before attempting to read it
      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.formAllies.imageSelectedCover = e.target.result
      }
      reader.readAsDataURL(event)
    },
    close() {
      this.dialogNewEstablishment = false
      this.formAllies.name = ''
      this.formAllies.facebook = ''
      this.formAllies.instagram = ''
      this.formAllies.whatsapp = ''
      this.formAllies.tiktok = ''
      this.formAllies.website = ''
      this.formAllies.schedule = ''
      this.formAllies.description = ''
      this.formAllies.image = ''
      this.formAllies.imageSelected = null
      this.formAllies.imageSelectedCover = null
      this.location = []
    },
    async getCategories() {
      try {
        const categories = await this.$axios.$get(`/categoryAllies/getAll`)
        this.categories = categories.data
      } catch (error) {
        this.categories = []
      }
    },
  },
}
</script>
