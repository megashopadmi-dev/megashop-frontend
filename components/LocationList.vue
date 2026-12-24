<template>
  <ul v-if="locations.length" class="ll">
    <li v-for="(loc, i) in locations" :key="loc._id || i">
      <v-icon small color="primary">mdi-map-marker</v-icon>
      <span class="ll__text">{{ loc.mainStreet || 'Ubicación sin nombre' }}</span>
      <v-btn
        icon
        small
        aria-label="Editar ubicación"
        :disabled="!!deleting"
        @click="$emit('edit', loc)"
      >
        <v-icon small>mdi-pencil-outline</v-icon>
      </v-btn>
      <v-btn
        icon
        small
        color="red"
        aria-label="Eliminar ubicación"
        :disabled="!!deleting"
        :loading="!!deleting && deleting === loc._id"
        @click="$emit('remove', loc)"
      >
        <v-icon small>mdi-delete-outline</v-icon>
      </v-btn>
    </li>
  </ul>
  <p v-else class="ll__empty">Aún no hay ubicaciones registradas.</p>
</template>

<script>
export default {
  props: {
    locations: { type: Array, default: () => [] },
    // _id de la ubicación que se está eliminando
    deleting: { type: String, default: '' },
  },
}
</script>

<style lang="scss" scoped>
.ll {
  list-style: none;
  padding: 0 !important;
  margin: 12px 0 0;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 4px;
    border-bottom: 1px solid #e6eaf5;
  }
}
.ll__text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.ll__empty {
  margin: 16px 0;
  text-align: center;
  color: #6b7490;
}
</style>
