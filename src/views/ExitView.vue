<script setup>
import { ref, computed } from 'vue'
import { Search, DollarSign, CreditCard, Smartphone, Printer, CheckCircle } from 'lucide-vue-next'
import { parkingStore } from '../stores/parking'

const searchPlate = ref('')
const vehicleFound = ref(null)
const selectedPayment = ref(null)
const showSuccess = ref(false)
const showSuggestions = ref(false)

// Filtered vehicles based on search input
const filteredVehicles = computed(() => {
  if (searchPlate.value.length < 3) return []
  
  const search = searchPlate.value.toLowerCase()
  return parkingStore.activeVehicles.filter(v => 
    v.placa.toLowerCase().includes(search)
  )
})

const handleBlur = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const selectSuggestion = (vehicle) => {
  searchPlate.value = vehicle.placa
  showSuggestions.value = false
  handleSearch()
}

const handleSearch = () => {
  showSuggestions.value = false
  const found = parkingStore.findVehicle(searchPlate.value)
  if (found) {
    // Calculate duration
    const now = new Date()
    const entryTime = new Date(found.entry_time)
    
    // Calculate difference
    const diffMs = now - entryTime
    const diffHrs = Math.floor(diffMs / 3600000)
    const diffMins = Math.floor((diffMs % 3600000) / 60000)
    
    const permanencia = `${diffHrs}h ${diffMins}min`
    
    // Fixed period pricing: charge full period rate regardless of duration
    // Get the period rate for the vehicle type from settings
    const vehicleType = found.tipo
    const periodRate = parkingStore.settings[vehicleType]?.period_rate || 20
    
    // Always charge the full period rate (no matter if stayed 30min or 6h)
    const valor = periodRate

    vehicleFound.value = {
      ...found,
      entrada: found.horaEntrada || entryTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      saida: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      permanencia,
      valor
    }
    selectedPayment.value = null
    showSuccess.value = false
  } else {
    alert('Veículo não encontrado!')
    vehicleFound.value = null
  }
}

const handlePayment = (method) => {
  selectedPayment.value = method
}

const finalizeExit = () => {
  if (vehicleFound.value) {
    parkingStore.checkoutVehicle(vehicleFound.value.placa, {
      saida: vehicleFound.value.saida,
      permanencia: vehicleFound.value.permanencia,
      valor: vehicleFound.value.valor,
      pagamento: selectedPayment.value
    })
    showSuccess.value = true
  }
}

