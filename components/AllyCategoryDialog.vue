<template>
  <v-dialog :value="value" max-width="520" @input="$emit('input', $event)">
    <v-card class="acd">
      <div class="acd-head">
        <span class="acd-eyebrow">Aliados</span>
        <h3>{{ fixedAlly ? 'Mover a otra categoría' : 'Agregar aliado a la categoría' }}</h3>
      </div>
      <v-card-text class="pt-2">
        <v-form ref="form" v-model="valid" lazy-validation>
          <v-autocomplete
            v-model="allyId"
            :items="allyOptions"
            item-text="name"
            item-value="_id"
            :disabled="!!fixedAlly"
            :rules="[(v) => !!v || 'Seleccione un aliado']"
            no-data-text="No hay otros aliados para agregar"
            prepend-inner-icon="mdi-storefront-outline"
            label="Aliado"
            outlined
            dense
          >
            <template #item="{ item }">
              <v-list-item-avatar size="32" class="my-1">
                <v-img v-if="item.imageProfile" :src="item.imageProfile" />
                <v-icon v-else>mdi-storefront-outline</v-icon>
              </v-list-item-avatar>
              <v-list-item-content>
                <v-list-item-title class="font-weight-bold">{{
                  item.name
                }}</v-list-item-title>
                <v-list-item-subtitle>{{
                  categoryName(item.category)
                }}</v-list-item-subtitle>
              </v-list-item-content>
            </template>
          </v-autocomplete>

          <div v-if="selectedAlly" class="acd-current">
            Categoría actual:
            <b>{{ categoryName(selectedAlly.category) }}</b>
          </div>

          <v-select
            v-model="categoryId"
            :items="categories"
            item-text="name"
            item-value="_id"
            :rules="[(v) => !!v || 'Seleccione la categoría']"
            :menu-props="{ offsetY: true, maxHeight: 320 }"
            prepend-inner-icon="mdi-shape-outline"
            label="Nueva categoría"
            outlined
            dense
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
          </v-select>
        </v-form>
      </v-card-text>
      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn text rounded class="text-none" @click="$emit('input', false)"
          >Cancelar</v-btn
        >
        <v-btn
          rounded
          depressed
          color="primary"
          class="text-none font-weight-bold px-5"
          :loading="saving"
          :disabled="!allyId || !categoryId || sameCategory"
          @click="save"
        >
          {{ fixedAlly ? 'Mover aliado' : 'Agregar aliado' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    value: { type: Boolean, default: false },
    allies: { type: Array, default: () => [] },
    categories: { type: Array, default: () => [] },
    // Aliado fijo (modo "mover"); si es null se elige de la lista
    fixedAlly: { type: Object, default: null },
    // Categoría de destino sugerida (modo "agregar")
    targetCategory: { type: String, default: '' },
  },
  data: () => ({
    valid: true,
    saving: false,
    allyId: null,
    categoryId: null,
  }),
  computed: {
    allyOptions() {
      if (this.fixedAlly) return [this.fixedAlly]
      // Al agregar, mostrar solo los aliados que aún no están en la categoría
      return this.allies.filter(
        (a) => this.catId(a.category) !== this.targetCategory
      )
    },
    selectedAlly() {
      return this.allies.find((a) => a._id === this.allyId) || this.fixedAlly
    },
    sameCategory() {
      return (
        !!this.selectedAlly &&
        this.catId(this.selectedAlly.category) === this.categoryId
      )
    },
  },
  watch: {
    value(open) {
      if (open) this.reset()
    },
  },
  methods: {
    catId(category) {
      return category && typeof category === 'object'
        ? category._id
        : category || ''
    },
    categoryName(category) {
      const id = this.catId(category)
      const found = this.categories.find((c) => c._id === id)
      return found ? found.name : 'Sin categoría'
    },
    reset() {
      this.allyId = this.fixedAlly ? this.fixedAlly._id : null
      this.categoryId = this.fixedAlly ? null : this.targetCategory || null
      if (this.$refs.form) this.$refs.form.resetValidation()
    },
    async save() {
      if (!this.$refs.form.validate()) return
      this.saving = true
      try {
        await this.$axios.$put(`/allies/updateAdmin/${this.allyId}`, {
          category: this.categoryId,
        })
        const ally = this.selectedAlly
        const cat = this.categories.find((c) => c._id === this.categoryId)
        this.$emit('input', false)
        this.$emit('saved')
        this.$swal({
          icon: 'success',
          title: 'Aliado actualizado',
          text: `${ally ? ally.name : 'El aliado'} ahora está en ${
            cat ? cat.name : 'la categoría'
          }.`,
          timer: 2200,
          showConfirmButton: false,
        })
      } catch (error) {
        const msg =
          (error.response &&
            error.response.data &&
            (error.response.data.message ||
              (error.response.data.errors &&
                error.response.data.errors[0].msg))) ||
          'Inténtelo nuevamente'
        this.$swal({ icon: 'error', title: 'No se pudo mover', text: msg })
      } finally {
        this.saving = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.acd {
  border-radius: 24px !important;
}
.acd-head {
  padding: 24px 24px 8px;
  h3 {
    font-size: 1.3rem;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #1c2340;
  }
}
.acd-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #4f7cff;
  margin-bottom: 4px;
}
.acd-current {
  margin: -8px 0 18px;
  font-size: 0.85rem;
  color: #6b7490;
}
</style>
