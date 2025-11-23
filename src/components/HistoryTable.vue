<script setup>
defineProps({
  history: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div class="history-table-container">
    <div class="header">
      <h3>Histórico de Entradas e Saídas</h3>
      <div class="actions">
        <button class="btn-outline">Imprimir</button>
        <button class="btn-outline">Exportar CSV</button>
      </div>
    </div>

    <table class="history-table">
      <thead>
        <tr>
          <th>PLACA</th>
          <th>TIPO</th>
          <th>ENTRADA</th>
          <th>SAÍDA</th>
          <th>PERMANÊNCIA</th>
          <th class="text-right">VALOR (R$)</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in history" :key="item.placa + item.entrada">
          <td class="font-bold">{{ item.placa }}</td>
          <td class="capitalize">{{ item.tipo }}</td>
          <td>{{ item.data }} {{ item.entrada }}</td>
          <td>{{ item.saida }}</td>
          <td>{{ item.permanencia }}</td>
          <td class="text-right font-bold">{{ item.valor.toFixed(2) }}</td>
        </tr>
        <tr v-if="history.length === 0">
          <td colspan="6" class="text-center text-muted py-4">Nenhum registro encontrado.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.history-table-container {
  background: white;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  margin-top: 2rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

h3 {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--text-color);
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-outline {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  background: white;
  border-radius: var(--radius-md);
  color: var(--text-color);
  font-size: 0.875rem;
  font-weight: 500;
}

.btn-outline:hover {
  background-color: #f9fafb;
}

.history-table {
  width: 100%;
  border-collapse: collapse;
}

th {
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

td {
  padding: 1rem 0;
  border-bottom: 1px solid var(--border-color);
  font-size: 0.875rem;
  color: var(--text-color);
}

tr:last-child td {
  border-bottom: none;
}

.text-right {
  text-align: right;
}

.font-bold {
  font-weight: 600;
}
</style>
