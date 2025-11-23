import { reactive } from 'vue'

export const authStore = reactive({
    user: JSON.parse(localStorage.getItem('user')) || null,
    isAuthenticated: !!localStorage.getItem('user'),

    async login(matricula, password) {
        try {
            const res = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ matricula, password })
            })

            if (res.ok) {
                const data = await res.json()
                this.setUser(data)
                return true
            } else {
                return false
            }
        } catch (err) {
            console.error('Login error:', err)
            return false
        }
    },

    setUser(user) {
        this.user = user
        this.isAuthenticated = true
        localStorage.setItem('user', JSON.stringify(user))
    },

    logout() {
        this.user = null
        this.isAuthenticated = false
        localStorage.removeItem('user')
    }
})
