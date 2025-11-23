<script setup>
import { parkingStore } from '../stores/parking'
import { Car, LogOut, Clock } from 'lucide-vue-next'
</script>

<template>
  <div class="home-view">
    <div class="welcome-banner">
      <h1>Bem-vindo ao ParkCar</h1>
      <p>Sistema de Gerenciamento de Estacionamento Simplificado</p>
    </div>

    <div class="status-overview">
      <div class="status-card">
        <div class="icon-bg blue">
          <Car size="32" />
        </div>
        <div class="info">
          <span class="label">Veículos Estacionados</span>
          <span class="value">{{ parkingStore.activeCount }}</span>
        </div>
      </div>

      <div class="status-card">
        <div class="icon-bg green">
          <LogOut size="32" />
        </div>
        <div class="info">
          <span class="label">Saídas Hoje</span>
          <span class="value">{{ parkingStore.totalExits }}</span>
        </div>
      </div>
    </div>

    <div class="illustration">
      <img src="https://cdn-icons-png.flaticon.com/512/2330/2330453.png" alt="Parking Illustration" class="parking-img" />
      <p>Selecione uma opção no menu lateral para começar.</p>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  max-width: 1000px;
  margin: 0 auto;
  text-align: center;
  padding-top: 2rem;
}

.welcome-banner h1 {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--primary-color);
  margin-bottom: 0.5rem;
}

.welcome-banner p {
  font-size: 1.25rem;
  color: var(--text-muted);
  margin-bottom: 3rem;
}

.status-overview {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 4rem;
}

.status-card {
  background: white;
  padding: 1.5rem 2rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  display: flex;
  align-items: center;
  gap: 1.5rem;
  min-width: 250px;
  text-align: left;
}

.icon-bg {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.icon-bg.blue { background-color: var(--primary-color); }
.icon-bg.green { background-color: var(--success-color); }

.info {
  display: flex;
  flex-direction: column;
}

.label {
  font-size: 0.875rem;
  color: var(--text-muted);
  font-weight: 500;
}

.value {
  font-size: 2rem;
  font-weight: 800;
  color: var(--text-color);
}

.illustration {
  opacity: 0.8;
}

.parking-img {
  width: 200px;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.illustration p {
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .status-overview {
    flex-direction: row;
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 0 0.5rem;
  }

  .status-card {
    padding: 1rem;
    min-width: 0;
    flex: 1;
    gap: 0.75rem;
    flex-direction: column;
    text-align: center;
  }

  .icon-bg {
    width: 48px;
    height: 48px;
  }

  .label {
    font-size: 0.75rem;
  }

  .value {
    font-size: 1.5rem;
  }
  
  .welcome-banner h1 {
    font-size: 1.75rem;
  }
}
</style>
