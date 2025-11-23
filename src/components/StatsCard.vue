<script setup>
defineProps({
  title: String,
  value: String,
  icon: Object,
  iconBg: String,
  iconColor: String
})
</script>

<template>
  <div class="stats-card">
    <div class="content">
      <span class="title">{{ title }}</span>
      <span class="value">{{ value }}</span>
    </div>
    <div class="icon-wrapper" :style="{ backgroundColor: iconBg, color: iconColor }">
      <component :is="icon" size="20" />
    </div>
  </div>
</template>

<style scoped>
.stats-card {
  background: white;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.title {
  font-size: 0.875rem;
  color: var(--text-muted);
  font-weight: 500;
}

.value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-color);
}

.icon-wrapper {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
