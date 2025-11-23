<script setup>
import { ref, computed } from 'vue'
import { DollarSign, LogIn, Clock, Calendar } from 'lucide-vue-next'
import StatsCard from '../components/StatsCard.vue'
import ChartDailyRevenue from '../components/ChartDailyRevenue.vue'
import ChartVehicleType from '../components/ChartVehicleType.vue'
import HistoryTable from '../components/HistoryTable.vue'
import { parkingStore } from '../stores/parking'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const period = ref('Hoje')
const vehicleType = ref('Todos')

// Computed Stats
const totalRevenue = computed(() => {
  const revenue = parkingStore.stats.totalRevenue || 0
  return Number(revenue).toFixed(2)
})
const totalEntries = computed(() => parkingStore.totalExits)
const avgDuration = computed(() => '1h 30min') // Simplified for now

// Computed Charts Data
const revenueChartData = computed(() => {
  // Group by date (mock implementation for now, just showing total on today)
  const today = new Date().toLocaleDateString()
  return {
    labels: [today],
    values: [parkingStore.stats.totalRevenue || 0]
  }
})

const typeChartData = computed(() => {
  const counts = { carro: 0, moto: 0, caminhao: 0 }
  parkingStore.history.forEach(h => {
    if (counts[h.tipo] !== undefined) counts[h.tipo]++
  })
  return {
    labels: ['Carro', 'Moto', 'Caminhão'],
    values: [counts.carro, counts.moto, counts.caminhao]
  }
})

const generateReport = () => {
  const doc = new jsPDF()
  
  // Header
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('PARKCAR', 105, 20, { align: 'center' })
  
  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema de Estacionamento', 105, 28, { align: 'center' })
  
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('RELATÓRIO DE MOVIMENTAÇÃO', 105, 40, { align: 'center' })
  
  // Date and period
  const now = new Date()
  const dateStr = now.toLocaleDateString('pt-BR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Gerado em: ${dateStr}`, 14, 50)
  doc.text(`Período: ${period.value}`, 14, 56)
  
  // Line separator
  doc.setLineWidth(0.5)
  doc.line(14, 62, 196, 62)
  
  // Summary Statistics
  let yPos = 72
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('RESUMO GERAL', 14, yPos)
  
  yPos += 10
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  
  // Stats boxes
  const stats = [
    { label: 'Faturamento Total', value: `R$ ${totalRevenue.value}` },
    { label: 'Total de Saídas', value: totalEntries.value.toString() },
    { label: 'Veículos Ativos', value: parkingStore.stats.activeCount.toString() }
  ]
  
  stats.forEach((stat, index) => {
    const xPos = 14 + (index * 65)
    doc.setDrawColor(200, 200, 200)
    doc.setFillColor(245, 245, 245)
    doc.roundedRect(xPos, yPos, 60, 20, 3, 3, 'FD')
    
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(stat.label, xPos + 30, yPos + 8, { align: 'center' })
    
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text(stat.value, xPos + 30, yPos + 16, { align: 'center' })
  })
  
  // Vehicle Type Breakdown
  yPos += 35
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('VEÍCULOS POR TIPO', 14, yPos)
  
  yPos += 8
  const typeCounts = typeChartData.value
  const typeData = [
    ['Tipo', 'Quantidade', 'Percentual'],
    ...typeCounts.labels.map((label, index) => {
      const count = typeCounts.values[index]
      const total = typeCounts.values.reduce((a, b) => a + b, 0)
      const percent = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0'
      return [label, count.toString(), `${percent}%`]
    })
  ]
  
  autoTable(doc, {
    startY: yPos,
    head: [typeData[0]],
    body: typeData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [0, 86, 179], fontStyle: 'bold' },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 10 }
  })
  
  // Transaction History
  yPos = (doc.lastAutoTable?.finalY || yPos) + 15
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('HISTÓRICO DE SAÍDAS', 14, yPos)
  
  yPos += 8
  
  // Prepare history data
  const historyData = parkingStore.history.slice(0, 20).map(h => [
    h.placa.toUpperCase(),
    h.tipo.charAt(0).toUpperCase() + h.tipo.slice(1),
    h.entrada || '-',
    h.saida || '-',
    h.permanencia || '-',
    `R$ ${Number(h.valor || 0).toFixed(2)}`
  ])
  
  if (historyData.length > 0) {
    autoTable(doc, {
      startY: yPos,
      head: [['Placa', 'Tipo', 'Entrada', 'Saída', 'Permanência', 'Valor']],
      body: historyData,
      theme: 'striped',
      headStyles: { fillColor: [0, 86, 179], fontStyle: 'bold' },
      margin: { left: 14, right: 14 },
      styles: { fontSize: 9 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 25 },
        2: { cellWidth: 25 },
        3: { cellWidth: 25 },
        4: { cellWidth: 30 },
        5: { cellWidth: 30, halign: 'right' }
      }
    })
  } else {
    doc.setFontSize(10)
    doc.setFont('helvetica', 'italic')
    doc.text('Nenhuma saída registrada no período.', 14, yPos + 10)
  }
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(128, 128, 128)
    doc.text(
      `Página ${i} de ${pageCount}`,
      105,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
    doc.text(
      'ParkCar - Sistema de Estacionamento',
      14,
      doc.internal.pageSize.height - 10
    )
  }
  
  // Save PDF
  const fileName = `relatorio-parkcar-${now.toISOString().slice(0, 10)}.pdf`
  doc.save(fileName)
}

