<template>
  <v-navigation-drawer v-model="drawer" app bottom temporary>
    <v-list dense nav>
      <v-list-item-group
        v-model="group"
        active-class="deep-purple--text text--accent-4"
      >
        <v-list-item v-for="(item, i) in links" :key="i" :to="item.to" router>
          <v-list-item-title>{{ item.text }}</v-list-item-title>
        </v-list-item>
        <v-list-item
          v-for="item in linksAuth"
          :key="item.name"
          :to="item.to"
          router
        >
          <v-list-item-title>{{ item.text }}</v-list-item-title>
        </v-list-item>
      </v-list-item-group>
    </v-list>
  </v-navigation-drawer>
</template>

<script>
import { mapMutations } from 'vuex'
export default {
  data: () => ({
    group: null,
    links: [
      {
        text: 'Inicio',
        to: '/',
      },
      {
        text: 'Promociones',
        to: '/promotions',
      },
      {
        text: 'Aliados',
        to: '/affiliates',
      },
      {
        text: 'Burned',
        to: '/burned',
      },
    ],
    linksAuth: [
      {
        text: 'Acceder',
        to: '/auth/login',
      },
    ],
  }),
  computed: {
    drawer: {
      get() {
        return this.$store.state.drawer
      },
      set(val) {
        this.setDrawer(val)
      },
    },
  },
  methods: {
    ...mapMutations({ setDrawer: 'SET_DRAWER' }),
  },
}
</script>

<style></style>
