<template>
  <div class="admin-layout">
    <AdminNavigation />
    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import AdminNavigation from "./AdminNavigation.vue";
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--page-bg, #fffdfa);
}

.content {
  flex: 1;
  min-width: 0;
  padding: 24px;
  color: var(--text-main, #352a45);
  background: var(--page-bg, #fffdfa);
  overflow-y: auto;
  transition: background-color .2s ease, color .2s ease;
}

@media (max-width: 768px) {
  .content {
    padding: 16px;
  }
}
</style>
