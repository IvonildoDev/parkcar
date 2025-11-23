<script setup>
import { ref, onMounted } from 'vue'
import RecentVehicles from '../components/RecentVehicles.vue'
import { CheckCircle, Printer, Car, Bike, Truck } from 'lucide-vue-next'
import QRCode from 'qrcode'
import { parkingStore } from '../stores/parking'

const showSuccess = ref(false)
const receiptUrl = ref(null)

const formData = ref({
  placa: '',
  horaEntrada: '',
  tipo: 'carro'
})

const vehicleTypes = [
  { id: 'carro', label: 'Carro', icon: Car },
  { id: 'moto', label: 'Moto', icon: Bike },
  { id: 'caminhao', label: 'Caminhão', icon: Truck },
]

const getCurrentTime = () => {
  const now = new Date()
  return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  formData.value.horaEntrada = getCurrentTime()
})

const generateReceipt = async () => {
  const data = JSON.stringify({
    placa: formData.value.placa,
    entrada: formData.value.horaEntrada,
    tipo: formData.value.tipo
  })
  
  try {
    receiptUrl.value = await QRCode.toDataURL(data)
  } catch (err) {
    console.error(err)
  }
}

const printReceipt = () => {
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <html>
      <head>
        <title>Recibo de Entrada - ParkSystem</title>
        <style>
          body { font-family: monospace; text-align: center; padding: 20px; }
          .title { font-size: 20px; font-weight: bold; margin-bottom: 10px; }
          .info { margin: 5px 0; font-size: 16px; }
          .qr { margin-top: 20px; }
          .footer { margin-top: 20px; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="title">ParkSystem</div>
        <div class="info">Placa: ${formData.value.placa.toUpperCase()}</div>
        <div class="info">Tipo: ${formData.value.tipo.toUpperCase()}</div>
        <div class="info">Entrada: ${formData.value.horaEntrada}</div>
        <div class="qr">
          <img src="${receiptUrl.value}" width="150" />
        </div>
        <div class="footer">Guarde este recibo para a saída.</div>
        <script>
          window.onload = function() { window.print(); window.close(); }
        <\/script>
      </body>
    </html>
  `)
  printWindow.document.close()
}

const handleSubmit = async () => {
  if (!formData.value.placa) return

  // Generate QR for receipt
  await generateReceipt()

  // Add to store
  parkingStore.addVehicle({
    placa: formData.value.placa,
    horaEntrada: formData.value.horaEntrada,
    tipo: formData.value.tipo
  })

  // Show success message
  showSuccess.value = true
  
  setTimeout(() => {
    showSuccess.value = false
  }, 3000)
}

const clearForm = () => {
  formData.value.placa = ''
  formData.value.horaEntrada = getCurrentTime()
  formData.value.tipo = 'carro'
  receiptUrl.value = null
}
</script>

<template>
  <div class="registration-view">
    <div class="content-grid">
      <!-- Left Column: Form -->
      <div class="form-section">
        <div class="header">
          <h1>Entrada de Veículo</h1>
          <p>Registre a entrada de um novo veículo.</p>
        </div>

        <form @submit.prevent="handleSubmit" class="registration-form">
          
          <!-- Vehicle Type Selection -->
          <div class="form-row">
            <div class="type-selector">
              <button 
                v-for="type in vehicleTypes" 
                :key="type.id"
                type="button"
                class="type-btn"
                :class="{ active: formData.tipo === type.id }"
                @click="formData.tipo = type.id"
              >
                <component :is="type.icon" size="24" />
                <span>{{ type.label }}</span>
              </button>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Placa do Veículo</label>
              <input 
                v-model="formData.placa" 
                type="text" 
                placeholder="ABC1D23" 
                class="input-lg"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Hora de Entrada</label>
              <input 
                v-model="formData.horaEntrada" 
                type="time" 
                required
              />
            </div>
          </div>

          <div class="form-actions">
            <button type="button" @click="clearForm" class="btn btn-secondary">Limpar</button>
            
            <button v-if="receiptUrl" type="button" @click="printReceipt" class="btn btn-success">
              <Printer size="20" />
              Imprimir Ticket
            </button>

            <button v-else type="submit" class="btn btn-primary w-full">
              Registrar Entrada
            </button>
          </div>
        </form>
      </div>

      <!-- Right Column: Recent List + Toast -->
      <div class="side-section">
        <div v-if="showSuccess" class="toast-success">
          <CheckCircle size="20" />
          <span>Entrada registrada!</span>
        </div>
        
        <RecentVehicles :vehicles="parkingStore.activeVehicles" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.registration-view {
  max-width: 1200px;
  margin: 0 auto;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: start;
}

.form-section {
  background: white;
  padding: 2.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.header h1 {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-color);
  margin-bottom: 0.5rem;
}

.header p {
  color: var(--text-muted);
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.form-row {
  margin-bottom: 1.5rem;
}

.form-group {
  width: 100%;
}

.type-selector {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.type-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  background: white;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.type-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.type-btn.active {
  border-color: var(--primary-color);
  background-color: #e0f2fe;
  color: var(--primary-color);
  font-weight: 600;
}

label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-color);
}

.input-lg {
  font-size: 1.25rem;
  padding: 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2.5rem;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: var(--text-color);
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.btn-success {
  background-color: var(--success-color);
  color: white;
  width: 100%;
}

.btn-success:hover {
  background-color: #059669;
}

.w-full {
  width: 100%;
}

.toast-success {
  background-color: #dcfce7;
  color: #166534;
  padding: 1rem;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  font-weight: 500;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from { transform: translateY(-10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
</style>
