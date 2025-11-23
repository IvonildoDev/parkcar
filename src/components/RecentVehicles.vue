<script setup>
defineProps({
  vehicles: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div class="recent-vehicles">
    <h3>Veículos Adicionados Recentemente</h3>
    
    <div class="table-header">
      <span>PLACA</span>
      <span>HORA ENTRADA</span>
    </div>

    <div class="vehicle-list">
      <div v-for="vehicle in vehicles" :key="vehicle.placa" class="vehicle-item">
        <span class="placa">{{ vehicle.placa }}</span>
        <span class="time">{{ vehicle.horaEntrada }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.recent-vehicles {
  background: white;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

h3 {
  font-size: 1.125rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: var(--text-color);
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 0.5rem;
}

.vehicle-item {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border-color);
  align-items: center;
}

.vehicle-item:last-child {
  border-bottom: none;
}

.placa {
  font-weight: 600;
  color: var(--text-color);
}

.time {
  color: var(--text-muted);
  font-weight: 500;
}
</style>
