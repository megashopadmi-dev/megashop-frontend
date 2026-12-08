<template>
  <nuxt-link :to="router" class="product-card-link">
    <article class="product-card">
      <div class="product-card__media">
        <v-img
          :src="optimizeImage(product.image && product.image[0], 600)"
          :alt="product.name"
          aspect-ratio="1"
          contain
          class="product-card__img"
        >
          <template #placeholder>
            <div class="product-card__skeleton" />
          </template>
        </v-img>

        <span v-if="badge" class="product-card__badge">{{ badge }}</span>
        <span v-if="tag" class="product-card__tag">{{ tag }}</span>

        <div class="product-card__cta">
          Ver producto
          <v-icon small color="white" class="ml-1">mdi-arrow-right</v-icon>
        </div>
      </div>

      <div class="product-card__body">
        <h3 v-snip="2" class="product-card__name">{{ product.name }}</h3>
        <div class="product-card__prices">
          <span class="product-card__price">${{ format(price) }}</span>
          <del v-if="oldPrice" class="product-card__old">
            ${{ format(oldPrice) }}
          </del>
        </div>
      </div>
    </article>
  </nuxt-link>
</template>

<script>
import { optimizeImage } from '../utils/cloudinary'
export default {
  props: {
    product: { type: Object, required: true },
    router: { type: String, required: true },
    price: { type: [Number, String], default: 0 },
    oldPrice: { type: [Number, String], default: null },
    badge: { type: String, default: '' },
    tag: { type: String, default: '' },
  },
  methods: {
    optimizeImage,
    format(value) {
      const num = Number(value)
      if (Number.isNaN(num)) return value
      return Number.isInteger(num) ? num : num.toFixed(2)
    },
  },
}
</script>

<style lang="scss" scoped>
.product-card-link {
  text-decoration: none;
  color: inherit;
  display: block;
  height: 100%;
}

.product-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #eef0f5;
  border-radius: 18px;
  overflow: hidden;
  transition: transform 0.25s ease, box-shadow 0.25s ease,
    border-color 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    border-color: transparent;
    box-shadow: 0 18px 40px -18px rgba(43, 75, 163, 0.45);
  }
}

.product-card__media {
  position: relative;
  background: #f5f7fb;
  padding: 14px;
}

.product-card__img {
  border-radius: 12px;
  transition: transform 0.4s ease;
}

.product-card:hover .product-card__img {
  transform: scale(1.05);
}

.product-card__skeleton {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #eceff5 25%, #f6f8fc 50%, #eceff5 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}

.product-card__badge,
.product-card__tag {
  position: absolute;
  top: 12px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 4px 10px;
  border-radius: 999px;
  color: #fff;
}

.product-card__badge {
  left: 12px;
  background: linear-gradient(135deg, #ff5f6d, #ff3d71);
  box-shadow: 0 6px 14px -6px rgba(255, 61, 113, 0.7);
}

.product-card__tag {
  right: 12px;
  background: #16a34a;
}

.product-card__cta {
  position: absolute;
  left: 50%;
  bottom: 14px;
  transform: translate(-50%, 12px);
  opacity: 0;
  background: #2b4ba3;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 7px 16px;
  border-radius: 999px;
  white-space: nowrap;
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.product-card:hover .product-card__cta {
  opacity: 1;
  transform: translate(-50%, 0);
}

.product-card__body {
  padding: 14px 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.product-card__name {
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.35;
  color: #1c2340;
  min-height: 2.7em;
}

.product-card__prices {
  margin-top: auto;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
}

.product-card__price {
  font-size: 1.3rem;
  font-weight: 800;
  color: #2b4ba3;
}

.product-card__old {
  font-size: 0.9rem;
  color: #9aa3b8;
}

@media (hover: none) {
  .product-card__cta {
    display: none;
  }
}
</style>
