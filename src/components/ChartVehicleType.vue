<script setup>
import { computed } from 'vue'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js'
import { Pie } from 'vue-chartjs'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps({
  typeData: {
    type: Object,
    default: () => ({ labels: [], values: [] })
  }
})

const data = computed(() => ({
  labels: props.typeData.labels,
  datasets: [
    {
      backgroundColor: ['#0ea5e9', '#84cc16', '#eab308'],
      data: props.typeData.values
    }
  ]
}))

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        padding: 20
      }
    }
  }
}
</script>

<template>
  <div class="chart-container">
    <h3>Distribuição por Tipo de Veículo</h3>
    <div class="chart-wrapper">
      <Pie :data="data" :options="options" />
    </div>
  </div>
</template>

<style scoped>
.chart-container {
  background: white;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  height: 100%;
}

h3 {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 1rem;
}

.chart-wrapper {
  height: 250px;
  display: flex;
  justify-content: center;
}
</style>
