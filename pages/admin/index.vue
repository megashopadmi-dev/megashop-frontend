<template>
  <v-container fluid>
    <div v-if="dashboardData">
     
      <v-row dense>
        <v-col cols="12" xs="12" sm="4" md="3">
          <v-alert
            border="left"
            colored-border
            color="deep-purple accent-3"
            elevation="2"
          >
            <v-card-title class="headline">Categorias</v-card-title>
            <v-card-subtitle>{{ dashboardData.category }}</v-card-subtitle>
            <v-btn   :to="'/admin/category/'" text class="text-capitalize">Ver más</v-btn>
          </v-alert>
        </v-col>
        <v-col cols="12" xs="12" sm="4" md="3">
          <v-alert
            border="left"
            colored-border
            color="purple accent-3"
            elevation="2"
          >
            <v-card-title class="headline">Productos</v-card-title>
            <v-card-subtitle>{{ dashboardData.product }}</v-card-subtitle>
            <v-btn  :to="'/admin/product/'" text class="text-capitalize">Ver más</v-btn>
          </v-alert>
        </v-col>

        <v-col cols="12" xs="12" sm="4" md="3">
          <v-alert
            border="left"
            colored-border
            color="light-blue accent-3"
            elevation="2"
          >
            <v-card-title class="headline">Ordenes</v-card-title>
            <v-card-subtitle>{{ dashboardData.orders }}</v-card-subtitle>
            <v-btn text class="text-capitalize">Ver más</v-btn>
          </v-alert>
        </v-col>

        <v-col cols="12" xs="12" sm="4" md="3">
          <v-alert
            border="left"
            colored-border
            color="orange darken-3"
            elevation="2"
          >
            <v-card-title class="headline">Promociones</v-card-title>
            <v-card-subtitle>{{ dashboardData.promotion }}</v-card-subtitle>
            <v-btn  :to="'/admin/promotion/'" text class="text-capitalize">Ver más</v-btn>
          </v-alert>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12">
          <v-card elevation="2">
            <LineChart
              :data="chartData"
              :options="chartOptions"
              :height="200"
            />
          </v-card>
        </v-col>
      </v-row>
    </div>
    <div v-else>
      <h1>sin datos</h1>
    </div>
  </v-container>
</template>

<script>
export default {
  layout: 'dashboard',
  middleware: ['auth', 'admin'],
  async asyncData({ $axios }) {
    try {
      const dashboardData = await $axios.$get(`/dashboard/getAllService`)
      return {
        dashboardData,
      }
    } catch (error) {
      return {
        dashboardData: [],
      }
    }
  },
  data: () => ({
    headers: [
      {
        text: 'Cliente',
        align: 'start',
        sortable: false,
        value: 'client',
      },
      { text: 'Estado Servicio', value: 'state' },
      { text: 'Direccion', value: 'callePrincipal' },
      { text: 'Fecha de Servicio', value: 'date' },
      { text: 'Horario', value: 'hour' },
      { text: 'Actions', value: 'actions', sortable: false },
    ],
    chartData: {
      labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo'],
      datasets: [
        {
          label: 'Productos',
          borderColor: '#4bcc96',
          borderWidth: 4,
          data: [250, 220, 400, 150, 500],
        },
      ],
    },
    chartOptions: {
      responsive: true,
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Nuevos Productos Registrados',
        fontSize: 24,
        fontColor: '#6b7280',
      },
      tooltips: {
        backgroundColor: '#17BF62',
      },
      scales: {
        xAxes: [
          {
            gridLines: {
              display: false,
            },
          },
        ],
        yAxes: [
          {
            ticks: {
              beginAtZero: true,
            },
            gridLines: {
              display: false,
            },
          },
        ],
      },
    },
  }),
  methods: {
    getColor(state) {
      switch (state) {
        case 'nuevo':
          return 'green'

        case 'iniciado':
          return 'blue'

        case 'ejecucion':
          return 'orange'

        case 'finalizado':
          return 'blue'

        case 'cancelado':
          return 'red'

        default:
          return 'red'
      }
    },
    convertDate(item) {
      return this.$dayjs(item.date).format('YYYY/MM/DD')
    },
  },
}
</script>

<style></style>
