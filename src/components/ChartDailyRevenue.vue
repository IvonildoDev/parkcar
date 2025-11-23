<script setup>
import { computed } from 'vue'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const props = defineProps({
  revenueData: {
    type: Object,
    default: () => ({ labels: [], values: [] })
  }
})

const data = computed(() => ({
  labels: props.revenueData.labels,
  datasets: [
    {
      label: 'Faturamento',
      backgroundColor: '#60a5fa',
      data: props.revenueData.values,
      borderRadius: 4
    }
  ]
}))

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    y: {
      grid: {
        color: '#f3f4f6'
      },
      ticks: {
        callback: (value) => 'R$ ' + value
      }
    },
    x: {
      grid: {
        display: false
      }
    }
  }
}
</script>

<template>
  <div class="chart-container">
    <h3>Faturamento Diário</h3>
    <div class="chart-wrapper">
      <Bar :data="data" :options="options" />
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
}
</style>
