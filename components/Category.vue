<template>
  <v-slide-group show-arrows class="category-group">
    <v-slide-item v-for="category in categories" :key="category._id">
      <NuxtLink
        :to="{ name: 'category-id', params: { id: category._id } }"
        class="category-tile"
      >
        <div class="category-tile__icon">
          <v-img
            height="100%"
            width="100%"
            :src="optimizeImage(category.image, 200)"
          />
        </div>
        <span class="category-tile__name">{{ category.name }}</span>
      </NuxtLink>
    </v-slide-item>
  </v-slide-group>
</template>

<script>
import { optimizeImage } from '../utils/cloudinary'
export default {
  props: ['categories', 'router'],
  methods: { optimizeImage },
}
</script>

<style lang="scss" scoped>
.category-tile {
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 116px;
  padding: 18px 8px 14px;
  margin: 6px 8px;
  border-radius: 20px;
  background: #fff;
  border: 1px solid #eef0f5;
  transition: transform 0.25s ease, box-shadow 0.25s ease,
    border-color 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: transparent;
    box-shadow: 0 16px 32px -16px rgba(43, 75, 163, 0.45);
  }
}

.category-tile__icon {
  width: 68px;
  height: 68px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eaf0ff, #f5f7fb);
  overflow: hidden;
  transition: background 0.25s ease;
}

.category-tile__name {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #1c2340;
  text-align: center;
  line-height: 1.2;
}
</style>
