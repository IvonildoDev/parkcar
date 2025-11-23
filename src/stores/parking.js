import { reactive, computed } from 'vue'

const API_URL = 'http://localhost:3000/api'

export const parkingStore = reactive({
    activeVehicles: [],
    history: [],
    stats: {
        activeCount: 0,
        exitsToday: 0,
        totalRevenue: 0
    },
    settings: {
        carro: { hourly_rate: 0, period_rate: 20, overtime_rate: 0 },
        moto: { hourly_rate: 0, period_rate: 15, overtime_rate: 0 },
        caminhao: { hourly_rate: 0, period_rate: 40, overtime_rate: 0 }
    },

    async fetchVehicles() {
        try {
            const res = await fetch(`${API_URL}/vehicles`)
            const data = await res.json()

            this.activeVehicles = data.filter(v => v.status === 'parked').map(v => ({
                ...v,
                horaEntrada: new Date(v.entry_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                data: new Date(v.entry_time).toLocaleDateString('pt-BR')
            }))

            this.history = data.filter(v => v.status === 'exited').map(v => ({
                ...v,
                entrada: new Date(v.entry_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                saida: new Date(v.exit_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                data: new Date(v.entry_time).toLocaleDateString('pt-BR'),
                permanencia: v.duration,
                valor: parseFloat(v.amount)
            }))
        } catch (err) {
            console.error('Error fetching vehicles:', err)
        }
    },

    async fetchStats() {
        try {
            const res = await fetch(`${API_URL}/stats`)
            this.stats = await res.json()
        } catch (err) {
            console.error('Error fetching stats:', err)
        }
    },

    async fetchSettings() {
        try {
            const res = await fetch(`${API_URL}/settings`)
            const data = await res.json()
            data.forEach(item => {
                if (this.settings[item.vehicle_type]) {
                    this.settings[item.vehicle_type] = {
                        hourly_rate: parseFloat(item.hourly_rate),
                        period_rate: parseFloat(item.period_rate),
                        overtime_rate: parseFloat(item.overtime_rate)
                    }
                }
            })
        } catch (err) {
            console.error('Error fetching settings:', err)
        }
    },

    async addVehicle(vehicle) {
        try {
            const res = await fetch(`${API_URL}/vehicles`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(vehicle)
            })
            if (res.ok) {
                await this.fetchVehicles()
                await this.fetchStats()
            }
        } catch (err) {
            console.error('Error adding vehicle:', err)
        }
    },

    findVehicle(placa) {
        return this.activeVehicles.find(v => v.placa.toUpperCase() === placa.toUpperCase())
    },

    async checkoutVehicle(placa, exitData) {
        try {
            const res = await fetch(`${API_URL}/vehicles/exit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ placa, ...exitData })
            })
            if (res.ok) {
                await this.fetchVehicles()
                await this.fetchStats()
                return true
            }
        } catch (err) {
            console.error('Error checking out:', err)
        }
        return false
    },

    // Getters
    get totalRevenue() {
        return this.stats.totalRevenue
    },

    get totalExits() {
        return this.stats.exitsToday
    },

    get activeCount() {
        return this.stats.activeCount
    }
})

// Initial Fetch
parkingStore.fetchVehicles()
parkingStore.fetchStats()
parkingStore.fetchSettings()
