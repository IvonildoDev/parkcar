<script setup>
import { ref } from 'vue'
import { Menu } from 'lucide-vue-next'
import Sidebar from '../components/Sidebar.vue'

const isMobileMenuOpen = ref(false)
</script>

<template>
  <div class="layout">
    <!-- Mobile Header -->
    <header class="mobile-header">
      <button class="menu-btn" @click="isMobileMenuOpen = true">
        <Menu size="24" />
      </button>
      <h2>ParkCar</h2>
    </header>

    <Sidebar 
      :is-open="isMobileMenuOpen" 
      @close="isMobileMenuOpen = false"
    />
    
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
}

.mobile-header {
  display: none;
  background-color: var(--sidebar-bg);
  color: white;
  padding: 1rem;
  align-items: center;
  gap: 1rem;
  position: sticky;
  top: 0;
  z-index: 40;
}

.menu-btn {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-content {
  margin-left: 260px; /* Width of sidebar */
  flex: 1;
  padding: 2rem;
  background-color: var(--background-color);
}

@media (max-width: 768px) {
  .layout {
    flex-direction: column;
  }

  .mobile-header {
    display: flex;
  }

  .main-content {
    margin-left: 0;
    padding: 1rem;
    width: 100%;
  }
}
</style>