const printReceipt = () => {
  const now = new Date()
  const dataHora = now.toLocaleString('pt-BR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <html>
      <head>
        <title>Comprovante de Pagamento - ParkCar</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body { 
            font-family: 'Courier New', monospace;
            max-width: 300px;
            margin: 20px auto;
            padding: 20px;
            background: white;
          }
          
          .receipt {
            border: 2px dashed #333;
            padding: 20px;
          }
          
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #333;
          }
          
          .logo {
            font-size: 28px;
            font-weight: bold;
            letter-spacing: 2px;
            margin-bottom: 5px;
          }
          
          .subtitle {
            font-size: 12px;
            color: #666;
            margin-bottom: 10px;
          }
          
          .doc-title {
            font-size: 14px;
            font-weight: bold;
            margin-top: 10px;
          }
          
          .section {
            margin: 15px 0;
            padding: 10px 0;
          }
          
          .info-line {
            display: flex;
            justify-content: space-between;
            margin: 8px 0;
            font-size: 13px;
          }
          
          .label {
            font-weight: bold;
          }
          
          .value {
            text-align: right;
          }
          
          .divider {
            border-top: 1px dashed #999;
            margin: 15px 0;
          }
          
          .total-section {
            background: #f5f5f5;
            padding: 15px;
            margin: 15px -5px;
            border-radius: 5px;
          }
          
          .total-line {
            display: flex;
            justify-content: space-between;
            font-size: 18px;
            font-weight: bold;
          }
          
          .payment-method {
            text-align: center;
            margin: 15px 0;
            padding: 10px;
            background: #e8f5e9;
            border-radius: 5px;
            font-weight: bold;
          }
          
          .footer {
            text-align: center;
            margin-top: 20px;
            padding-top: 15px;
            border-top: 2px solid #333;
            font-size: 11px;
          }
          
          .footer-msg {
            margin: 5px 0;
          }
          
          .date-time {
            font-size: 10px;
            color: #666;
            margin-top: 10px;
          }
          
          @media print {
            body {
              margin: 0;
              padding: 10px;
            }
            .receipt {
              border: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="header">
            <div class="logo">PARKCAR</div>
            <div class="subtitle">Sistema de Estacionamento</div>
            <div class="doc-title">COMPROVANTE DE PAGAMENTO</div>
          </div>
          
          <div class="section">
            <div class="info-line">
              <span class="label">PLACA:</span>
              <span class="value">${vehicleFound.value.placa.toUpperCase()}</span>
            </div>
            <div class="info-line">
              <span class="label">TIPO:</span>
              <span class="value">${vehicleFound.value.tipo.toUpperCase()}</span>
            </div>
          </div>
          
          <div class="divider"></div>
          
          <div class="section">
            <div class="info-line">
              <span class="label">ENTRADA:</span>
              <span class="value">${vehicleFound.value.entrada}</span>
            </div>
            <div class="info-line">
              <span class="label">SAÍDA:</span>
              <span class="value">${vehicleFound.value.saida}</span>
            </div>
            <div class="info-line">
              <span class="label">PERMANÊNCIA:</span>
              <span class="value">${vehicleFound.value.permanencia}</span>
            </div>
          </div>
          
          <div class="divider"></div>
          
          <div class="payment-method">
            PAGAMENTO: ${selectedPayment.value.toUpperCase()}
          </div>
          
          <div class="total-section">
            <div class="total-line">
              <span>TOTAL PAGO:</span>
              <span>R$ ${vehicleFound.value.valor.toFixed(2)}</span>
            </div>
          </div>
          
          <div class="footer">
            <div class="footer-msg">Obrigado pela preferência!</div>
            <div class="footer-msg">Volte sempre!</div>
            <div class="date-time">${dataHora}</div>
          </div>
        </div>
        
        <script>
          window.onload = function() { 
            window.print(); 
            setTimeout(() => window.close(), 100);
          }
        <\/script>
      </body>
    </html>
  `)
  printWindow.document.close()
}

const reset = () => {
  searchPlate.value = ''
  vehicleFound.value = null
  selectedPayment.value = null
  showSuccess.value = false
}
</script>

<template>
  <div class="exit-view">
    <div class="page-header">
      <h1>Saída de Veículo</h1>
      <p>Pesquise pela placa para realizar o checkout e pagamento.</p>
    </div>

    <!-- Search Section -->
    <div class="search-card">
      <form @submit.prevent="handleSearch" class="search-form">
        <div class="input-wrapper">
          <Search class="icon" size="20" />
          <input 
            v-model="searchPlate" 
            type="text" 
            placeholder="Digite a placa do veículo..." 
            class="search-input"
            @input="showSuggestions = true"
            @focus="showSuggestions = true"
            @blur="handleBlur"
          />
          
          <!-- Suggestions Dropdown -->
          <div v-if="showSuggestions && filteredVehicles.length > 0" class="suggestions-dropdown">
            <div 
              v-for="vehicle in filteredVehicles" 
              :key="vehicle.id"
              class="suggestion-item"
              @click="selectSuggestion(vehicle)"
            >
              <div class="suggestion-plate">{{ vehicle.placa }}</div>
              <div class="suggestion-details">
                <span class="suggestion-type">{{ vehicle.tipo }}</span>
                <span class="suggestion-time">Entrada: {{ vehicle.horaEntrada }}</span>
              </div>
            </div>
          </div>
          
          <!-- No results message -->
          <div v-if="showSuggestions && searchPlate.length >= 3 && filteredVehicles.length === 0" class="no-results">
            Nenhum veículo encontrado
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Buscar</button>
      </form>
    </div>

    <!-- Checkout Section -->
    <div v-if="vehicleFound" class="checkout-grid">
      <!-- Summary Card -->
      <div class="summary-card">
        <h2>Resumo da Estadia</h2>
        <div class="info-row">
          <span class="label">Placa</span>
          <span class="value highlight">{{ vehicleFound.placa }}</span>
        </div>
        <div class="info-row">
          <span class="label">Tipo</span>
          <span class="value">{{ vehicleFound.tipo }}</span>
        </div>
        <div class="divider"></div>
        <div class="info-row">
          <span class="label">Entrada</span>
          <span class="value">{{ vehicleFound.entrada }}</span>
        </div>
        <div class="info-row">
          <span class="label">Saída</span>
          <span class="value">{{ vehicleFound.saida }}</span>
        </div>
        <div class="info-row">
          <span class="label">Permanência</span>
          <span class="value">{{ vehicleFound.permanencia }}</span>
        </div>
        <div class="divider"></div>
        <div class="total-row">
          <span class="label">Total a Pagar</span>
          <span class="value">R$ {{ vehicleFound.valor.toFixed(2) }}</span>
        </div>
      </div>

      <!-- Payment Card -->
      <div class="payment-card">
        <h2>Forma de Pagamento</h2>
        
        <div class="payment-options">
          <button 
            class="payment-btn" 
            :class="{ active: selectedPayment === 'dinheiro' }"
            @click="handlePayment('dinheiro')"
          >
            <DollarSign size="24" />
            <span>Dinheiro</span>
          </button>
          <button 
            class="payment-btn" 
            :class="{ active: selectedPayment === 'cartao' }"
            @click="handlePayment('cartao')"
          >
            <CreditCard size="24" />
            <span>Cartão</span>
          </button>
          <button 
            class="payment-btn" 
            :class="{ active: selectedPayment === 'pix' }"
            @click="handlePayment('pix')"
          >
            <Smartphone size="24" />
            <span>Pix</span>
          </button>
        </div>

        <div v-if="selectedPayment && !showSuccess" class="action-area">
          <button @click="finalizeExit" class="btn btn-success w-full">
            Confirmar Pagamento
          </button>
        </div>

        <div v-if="showSuccess" class="success-area">
          <div class="success-msg">
            <CheckCircle size="24" />
            <span>Pagamento Confirmado!</span>
          </div>
          <button @click="printReceipt" class="btn btn-outline w-full">
            <Printer size="20" />
            Imprimir Comprovante
          </button>
          <button @click="reset" class="btn btn-link w-full">
            Nova Saída
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.exit-view {
  max-width: 1000px;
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

.search-card {
  background: white;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  margin-bottom: 2rem;
}

.search-form {
  display: flex;
  gap: 1rem;
}

.input-wrapper {
  flex: 1;
  position: relative;
}

.search-input {
  padding-left: 2.5rem;
  font-size: 1.125rem;
  text-transform: uppercase;
}

.input-wrapper .icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  z-index: 1;
}

/* Suggestions Dropdown */
.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  margin-top: 0.5rem;
  max-height: 300px;
  overflow-y: auto;
  z-index: 10;
}

.suggestion-item {
  padding: 1rem;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: background-color 0.2s;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover {
  background-color: #f3f4f6;
}

.suggestion-plate {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 0.25rem;
  text-transform: uppercase;
}

.suggestion-details {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.suggestion-type {
  text-transform: capitalize;
  font-weight: 600;
}

.suggestion-time {
  color: var(--text-muted);
}

.no-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1rem;
  margin-top: 0.5rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.875rem;
  box-shadow: var(--shadow-md);
  z-index: 10;
}

.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.summary-card, .payment-card {
  background: white;
  padding: 2rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

h2 {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
}

.label {
  color: var(--text-muted);
  font-weight: 500;
}

.value {
  font-weight: 600;
  color: var(--text-color);
}

.value.highlight {
  font-size: 1.125rem;
  color: var(--primary-color);
}

.divider {
  height: 1px;
  background-color: var(--border-color);
  margin: 1rem 0;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-color);
}

.payment-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.payment-btn {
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

.payment-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.payment-btn.active {
  border-color: var(--primary-color);
  background-color: #e0f2fe;
  color: var(--primary-color);
  font-weight: 600;
}

.btn-success {
  background-color: var(--success-color);
  color: white;
}

.btn-success:hover {
  background-color: #059669;
}

.success-area {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: center;
}

.success-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--success-color);
  font-weight: 700;
  font-size: 1.125rem;
  margin-bottom: 1rem;
}

.btn-outline {
  border: 2px solid var(--border-color);
  background: white;
  color: var(--text-color);
}

.btn-outline:hover {
  background-color: #f9fafb;
  border-color: var(--text-color);
}

.btn-link {
  background: none;
  color: var(--text-muted);
  text-decoration: underline;
  padding: 0.5rem;
}
</style>
