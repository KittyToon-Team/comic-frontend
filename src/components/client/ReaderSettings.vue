<template>
  <div class="reader-settings">
    <div v-if="open" class="panel">
      <label for="reader-brightness">Độ sáng: {{ modelValue.brightness }}%</label>
      <input id="reader-brightness" type="range" min="40" max="120" step="5"
             :value="modelValue.brightness" @input="update('brightness', $event)" />

      <label for="reader-warmth">Lọc ánh sáng xanh: {{ modelValue.warmth }}%</label>
      <input id="reader-warmth" type="range" min="0" max="60" step="5"
             :value="modelValue.warmth" @input="update('warmth', $event)" />

      <button type="button" class="reset" @click="$emit('update:modelValue', { brightness: 100, warmth: 0 })">
        Đặt lại
      </button>
    </div>
    <button type="button" class="toggle" :aria-expanded="open" @click="open = !open">
      ☀ Độ sáng
    </button>
  </div>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({ modelValue: { type: Object, required: true } });
const emit = defineEmits(["update:modelValue"]);
const open = ref(false);

function update(key, event) {
  emit("update:modelValue", { ...props.modelValue, [key]: Number(event.target.value) });
}
</script>

<style scoped>
.reader-settings { position: fixed; left: 16px; bottom: 16px; z-index: 900; display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.toggle, .panel { border: 1px solid #bfb1d5; background: #fff; color: #514460; box-shadow: 0 8px 24px rgba(30, 20, 45, .25); }
.toggle { padding: 10px 16px; border-radius: 999px; font-weight: 700; cursor: pointer; }
.panel { width: 230px; padding: 14px; border-radius: 14px; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
input[type="range"] { width: 100%; accent-color: #8976b5; }
.reset { padding: 7px; border: 0; border-radius: 8px; background: #8976b5; color: #fff; cursor: pointer; }
</style>
