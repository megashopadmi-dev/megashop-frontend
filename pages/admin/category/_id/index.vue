<template>
  <v-container>
    <v-dialog v-model="dialog" persistent max-width="800px">
      <template #activator="{ on, attrs }">
        <v-card>
          <v-toolbar color="blue" dark dense flat>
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
              >Detalle de categoria</v-toolbar-title
            >
          </v-toolbar>
          <v-container>
            <v-row>
              <v-col cols="4">
                <v-img
                  lazy-src="https://picsum.photos/id/11/10/6"
                  max-height="100%"
                  max-width="250"
                  :src="category.image"
                ></v-img>
              </v-col>
              <v-col cols="8">
                <v-row>
                  <h1>{{ category.name }}</h1>
                </v-row>
                <v-row>
                  <p>Descripción: {{ category.description }}</p>
                </v-row>
                <v-row>
                  <p>
                    Estado:
                    <v-chip :color="getColor(category.available)" dark>{{
                      getText(category.available)
                    }}</v-chip>
                  </p>
                </v-row>
              </v-col>
            </v-row>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="blue"
                depressed
                class="white--text text-capitalize"
                v-bind="attrs"
                v-on="on"
                @click="loadDataForm(category)"
              >
                Editar
              </v-btn>
              <v-btn
                color="red"
                depress
                class="white--text text-capitalize"
                @click="deleteCategory(category)"
              >
                Eliminar
              </v-btn>
            </v-card-actions>
          </v-container>
        </v-card>
      </template>

      <v-card>
        <v-card-title>
          <span class="headline">Detalles de Categoria</span>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-form ref="form" v-model="valid" lazy-validation>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="form.name"
                    outlined
                    dense
                    label="Nombre de Categoria *"
                    required
                    :counter="100"
                    :rules="nameRules"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" class="mt-n4">
                  <v-textarea
                    v-model="form.description"
                    name="input-7-1"
                    outlined
                    dense
                    label="Descripción"
                    auto-grow
                    value=""
                  ></v-textarea>
                </v-col>
                <v-col cols="10">
                  <v-img
                    lazy-src="https://picsum.photos/id/11/10/6"
                    max-height="150"
                    max-width="250"
                    :src="form.image"
                  ></v-img>
                  <v-file-input
                    color="deep-purple accent-4"
                    dense
                    outlined
                    accept="image/*"
                    label="Imagen de Categoria"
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
                        {{ files.length - 2 }} File(s)
                      </span>
                    </template>
                  </v-file-input>
                </v-col>
                <v-col cols="2" class="mt-n6">
                  <v-switch
                    v-model="form.available"
                    :label="reversedMessage"
                  ></v-switch>
                </v-col>
              </v-row>
            </v-form>
          </v-container>
          <small>*Campos obligatorios</small>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="blue darken-1" text @click="dialog = false">
            Cancelar
          </v-btn>
          <v-btn
            color="blue darken-1 white--text text-capitalize"
            :loading="loading"
            @click="updateCategory()"
          >
            Actualizar Categoria
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ params, $axios }) {
    try {
      const categories = await $axios.$get(`/category/getOneAdmin/${params.id}`)
      return {
        category: categories.data,
      }
    } catch (error) {
      return {
        category: {},
      }
    }
  },
  data() {
    return {
      valid: true,
      loading: false,
      nameRules: [
        (v) => !!v || 'El nombre de la categoria es requerido',
        (v) =>
          (v && v.length <= 100) || 'El tamaño máximo es de 100 caracteres',
      ],
      descriptionRules: [
        (v) => !!v || 'La descripción de la categoria es requerido',
        (v) =>
          (v && v.length <= 200) || 'El tamaño máximo es de 200 caracteres',
      ],
      rulesImage: [
        (value) => !!value || 'La imagen es requerida',
        (value) =>
          !value ||
          value.size < 2000000 ||
          'El tamaño máximo de la imagen es de 2 MB!',
      ],
      category: [],
      form: {
        idCategory: '',
        name: '',
        description: '',
        available: false,
        dependence: false,
        image: '',
      },
      imageSelected: null,
      switch1: true,
      dialog: false,
    }
  },
  computed: {
    reversedMessage() {
      // `this` points to the vm instance
      if (this.category.available) {
        return 'Activado'
      } else {
        return 'Desactivado'
      }
    },
  },
  methods: {
    getImgUrl(urlImage) {
      // const image = `http://localhost:3000/${urlImage}`
      const image = `${this.$config.baseImageURL}/${urlImage}`
      return image
    },
    selectFile(event) {
      // create a new FileReader to read this image and convert to base64 format
      const reader = new FileReader()
      // Define a callback function to run, when FileReader finishes its job
      reader.onload = (e) => {
        // Note: arrow function used here, so that "this.imageData" refers to the imageData of Vue component
        // Read image as base64 and set to imageData
        this.imageSelected = e.target.result
      }
      if (event) {
        reader.readAsDataURL(event)
      }
    },
    close() {
      this.dialog = false
      this.form.name = ''
      this.form.description = ''
      this.form.available = false
      this.form.image = ''
      this.imageSelected = null
    },
    loadDataForm(category) {
      this.form.idCategory = category._id
      this.form.name = category.name
      this.form.description = category.description
      this.form.available = category.available
      this.form.image = category.image
    },
    async updateCategory() {
      if (this.$refs.form.validate()) {
        try {
          this.loading = true

          // Validate image selected update
          if (this.imageSelected != null) {
            /// upload image cloudinary
            const instanceResult = await this.$cloudinary.upload(
              this.imageSelected,
              {
                folder: 'categories',
                uploadPreset: 'megashop_unsigned',
              }
            )
            this.image = instanceResult.secure_url
          } else {
            this.image = this.category.image
          }
          // create Object Update
          const categoryUpdate = {
            name: this.form.name,
            description: this.form.description,
            available: this.form.available,
            image: this.image,
          }

          await this.$axios.$put(
            `/category/update/${this.form.idCategory}`,
            categoryUpdate
          )
          this.loading = false
          this.close()
          this.getCategory()
          this.$swal(
            'Actualizada!',
            `Categoria actualizada correctamente`,
            'success'
          )
        } catch (error) {
          this.loading = false
          this.close()
          this.$swal({
            icon: 'error',
            position: 'center',
            title: 'Error al actualizar la categoria',
            text: 'Por favor intentelo nuevamente',
            showConfirmButton: false,
            showCloseButton: false,
            timer: 3000,
          })
        }
      }
    },
    async getCategory() {
      try {
        const categoryData = await this.$axios.$get(
          `/category/getOneAdmin/${this.$route.params.id}`
        )
        this.category = categoryData.data
        this.form.idCategory = this.category._id
        this.form.name = this.category.name
        this.form.description = this.category.description
        this.form.available = this.category.available
        this.form.image = this.category.image
      } catch (error) {
        this.category = {}
      }
    },
    deleteCategory(category) {
      this.$swal({
        title: `¿Eliminar categoria: ${category.name}?`,
        text: 'Esta acción eliminará definitivamente la categoría seleccionada',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Si, Eliminar!',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$axios.$delete(`/category/delete/${category._id}`)

            this.$router.back()
            this.$swal('Eliminada!', `Categoria elimina`, 'success')
          } catch (error) {
            this.$swal('error!', `${error}`, 'error')
          }
        }
      })
    },
    getColor(state) {
      if (state) return 'green accent-5'
      else return 'red accent-3'
    },
    getText(text) {
      if (text) {
        return 'Habilitada'
      } else return 'Desactivada'
    },
    to() {
      this.$router.back()
    },
  },
}
</script>
<style scoped>
.cropper {
  height: 400px;
  background: #ddd;
}
.upload-example-cropper {
  border: solid 1px #eee;
  height: 200px;
  width: 100%;
}

.button-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 17px;
}

.button {
  color: white;
  font-size: 16px;
  padding: 10px 20px;
  background: #3fb37f;
  cursor: pointer;
  transition: background 0.5s;
}

.button:hover {
  background: #38d890;
}

.button input {
  display: none;
}
</style>
