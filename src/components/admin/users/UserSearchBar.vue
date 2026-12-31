<template>
  <div class="filter-section">
    <label for="user-search" class="input-label">Tìm kiếm tài khoản</label>
    <input
      id="user-search"
      class="search-input"
      :value="modelValue"
      placeholder="Nhập username, tên hiển thị hoặc email..."
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: "" },
});
defineEmits(["update:modelValue"]);
</script>

<style scoped>
.filter-section { display:flex; flex-direction:column; align-items:flex-start; gap:7px; margin:0 0 18px; }
.input-label { color:var(--admin-text,#4c4654); font-size:12px; font-weight:650; }
.search-input { width:min(100%,420px); min-height:40px; box-sizing:border-box; padding:9px 12px; border:1px solid var(--admin-border,#ddd8e2); border-radius:4px; background:var(--admin-input,#fff); color:var(--admin-text,#302b38); font-size:13px; outline:none; transition:border-color .15s,box-shadow .15s; }
.search-input::placeholder { color:var(--admin-muted,#96909d); }
.search-input:focus { border-color:#8875ad; box-shadow:0 0 0 2px rgba(136,117,173,.12); }
</style>