</script>

<template>
  <div class="reports-view">
    <div class="page-header">
      <h1>Relatórios e Análises</h1>
      <p>Visualize a ocupação, histórico e faturamento do estacionamento.</p>
    </div>

    <!-- Filters -->
    <div class="filters-card">
      <div class="filter-group">
        <label>Período</label>
        <div class="input-wrapper">
          <Calendar class="icon" size="18" />
          <input v-model="period" type="text" placeholder="Selecione o período" />
        </div>
      </div>
      
      <div class="filter-group">
        <label>Tipo de Veículo</label>
        <select v-model="vehicleType">
          <option>Todos</option>
          <option>Carro</option>
          <option>Moto</option>
        </select>
      </div>

      <div class="filter-actions">
        <button @click="generateReport" class="btn btn-primary">Gerar Relatório</button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <StatsCard 
        title="Faturamento Total" 
        :value="'R$ ' + totalRevenue" 
        :icon="DollarSign" 
        iconBg="#e0f2fe" 
        iconColor="#0284c7" 
      />
      <StatsCard 
        title="Total de Saídas" 
        :value="totalEntries" 
        :icon="LogIn" 
        iconBg="#f3f4f6" 
        iconColor="#4b5563" 
      />
      <StatsCard 
        title="Tempo Médio" 
        :value="avgDuration" 
        :icon="Clock" 
        iconBg="#e0f2fe" 
        iconColor="#0284c7" 
      />
    </div>

    <!-- Charts -->
    <div class="charts-grid">
      <ChartDailyRevenue :revenueData="revenueChartData" />
      <ChartVehicleType :typeData="typeChartData" />
    </div>

    <!-- History Table -->
    <HistoryTable :history="parkingStore.history" />
  </div>
</template>

<style scoped>
.reports-view {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-color);
  margin-bottom: 0.5rem;
}

.page-header p {
  color: var(--text-muted);
}

.filters-card {
  background: white;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  margin-bottom: 2rem;
  display: flex;
  align-items: flex-end;
  gap: 1.5rem;
}

.filter-group {
  flex: 1;
}

.filter-group label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-color);
}

.input-wrapper {
  position: relative;
}

.input-wrapper input {
  padding-left: 2.5rem;
}

.input-wrapper .icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.filter-actions {
  padding-bottom: 2px; /* Align with inputs */
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}
</style>
