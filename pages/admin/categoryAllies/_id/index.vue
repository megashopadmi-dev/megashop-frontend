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

    <!-- Aliados de esta categoría -->
    <section v-if="category && category._id" class="cd-allies">
      <div class="cd-allies__head">
        <div>
          <span class="cd-eyebrow">Aliados</span>
          <h2>
            {{ allies.length }}
            {{ allies.length === 1 ? 'aliado' : 'aliados' }} en
            {{ category.name }}
          </h2>
        </div>
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold"
          @click="openAdd"
        >
          <v-icon left>mdi-plus</v-icon>
          Agregar aliado
        </v-btn>
      </div>

      <div v-if="allies.length" class="cd-allies__grid">
        <div v-for="ally in allies" :key="ally._id" class="cd-ally">
          <NuxtLink :to="`/admin/affiliate/${ally._id}`" class="cd-ally__main">
            <v-avatar size="44" color="#eef2fd">
              <v-img v-if="ally.imageProfile" :src="ally.imageProfile" />
              <span v-else class="cd-ally__initial">{{
                (ally.name || '?').charAt(0).toUpperCase()
              }}</span>
            </v-avatar>
            <div class="cd-ally__text">
              <span class="cd-ally__name">{{ ally.name }}</span>
              <span
                class="cd-ally__state"
                :class="ally.state ? 'is-on' : 'is-off'"
                >{{ ally.state ? 'Activo' : 'Inactivo' }}</span
              >
            </div>
          </NuxtLink>
          <v-btn
            small
            rounded
            outlined
            color="primary"
            class="text-none font-weight-bold"
            @click="openMove(ally)"
          >
            <v-icon left small>mdi-swap-horizontal</v-icon>
            Mover
          </v-btn>
        </div>
      </div>
      <div v-else class="cd-allies__empty">
        Esta categoría todavía no tiene aliados. Usa “Agregar aliado” para
        traer uno de otra categoría o crea uno nuevo en
        <NuxtLink to="/admin/affiliate">Aliados</NuxtLink>.
      </div>
    </section>

    <ally-category-dialog
      v-model="moveDialog"
      :allies="allAllies"
      :categories="categories"
      :fixed-ally="moveAlly"
      :target-category="moveTarget"
      @saved="loadAllies"
    />
  </v-container>
</template>
<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ params, $axios }) {
    try {
      const { data } = await $axios.$get(
        `/categoryAllies/getOneAdmin/${params.id}`
      )
      return {
        category: data,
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
      allies: [],
      allAllies: [],
      categories: [],
      moveDialog: false,
      moveAlly: null,
      moveTarget: '',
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
  mounted() {
    this.loadAllies()
  },
  methods: {
    async loadAllies() {
      const id = this.$route.params.id
      const [allies, categories] = await Promise.all([
        this.$axios.$get('/allies/getAllAdmin').catch(() => null),
        this.$axios.$get('/categoryAllies/getAllAdmin').catch(() => null),
      ])
      if (allies) {
        this.allAllies = allies.data || []
        this.allies = this.allAllies
          .filter((a) => {
            const c = a.category
            return (c && typeof c === 'object' ? c._id : c) === id
          })
          .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'es'))
      }
      if (categories) this.categories = categories.data || []
    },
    openMove(ally) {
      this.moveAlly = ally
      this.moveTarget = ''
      this.moveDialog = true
    },
    openAdd() {
      this.moveAlly = null
      this.moveTarget = this.$route.params.id
      this.moveDialog = true
    },
    getImgUrl(urlImage) {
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
                folder: 'categoriesAllies',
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
            `/categoryAllies/update/${this.form.idCategory}`,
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
          `/categoryAllies/getOneAdmin/${this.$route.params.id}`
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
      if (this.allies.length) {
        this.$swal({
          icon: 'info',
          title: 'La categoría tiene aliados',
          text: `Mueve primero ${
            this.allies.length === 1
              ? 'su aliado'
              : `sus ${this.allies.length} aliados`
          } a otra categoría y luego podrás eliminarla.`,
        })
        return
      }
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
            await this.$axios.$delete(`/categoryAllies/delete/${category._id}`)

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
.cd-allies {
  margin-top: 28px;
}
.cd-allies__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}
.cd-allies__head h2 {
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #1c2340;
}
.cd-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #4f7cff;
  margin-bottom: 4px;
}
.cd-allies__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}
.cd-ally {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: #fff;
  border: 1px solid #eef0f5;
  border-radius: 18px;
  box-shadow: 0 18px 36px -30px rgba(28, 35, 64, 0.45);
}
.cd-ally__main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}
.cd-ally__initial {
  font-weight: 800;
  color: #2b4ba3;
}
.cd-ally__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.cd-ally__name {
  font-weight: 700;
  color: #1c2340;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cd-ally__main:hover .cd-ally__name {
  color: #2b4ba3;
}
.cd-ally__state {
  font-size: 0.78rem;
  font-weight: 600;
}
.cd-ally__state.is-on {
  color: #16a34a;
}
.cd-ally__state.is-off {
  color: #dc2626;
}
.cd-allies__empty {
  padding: 22px;
  text-align: center;
  color: #6b7490;
  border: 1px dashed #d8dde9;
  border-radius: 18px;
  background: #fff;
}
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
