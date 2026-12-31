<template>
  <div class="app-shell">
    <router-view />
    <div v-if="panelOpen" class="display-panel">
      <div class="mode-row">
        <button type="button" :class="{ active: theme === 'light' }" @click="setTheme('light')">
          <ClassicIcon name="sun" size="sm" /> Sáng
        </button>
        <button type="button" :class="{ active: theme === 'dark' }" @click="setTheme('dark')">
          <ClassicIcon name="moon" size="sm" /> Tối
        </button>
      </div>

      <label for="display-brightness">Độ sáng: {{ display.brightness }}%</label>
      <input id="display-brightness" v-model.number="display.brightness" type="range" min="40" max="100" step="5" />

      <label for="display-warmth">Lọc ánh sáng xanh: {{ display.warmth }}%</label>
      <input id="display-warmth" v-model.number="display.warmth" type="range" min="0" max="60" step="5" />

      <button type="button" class="reset" @click="resetDisplay">Đặt lại độ sáng</button>
    </div>

    <button type="button" class="theme-toggle" :aria-expanded="panelOpen" @click="panelOpen = !panelOpen">
      <ClassicIcon :name="theme === 'dark' ? 'moon' : 'sun'" size="md" />
      <span>Hiển thị</span>
    </button>

    <!-- Lớp phủ toàn trang, không chặn thao tác chuột -->
    <div class="screen-layer dim-layer" :style="{ opacity: (100 - display.brightness) / 100 }"></div>
    <div class="screen-layer warm-layer" :style="{ opacity: display.warmth / 100 }"></div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from "vue";
import { loadDisplaySettings, saveDisplaySettings } from "./utils/displaySettings";

const panelOpen = ref(false);
const display = reactive(loadDisplaySettings());
watch(display, () => saveDisplaySettings(display));

function resetDisplay() {
  display.brightness = 100;
  display.warmth = 0;
}

// Apply the saved theme before the first render to avoid a light-mode flash.
const savedTheme = localStorage.getItem("kittytoon-theme");
const theme = ref(savedTheme === "dark" ? "dark" : "light");
document.documentElement.setAttribute("data-theme", theme.value);
document.documentElement.style.colorScheme = theme.value;

function applyTheme() {
  document.documentElement.setAttribute("data-theme", theme.value);
  document.documentElement.style.colorScheme = theme.value;
}

function setTheme(value) {
  theme.value = value;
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
.display-panel {
  position: fixed;
  z-index: 2000;
  right: 20px;
  bottom: 74px;
  width: 240px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px;
  border: 1px solid var(--theme-toggle-border, #edc6df);
  border-radius: 14px;
  background: var(--theme-toggle-bg, #fff);
  color: var(--theme-toggle-text, #8f287b);
  box-shadow: 0 8px 26px rgba(45, 20, 48, .22);
  font-size: 13px;
}
.display-panel button { font: inherit; cursor: pointer; border-radius: 8px; padding: 8px; border: 1px solid var(--theme-toggle-border, #edc6df); background: transparent; color: inherit; }
.display-panel input { width: 100%; accent-color: #8976b5; }
.mode-row { display: flex; gap: 8px; }
.mode-row button { flex: 1; }
.display-panel .mode-row button.active { background: #8976b5; border-color: #8976b5; color: #fff; }
.screen-layer { position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; }
.dim-layer { background: #000; }
.warm-layer { background: #ff9d3c; mix-blend-mode: multiply; }
.theme-toggle:hover { transform: translateY(-2px); }
.theme-toggle:focus-visible { outline: 3px solid #c65bd8; outline-offset: 3px; }
@media (max-width: 600px) {
  .display-panel { right: 12px; bottom: 64px; }
  .theme-toggle { right: 12px; bottom: 12px; min-height: 42px; padding: 0 13px; }
}
</style>
