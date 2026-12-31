<template>
  <div class="stat-card">
    <div class="stat-icon" :style="{ backgroundColor: bgColor }">
      <ClassicIcon :name="icon" size="xl" />
    </div>
    <div class="stat-content">
      <p class="stat-label">{{ label }}</p>
      <h3 class="stat-value">{{ value }}</h3>
    </div>
    <div class="stat-arrow"><ClassicIcon name="arrow-right" /></div>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, required: true },
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  bgColor: { type: String, default: "#fff0f6" },
});
</script>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  color: var(--text-main, #352a45);
  background: var(--surface, #fff);
  border: 1px solid var(--line, #f5c6dc);
  border-radius: 14px;
  box-shadow: 0 6px 20px rgba(45, 20, 48, .06);
  transition: transform .2s ease, background-color .2s ease, border-color .2s ease;
}

.stat-card:hover {
  border-color: var(--accent, #d946ef);
  transform: translateY(-2px);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 12px;
  flex-shrink: 0;
  color: #6e397c;
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  margin: 0;
  color: var(--text-muted, #805d78);
  font-size: 12px;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: .5px;
}

.stat-value {
  margin: 6px 0 0;
  color: var(--text-main, #a21caf);
  font-size: 24px;
  font-weight: 800;
}

.stat-arrow {
  flex-shrink: 0;
  color: var(--accent, #d946ef);
  opacity: .75;
}

@media (max-width: 640px) {
  .stat-card {
    gap: 12px;
    padding: 16px;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
  }

  .stat-value {
    font-size: 20px;
  }
}
</style>
