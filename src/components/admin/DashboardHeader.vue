<template>
  <div class="dashboard-header">
    <div class="header-content">
      <h1><ClassicIcon name="dashboard" size="lg" /> Dashboard</h1>
      <p class="subtitle">Chào mừng đến trang quản trị KittyToon</p>
    </div>
    <div class="header-meta">
      <span class="date">{{ currentDate }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const currentDate = ref("");

onMounted(() => {
  const today = new Date();
  currentDate.value = today.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});
</script>

<style scoped>
.dashboard-header {
  background: #76658f;
  color: #fff;
  padding: 25px 26px;
  border-radius: 6px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-left: 4px solid #b9a9d2;
}

.header-content h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.subtitle {
  margin: 8px 0 0 0;
  font-size: 14px;
  opacity: 0.95;
  font-weight: 500;
}

.header-meta {
  text-align: right;
}

.date {
  font-size: 13px;
  font-weight: 600;
  opacity: 0.9;
  text-transform: capitalize;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .header-content h1 {
    font-size: 24px;
  }

  .header-meta {
    text-align: left;
  }
}
</style>
