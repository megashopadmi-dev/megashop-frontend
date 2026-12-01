<template>
  <v-container fluid>
    <v-card>
      <v-toolbar color="primary" dark flat>
        <template #extension>
          <v-tabs v-model="model" centered slider-color="yellow">
            <v-tab v-model="term"> Terminos y condiciones </v-tab>
            <v-tab v-model="politic"> Politicas de Privacidad </v-tab>
          </v-tabs>
        </template>
      </v-toolbar>

      <v-tabs-items v-model="model">
        <v-tab-item>
          <v-card v-if="model === 0" flat>
            <v-row>
              <v-col cols="12" class="my-n2">
                <h1 class="ma-4">Terminos y Condiciones</h1>
                <client-only>
                  <VueEditor v-model="term" class="ma-8" />
                </client-only>
              </v-col>
            </v-row>
          </v-card>
        </v-tab-item>
        <v-tab-item>
          <v-card flat>
            <v-row>
              <v-col cols="12" class="my-n2">
                <h1 class="ma-4">Politicas de Privacidad</h1>
                <client-only>
                  <VueEditor v-model="politic" class="ma-8" />
                </client-only>
              </v-col>
            </v-row>
          </v-card>
        </v-tab-item>
      </v-tabs-items>

      <v-card-actions>
        <v-spacer></v-spacer>

        <v-btn
          color="primary"
          depressed
          class="text-capitalize white--text mr-6"
          @click="editTermsAndPolitics()"
          >Editar</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const termAdnCond = await $axios.$get(`/company/getTermAndConditions`)

      const politicsQuery = await $axios.$get(`/company/getPoliciesPrivacy`)

      return {
        termAdnCond: termAdnCond.data,
        politicsQuery: politicsQuery.data,
      }
    } catch (error) {
      return {
        termAdnCond: [],
      }
    }
  },
  data() {
    return {
      term: '',
      politic: '',
      model: 0,
    }
  },

  created() {
    this.term = this.termAdnCond
    this.politic = this.politicsQuery
  },

  methods: {
    async lodaData() {
      try {
        const termData = await this.$axios.$get(`/company/getTermAndConditions`)

        const politicData = await this.$axios.$get(
          `/company/getPoliciesPrivacy`
        )

        this.term = termData.data
        this.politic = politicData.data
      } catch (error) {
        console.log(error)
      }
    },
    async editTermsAndPolitics() {
      try {
        if (this.model === 0) {
          if (this.term === '') {
            this.$swal({
              icon: 'error',
              position: 'center',
              title: 'Error al actualizar terminos y condiciones',
              text: 'Por favor intentelo nuevamente',
              showConfirmButton: false,
              showCloseButton: false,
              timer: 3000,
            })
          } else {
            await this.$axios({
              method: 'put',
              url: `/company/updateTermAndConditions/`,

              data: {
                termsAndConditions: this.term,
              },
            })

            this.lodaData()
            this.$swal({
              icon: 'success',
              title: 'Terminos y condiciones editadas correctamente',
              text: 'Se edito correctamente',
            })
          }
        } else if (this.model === 1) {
          if (this.politic === '') {
            this.$swal({
              icon: 'error',
              position: 'center',
              title: 'Error al actualizar Politicas de privacidad',
              text: 'Por favor intentelo nuevamente',
              showConfirmButton: false,
              showCloseButton: false,
              timer: 3000,
            })
          } else {
            await this.$axios({
              method: 'put',
              url: `/company/updatePoliciesPrivacy/`,

              data: {
                policiesPrivacy: this.politic,
              },
            })

            this.lodaData()
            this.$swal({
              icon: 'success',
              title: 'Politicas de privacidad editadas correctamente',
              text: 'Se edito correctamente',
            })
          }
        }
      } catch (error) {}
    },
  },
}
</script>

<style></style>
