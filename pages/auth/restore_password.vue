<template>
  <div class="rp">
    <v-container class="rp-wrap">
      <div class="rp-card">
        <!-- Panel de marca -->
        <aside class="rp-brand">
          <span class="rp-brand__icon">
            <v-icon size="30" color="white">mdi-lock-reset</v-icon>
          </span>
          <h2>Recupera el acceso a tu cuenta</h2>
          <p>Te enviamos un enlace seguro para que crees una contraseña nueva.</p>
          <ol class="rp-steps">
            <li :class="{ 'is-done': sent }">
              <span>
                <v-icon v-if="sent" x-small color="#2b4ba3">mdi-check</v-icon>
                <template v-else>1</template>
              </span>
              Escribe el correo de tu cuenta
            </li>
            <li :class="{ 'is-active': sent }">
              <span>2</span>
              Abre el enlace que te llega al correo
            </li>
            <li>
              <span>3</span>
              Crea tu nueva contraseña e inicia sesión
            </li>
          </ol>
        </aside>

        <!-- Formulario -->
        <section class="rp-main">
          <template v-if="!sent">
            <span class="rp-eyebrow">Recuperar contraseña</span>
            <h1 class="rp-title">¿Olvidaste tu contraseña?</h1>
            <p class="rp-text">
              No te preocupes. Escribe el correo con el que te registraste y te
              enviaremos un enlace para restablecerla.
            </p>

            <v-form ref="form" v-model="valid" lazy-validation @submit.prevent="sendEmail">
              <label class="rp-label" for="rp-email">Correo electrónico</label>
              <v-text-field
                id="rp-email"
                v-model.trim="email"
                :rules="emailRules"
                :error-messages="notFound ? 'No encontramos una cuenta con este correo.' : ''"
                type="email"
                autocomplete="email"
                placeholder="tucorreo@ejemplo.com"
                prepend-inner-icon="mdi-email-outline"
                outlined
                rounded
                autofocus
                @input="notFound = false"
              ></v-text-field>

              <v-btn
                type="submit"
                x-large
                block
                rounded
                depressed
                color="primary"
                class="rp-cta text-none font-weight-bold"
                :loading="loading"
              >
                <v-icon left>mdi-send-outline</v-icon>
                Enviar enlace
              </v-btn>
            </v-form>
          </template>

          <!-- Enviado -->
          <template v-else>
            <div class="rp-sent__icon">
              <v-icon size="40" color="#16a34a">mdi-email-check-outline</v-icon>
            </div>
            <span class="rp-eyebrow">Correo enviado</span>
            <h1 class="rp-title">Revisa tu correo</h1>
            <p class="rp-text">
              Enviamos un enlace para restablecer tu contraseña a
              <b>{{ email }}</b>.
            </p>
            <ul class="rp-tips">
              <li>
                <v-icon small color="primary">mdi-folder-alert-outline</v-icon>
                Si no lo ves en unos minutos, revisa la carpeta de spam o promociones.
              </li>
              <li>
                <v-icon small color="primary">mdi-link-variant</v-icon>
                El enlace es personal y vence después de un tiempo: úsalo pronto.
              </li>
            </ul>

            <v-btn
              x-large
              block
              rounded
              depressed
              color="primary"
              class="rp-cta text-none font-weight-bold"
              nuxt
              to="/auth/login"
            >
              <v-icon left>mdi-login</v-icon>
              Ir a iniciar sesión
            </v-btn>
            <div class="rp-resend">
              <span>¿No te llegó?</span>
              <button type="button" :disabled="cooldown > 0 || loading" @click="sendEmail">
                {{ cooldown > 0 ? `Reenviar en ${cooldown} s` : 'Reenviar correo' }}
              </button>
              <span class="rp-dot">·</span>
              <button type="button" @click="changeEmail">Usar otro correo</button>
            </div>
          </template>

          <div class="rp-foot">
            <v-icon small color="#6b7490">mdi-arrow-left</v-icon>
            <span>¿Recordaste tu contraseña?</span>
            <NuxtLink to="/auth/login">Inicia sesión</NuxtLink>
          </div>
        </section>
      </div>
    </v-container>
  </div>
</template>

<script>
const COOLDOWN = 60

