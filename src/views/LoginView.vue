<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock } from 'lucide-vue-next'
import { authStore } from '../stores/auth'

const router = useRouter()
const matricula = ref('')
const password = ref('')
const errorMsg = ref('')

const handleLogin = async () => {
  errorMsg.value = ''
  
  try {
    const res = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        matricula: matricula.value,
        password: password.value
      })
    })

    if (res.ok) {
      const user = await res.json()
      authStore.setUser(user)
      router.push('/home')
    } else {
      errorMsg.value = 'Matrícula ou senha inválidos'
    }
  } catch (err) {
    errorMsg.value = 'Erro ao conectar com o servidor'
    console.error(err)
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="brand">
        <div class="logo">P</div>
        <h1>ParkCar</h1>
      </div>
      
      <h2>Acesse sua conta</h2>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="matricula">Matrícula</label>
          <div class="input-wrapper">
            <User class="icon" size="20" />
            <input 
              id="matricula"
              v-model="matricula" 
              type="text" 
              placeholder="Digite sua matrícula"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label for="password">Senha</label>
          <div class="input-wrapper">
            <Lock class="icon" size="20" />
            <input 
              id="password"
              v-model="password" 
              type="password" 
              placeholder="Digite sua senha"
              required
            />
          </div>
        </div>

        <div v-if="errorMsg" class="error-msg">{{ errorMsg }}</div>

        <button type="submit" class="btn btn-primary w-full">
          Entrar
        </button>
      </form>

      <a href="#" class="forgot-password">Problemas para acessar?</a>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--login-bg);
}

.login-card {
  background: white;
  padding: 2.5rem;
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 400px;
  box-shadow: var(--shadow-lg);
  text-align: center;
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.logo {
  background: var(--primary-color);
  color: white;
  font-weight: bold;
  font-size: 1.5rem;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
}

h1 {
  font-size: 1.5rem;
  color: var(--text-color);
  font-weight: 700;
}

h2 {
  font-size: 1.125rem;
  color: var(--text-color);
  margin-bottom: 2rem;
  font-weight: 600;
}

.form-group {
  margin-bottom: 1.5rem;
  text-align: left;
}

label {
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

.icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.error-msg {
  background-color: #fee2e2;
  color: #dc2626;
  padding: 0.75rem;
  border-radius: var(--radius-md);
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.forgot-password {
  display: block;
  margin-top: 1.5rem;
  font-size: 0.875rem;
  color: var(--primary-color);
}

.forgot-password:hover {
  text-decoration: underline;
}
</style>
