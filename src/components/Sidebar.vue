<script setup>
import { useRoute, useRouter } from 'vue-router'
import { 
  Home, 
  PlusCircle, 
  Car, 
  PieChart, 
  Settings, 
  LogOut,
  User,
  X
} from 'lucide-vue-next'
import { authStore } from '../stores/auth'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const route = useRoute()
const router = useRouter()

const menuItems = [
  { name: 'Início', path: '/home', icon: Home },
  { name: 'Cadastrar Veículo', path: '/vehicle-registration', icon: PlusCircle },
  { name: 'Entradas/Saídas', path: '/entries-exits', icon: Car },
  { name: 'Relatórios', path: '/reports', icon: PieChart },
]

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div>
    <!-- Mobile Overlay -->
    <div 
      class="mobile-overlay" 
      :class="{ show: isOpen }"
      @click="emit('close')"
    ></div>

    <aside class="sidebar" :class="{ open: isOpen }">
      <div class="logo-area">
        <h2>ParkCar</h2>
        <button class="close-btn" @click="emit('close')">
          <X size="24" />
        </button>
      </div>

      <div class="user-profile" v-if="authStore.user">
        <div class="avatar">
          <User size="20" />
        </div>
        <div class="user-info">
          <span class="user-name">{{ authStore.user.name }}</span>
          <span class="user-role">Funcionário</span>
        </div>
      </div>

      <nav class="nav-menu">
        <router-link 
          v-for="item in menuItems" 
          :key="item.path" 
          :to="item.path"
          class="nav-item"
          :class="{ active: route.path === item.path }"
          @click="emit('close')"
        >
          <component :is="item.icon" size="20" />
          <span>{{ item.name }}</span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <router-link to="/settings" class="nav-item footer-item" @click="emit('close')">
          <Settings size="20" />
          <span>Configurações</span>
        </router-link>
        
        <button @click="handleLogout" class="nav-item footer-item logout-btn">
          <LogOut size="20" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.sidebar {
  width: 260px;
  background-color: var(--sidebar-bg);
  color: white;
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh; /* Garante altura total em mobile */
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 50;
  transition: transform 0.3s ease;
  overflow-y: auto; /* Permite rolar se o menu for maior que a tela */
}

.logo-area {
  padding: 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-area h2 {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 1px;
}

.close-btn {
  display: none;
  background: none;
  border: none;
  color: white;
  cursor: pointer;
}

.nav-menu {
  flex: 1;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: var(--radius-md);
  color: var(--text-muted-light);
  text-decoration: none;
  transition: all 0.2s;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.nav-item.active {
  background-color: var(--primary-color);
  color: white;
  font-weight: 600;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.footer-item {
  color: var(--text-muted-light);
}

.logout-btn {
  width: 100%;
  border: none;
  background: none;
  cursor: pointer;
  text-align: left;
}

.logout-btn:hover {
  color: #ef4444;
  background-color: rgba(239, 68, 68, 0.1);
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
  margin: 1rem;
  margin-bottom: 0;
}

.avatar {
  width: 40px;
  height: 40px;
  background-color: var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: white;
}

.user-role {
  font-size: 0.75rem;
  color: var(--text-muted-light);
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .close-btn {
    display: block;
  }

  .mobile-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 40;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
  }

  .mobile-overlay.show {
    opacity: 1;
    visibility: visible;
  }
}
</style>
