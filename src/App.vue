<template>
  <div class="app-shell">
    <router-view />
    <button
      type="button"
      class="theme-toggle"
      :aria-label="theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
      :title="theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
      @click="toggleTheme"
    >
      <ClassicIcon :name="theme === 'dark' ? 'sun' : 'moon'" size="md" />
      <span>{{ theme === "dark" ? "Giao diện sáng" : "Giao diện tối" }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref } from "vue";

// Apply the saved theme before the first render to avoid a light-mode flash.
const savedTheme = localStorage.getItem("kittytoon-theme");
const theme = ref(savedTheme === "dark" ? "dark" : "light");
document.documentElement.setAttribute("data-theme", theme.value);
document.documentElement.style.colorScheme = theme.value;

function applyTheme() {
  document.documentElement.setAttribute("data-theme", theme.value);
  document.documentElement.style.colorScheme = theme.value;
}

function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
  localStorage.setItem("kittytoon-theme", theme.value);
  applyTheme();
}


</script>

<style>
body {
  margin: 0;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background: var(--app-page-bg, #fffdfa);
  color: var(--app-text, #352a45);
  transition: background-color .2s ease, color .2s ease;
}

#app,
.app-shell {
  min-height: 100vh;
}

.theme-toggle {
  position: fixed;
  z-index: 2000;
  right: 20px;
  bottom: 20px;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--theme-toggle-border, #edc6df);
  border-radius: 999px;
  background: var(--theme-toggle-bg, #fff);
  color: var(--theme-toggle-text, #8f287b);
  box-shadow: 0 5px 22px rgba(45, 20, 48, .16);
  font: inherit;
  font-size: 13px;
  font-weight: 750;
  cursor: pointer;
  transition: transform .18s ease, background-color .2s ease, color .2s ease;
}
.theme-toggle:hover { transform: translateY(-2px); }
.theme-toggle:focus-visible { outline: 3px solid #c65bd8; outline-offset: 3px; }
@media (max-width: 600px) {
  .theme-toggle { right: 12px; bottom: 12px; min-height: 42px; padding: 0 13px; }
}
</style>
