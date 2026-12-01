<template>
  <v-slide-group multiple show-arrows>
    <v-slide-item
      v-for="category in categories"
      :key="category._id"
      v-slot="{ active }"
    >
      <v-hover v-slot="{ hover }" open-delay="200">
        <div>
          <v-card
            :input-value="active"
            outlined
            rounded
            align="center"
            class="rounded-circle mx-4 my-5 primary"
            height="80"
            width="80"
            :elevation="hover ? 16 : 2"
            :class="{ 'on-hover': hover }"
          >
            <v-card-title
              ><v-img
                class="mx-0"
                height="40"
                width="40"
                contain
                :src="category.image"
              >
              </v-img
            ></v-card-title>
          </v-card>
          <v-row class="d-flex justify-center pb-2">
            <p class="text-capitalize text-body-2">{{ category.name }}</p>
          </v-row>
        </div>
      </v-hover>
    </v-slide-item>
  </v-slide-group>
</template>

<script>
export default {
  props: ['categories', 'router'],
}
</script>

<style lang="scss" scoped>
.v-card {
  border-color: #032353;
}
.v-card:not(.on-hover) {
  opacity: 0.9;
  border-color: #08449c;
}
.routerLink {
  text-decoration: none;
}
</style>