export default {
  data() {
    return {
      valid: true,
      email: '',
      emailRules: [
        (v) => !!v || 'Escribe tu correo',
        (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '') || 'El correo no es válido',
      ],
      loading: false,
      sent: false,
      notFound: false,
      cooldown: 0,
      timer: null,
    }
  },
  head() {
    return { title: 'Recuperar contraseña' }
  },
  mounted() {
    // Permite llegar con el correo ya escrito (p. ej. desde el login)
    const q = this.$route.query.email
    if (typeof q === 'string') this.email = q.trim()
  },
  beforeDestroy() {
    clearInterval(this.timer)
  },
  methods: {
    startCooldown() {
      this.cooldown = COOLDOWN
      clearInterval(this.timer)
      this.timer = setInterval(() => {
        this.cooldown -= 1
        if (this.cooldown <= 0) clearInterval(this.timer)
      }, 1000)
    },
    changeEmail() {
      this.sent = false
      clearInterval(this.timer)
      this.cooldown = 0
    },
    async sendEmail() {
      if (this.loading) return
      if (!this.sent && !this.$refs.form.validate()) return
      this.loading = true
      this.notFound = false
      try {
        await this.$axios.$post('/auth/restartPassword/', {
          emailUser: this.email,
        })
        if (this.sent) {
          this.$swal({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Te enviamos el correo otra vez',
            showConfirmButton: false,
            timer: 2200,
          })
        }
        this.sent = true
        this.startCooldown()
      } catch (error) {
        const status = error.response && error.response.status
        const data = (error.response && error.response.data) || {}
        if (status === 400 && data.status === 'Email not found') {
          this.sent = false
          this.notFound = true
        } else {
          this.$swal({
            icon: 'error',
            title: 'No pudimos enviar el correo',
            text: 'Inténtalo de nuevo en unos minutos. Si el problema continúa, escríbenos a soporte@megashop.com.',
            confirmButtonColor: '#2b4ba3',
          })
        }
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
$ink: #1c2340;
$muted: #6b7490;
$primary: #2b4ba3;
$accent: #4f7cff;
$line: #eef0f5;

.rp {
  background: linear-gradient(180deg, #f3f6fd 0, #ffffff 520px);
  min-height: 100%;
}
.rp-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px);
  padding-top: 40px;
  padding-bottom: 56px;
}
.rp-card {
  width: 100%;
  max-width: 940px;
  display: grid;
  grid-template-columns: 5fr 6fr;
  background: #fff;
  border: 1px solid $line;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 32px 64px -40px rgba(28, 35, 64, 0.55);
}

/* Panel de marca */
.rp-brand {
  position: relative;
  padding: 40px 36px;
  color: #fff;
  background: radial-gradient(circle at 85% 10%, rgba(255, 255, 255, 0.18), transparent 45%),
    linear-gradient(150deg, $accent 0%, $primary 60%, #1f3780 100%);
  h2 {
    font-size: 1.55rem;
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: -0.01em;
    margin: 20px 0 8px;
  }
  p {
    opacity: 0.85;
    font-size: 0.95rem;
    line-height: 1.5;
  }
}
.rp-brand__icon {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
}
.rp-steps {
  list-style: none;
  padding: 0 !important;
  margin-top: 28px;
  display: grid;
  gap: 14px;
  li {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 0.92rem;
    font-weight: 600;
    opacity: 0.75;
    span {
      flex: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 800;
      border: 1.5px solid rgba(255, 255, 255, 0.55);
    }
    &:first-child,
    &.is-active {
      opacity: 1;
    }
    &.is-active span,
    &.is-done span {
      background: #fff;
      color: $primary;
      border-color: #fff;
    }
  }
}

/* Formulario */
.rp-main {
  padding: 44px 44px 32px;
  display: flex;
  flex-direction: column;
}
.rp-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: $accent;
  margin-bottom: 6px;
}
.rp-title {
  font-size: clamp(1.6rem, 3vw, 2.05rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: $ink;
}
.rp-text {
  color: $muted;
  font-size: 0.96rem;
  line-height: 1.55;
  margin: 10px 0 24px;
  b {
    color: $ink;
    word-break: break-all;
  }
}
.rp-label {
  display: block;
  font-size: 0.82rem;
  font-weight: 700;
  color: $ink;
  margin-bottom: 8px;
}
.rp-cta {
  box-shadow: 0 16px 32px -18px rgba(43, 75, 163, 0.9) !important;
}
.rp-sent__icon {
  width: 72px;
  height: 72px;
  border-radius: 22px;
  background: #e8f7ee;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
}
.rp-tips {
  list-style: none;
  padding: 14px 16px !important;
  margin-bottom: 22px;
  border-radius: 16px;
  background: #f6f8fe;
  border: 1px solid #dbe3fb;
  display: grid;
  gap: 10px;
  li {
    display: flex;
    gap: 10px;
    font-size: 0.88rem;
    color: #3f4763;
    line-height: 1.45;
    .v-icon {
      margin-top: 1px;
    }
  }
}
.rp-resend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  font-size: 0.88rem;
  color: $muted;
  button {
    font-weight: 700;
    color: $primary;
    &:hover:not(:disabled) {
      text-decoration: underline;
    }
    &:disabled {
      color: $muted;
      cursor: default;
    }
  }
}
.rp-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 26px;
  font-size: 0.9rem;
  color: $muted;
  a {
    font-weight: 700;
    color: $primary;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
}

@media (max-width: 860px) {
  .rp-card {
    grid-template-columns: 1fr;
  }
  .rp-brand {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 22px;
    h2 {
      font-size: 1.05rem;
      margin: 0;
    }
    p,
    .rp-steps {
      display: none;
    }
  }
  .rp-brand__icon {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 14px;
  }
  .rp-main {
    padding: 30px 22px 24px;
  }
}
</style>
