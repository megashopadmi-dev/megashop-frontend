<template>
  <v-app dark>
    <v-navigation-drawer
      v-model="drawer"
      :mini-variant="miniVariant"
      :clipped="clipped"
      fixed
      color="primary"
      dark
      app
    >
      <v-list dense nav>
        <v-list-item two-line :class="miniVariant && 'px-0'">
          <v-list-item-avatar
            class="profile-avatar"
            color="white"
            :title="uploadingPhoto ? 'Subiendo foto…' : 'Cambiar foto de perfil'"
            @click="choosePhoto"
          >
            <img v-if="profilePhoto" :src="profilePhoto" alt="Foto de perfil" />
            <span v-else class="primary--text font-weight-bold">{{
              initials
            }}</span>
            <div v-if="uploadingPhoto" class="profile-avatar__overlay is-busy">
              <v-progress-circular indeterminate size="20" width="2" />
            </div>
            <div v-else class="profile-avatar__overlay">
              <v-icon small>mdi-camera</v-icon>
            </div>
          </v-list-item-avatar>
          <input
            ref="photoInput"
            type="file"
            accept="image/png, image/jpeg, image/webp"
            class="d-none"
            @change="onPhotoSelected"
          />

          <v-list-item-content>
            <v-list-item-title
              >{{ $auth.user.name }}
              {{ $auth.user.lastName }}</v-list-item-title
            >
            <v-list-item-subtitle>{{ $auth.user.email }}</v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>

        <v-divider></v-divider>
        <v-list-item v-for="(item, i) in items" :key="i" :to="item.to" router>
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>

          <v-list-item-content>
            <v-list-item-title v-text="item.title" />
          </v-list-item-content>
        </v-list-item>
      </v-list>

      <div class="pa-2">
        <v-btn class="pink text-capitalize" dark block @click="logout"
          >Cerrar Sesión</v-btn
        >
      </div>
    </v-navigation-drawer>
    <v-app-bar :clipped-left="clipped" fixed app color="primary" dark>
      <v-app-bar-nav-icon @click.stop="drawer = !drawer" />
      <v-btn nuxt to="/" class="text-capitalize blue-grey">{{ title }}</v-btn>
      <v-spacer />
    </v-app-bar>
    <v-main>
      <v-container fluid>
        <nuxt />
      </v-container>
    </v-main>
    <v-footer :absolute="!fixed" app>
      <span>&copy; {{ new Date().getFullYear() }}Megashop</span>
    </v-footer>
  </v-app>
</template>

<script>
export default {
  data() {
    return {
      clipped: false,
      drawer: false,
      fixed: true,
      items: [
        {
          icon: 'mdi-apps',
          title: 'Dashboard',
          to: '/admin/',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Categorías',
          to: '/admin/category',
        },
        {
          icon: 'mdi-apps',
          title: 'Marcas',
          to: '/admin/brands',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Productos',
          to: '/admin/product',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Aliados',
          to: '/admin/affiliate',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Categorias de Aliados',
          to: '/admin/categoryAllies',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Banners',
          to: '/admin/banner',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Posters',
          to: '/admin/poster',
        },
        {
          icon: 'mdi-chart-bubble',
          title: 'Promociones',
          to: '/admin/promotion',
        },
        {
          icon: 'mdi-account-group',
          title: 'Usuarios',
          to: '/admin/user',
        },

        {
          icon: 'mdi-account-group',
          title: 'Burned',
          to: '/admin/burnerd',
        },
        {
          icon: 'mdi-account-group',
          title: 'Ordenes',
          to: '/admin/order',
        },
        {
          icon: 'mdi-key',
          title: 'Gestiòn de Contraseña',
          to: '/admin/password',
        },
        {
          icon: 'mdi-cog-outline',
          title: 'Configuración',
          to: '/admin/config',
        },

        /*  {
          icon: 'mdi-alert-decagram',
          title: 'Promociones',
          to: '/admin/promotion',
        },
       
        {
          icon: 'mdi-bell',
          title: 'Notificaciones',
          to: '/admin/notification',
        },
        {
          icon: 'mdi-order-bool-ascending-variant',
          title: 'Ordenes de Servicios',
          to: '/admin/order_service',
        },
        {
          icon: 'mdi-calendar-clock',
          title: 'Servicios Solicitados',
          to: '/admin/order',
        },
        {
          icon: 'mdi-calendar-clock',
          title: 'Cupones de descuento',
          to: '/admin/coupon',
        },
        {
          icon: 'mdi-cog',
          title: 'Configuraciones',
          to: '/admin/configuration',
        }, */
      ],

      miniVariant: false,
      title: 'Megashop',
      uploadingPhoto: false,
    }
  },
  computed: {
    // Foto guardada del usuario; la imagen genérica por defecto no cuenta
    profilePhoto() {
      const url = this.$auth.user && this.$auth.user.imageProfile
      if (!url || url.includes('pixabay.com')) return ''
      return url
    },
    initials() {
      const u = this.$auth.user || {}
      const text = `${(u.name || '').charAt(0)}${(u.lastName || '').charAt(0)}`
      return text.toUpperCase() || 'A'
    },
  },
  methods: {
    choosePhoto() {
      if (!this.uploadingPhoto) this.$refs.photoInput.click()
    },
    async onPhotoSelected(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file) return
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
        this.$swal({
          icon: 'warning',
          title: 'Formato no válido',
          text: 'Elige una imagen JPG, PNG o WEBP.',
        })
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        this.$swal({
          icon: 'warning',
          title: 'Imagen demasiado grande',
          text: 'La foto debe pesar como máximo 5 MB.',
        })
        return
      }

      this.uploadingPhoto = true
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
        const uploaded = await this.$cloudinary.upload(dataUrl, {
          folder: 'profile',
          uploadPreset: 'megashop_unsigned',
        })
        const res = await this.$axios.$put('/user/me/photo', {
          imageProfile: uploaded.secure_url,
        })
        this.$auth.setUser({
          ...this.$auth.user,
          imageProfile: res.data.imageProfile,
        })
        this.$swal({
          icon: 'success',
          title: 'Foto actualizada',
          timer: 1800,
          showConfirmButton: false,
        })
      } catch (error) {
        const data = error.response && error.response.data
        this.$swal({
          icon: 'error',
          title: 'No se pudo cambiar la foto',
          text:
            (data && data.message) ||
            'Inténtalo de nuevo en unos segundos.',
        })
      } finally {
        this.uploadingPhoto = false
      }
    },
    logout() {
      this.$swal({
        title: `¿Cerrar sesión del usuario: ${this.$auth.user.name}?`,
        text: 'Esta acción finalizará la sesión actual',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Cerrar Sesión',
        cancelButtonText: 'Cancelar',
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await this.$auth.logout()
            // this.$router.push('/')
          } catch (error) {}
        }
      })
    },
  },
}
</script>
<style>
.v-main {
  background-color: #f0f2f5;
}

/* Avatar del administrador: clic para cambiar la foto */
.profile-avatar {
  position: relative;
  cursor: pointer;
  overflow: hidden;
}
.profile-avatar img {
  object-fit: cover;
}
.profile-avatar__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  opacity: 0;
  transition: opacity 0.2s ease;
}
.profile-avatar:hover .profile-avatar__overlay,
.profile-avatar__overlay.is-busy {
  opacity: 1;
}
</style>
