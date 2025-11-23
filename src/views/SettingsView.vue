<script setup>
import { ref, onMounted } from 'vue'
import { Save, CheckCircle, Car, Bike, Truck } from 'lucide-vue-next'

const activeTab = ref('carro')
const showSuccess = ref(false)

const vehicleTypes = [
  { id: 'carro', label: 'Carro', icon: Car },
  { id: 'moto', label: 'Moto', icon: Bike },
  { id: 'caminhao', label: 'Caminhão', icon: Truck },
]

const settings = ref({
  carro: { hourly_rate: 0, period_rate: 0, overtime_rate: 0 },
  moto: { hourly_rate: 0, period_rate: 0, overtime_rate: 0 },
  caminhao: { hourly_rate: 0, period_rate: 0, overtime_rate: 0 }
})

const fetchSettings = async () => {
  try {
    const res = await fetch('http://localhost:3000/api/settings')
    const data = await res.json()
    data.forEach(item => {
      if (settings.value[item.vehicle_type]) {
        settings.value[item.vehicle_type] = {
          hourly_rate: parseFloat(item.hourly_rate),
          period_rate: parseFloat(item.period_rate),
          overtime_rate: parseFloat(item.overtime_rate)
        }
      }
    })
  } catch (err) {
    console.error('Error loading settings:', err)
  }
}

onMounted(() => {
  fetchSettings()
})

const saveSettings = async () => {
  const payload = Object.keys(settings.value).map(type => ({
    vehicle_type: type,
    ...settings.value[type]
  }))

  try {
    const res = await fetch('http://localhost:3000/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    
    if (res.ok) {
      showSuccess.value = true
      setTimeout(() => showSuccess.value = false, 3000)
    }
  } catch (err) {
    console.error('Error saving settings:', err)
  }
}
</script>

<template>
  <div class="settings-view">
    <div class="page-header">
      <h1>Configurações de Preços</h1>
      <p>Defina as tarifas para cada tipo de veículo.</p>
    </div>

    <div class="settings-card">
      <!-- Tabs -->
      <div class="tabs">
        <button 
          v-for="type in vehicleTypes" 
          :key="type.id"
          class="tab-btn"
          :class="{ active: activeTab === type.id }"
          @click="activeTab = type.id"
        >
          <component :is="type.icon" size="18" />
          {{ type.label }}
        </button>
      </div>

      <!-- Form -->
      <div class="tab-content">
        <div class="form-group">
          <label>Valor Hora (R$)</label>
          <input 
            v-model.number="settings[activeTab].hourly_rate" 
            type="number" 
            step="0.50" 
            min="0"
          />
          <span class="hint">Valor cobrado por hora avulsa.</span>
        </div>

        <div class="form-group">
          <label>Valor Período (6h)</label>
          <input 
            v-model.number="settings[activeTab].period_rate" 
            type="number" 
            step="1.00" 
            min="0"
          />
          <span class="hint">Valor fixo para período de 6 horas.</span>
        </div>

        <div class="form-group">
          <label>Valor Hora Excedente</label>
          <input 
            v-model.number="settings[activeTab].overtime_rate" 
            type="number" 
            step="0.50" 
            min="0"
          />
          <span class="hint">Valor por hora após o período de 6h.</span>
        </div>

        <div class="actions">
          <button @click="saveSettings" class="btn btn-primary">
            <Save size="20" />
            Salvar Alterações
          </button>
          
          <div v-if="showSuccess" class="success-msg">
            <CheckCircle size="20" />
            <span>Salvo com sucesso!</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-view {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-color);
}

.page-header p {
  color: var(--text-muted);
}

.settings-card {
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.tabs {
  display: flex;
  border-bottom: 1px solid var(--border-color);
  background: #f9fafb;
}

.tab-btn {
  flex: 1;
  padding: 1rem;
  border: none;
  background: none;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 2px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.tab-btn:hover {
  color: var(--primary-color);
  background: #f3f4f6;
}

.tab-btn.active {
  color: var(--primary-color);
  border-bottom-color: var(--primary-color);
  background: white;
}

.tab-content {
  padding: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-color);
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: 1rem;
}

.hint {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.actions {
  margin-top: 2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.success-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--success-color);
  font-weight: 600;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
</style>
