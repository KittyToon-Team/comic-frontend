<template>
  <div class="overlay" @click.self="$emit('close')">
    <div class="card">
      <h3>Chi tiết tài khoản</h3>
      <p v-if="error">{{ error }}</p>
      <p v-else-if="!user">Đang tải...</p>
      <dl v-else>
        <dt>Tên đăng nhập</dt><dd>{{ user.username }}</dd>
        <dt>Tên hiển thị</dt><dd>{{ user.displayName || "—" }}</dd>
        <dt>Email</dt><dd>{{ user.email || "—" }}</dd>
        <dt>Vai trò</dt><dd>{{ user.role }}</dd>
        <dt>Point</dt><dd>{{ (user.points ?? 0).toLocaleString("vi-VN") }}</dd>
        <dt>Trạng thái</dt><dd>{{ user.isLocked ? "Bị khóa" : "Hoạt động" }}</dd>
        <dt>Ngày tạo</dt><dd>{{ user.createdAt ? new Date(user.createdAt).toLocaleString("vi-VN") : "—" }}</dd>
      </dl>
      <button type="button" @click="$emit('close')">Đóng</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../../../api/axios";

const props = defineProps({ userId: { type: [Number, String], required: true } });
defineEmits(["close"]);

const user = ref(null);
const error = ref("");

onMounted(async () => {
  try {
    user.value = (await api.get(`/admin/users/${props.userId}`)).data;
  } catch {
    error.value = "Không tải được thông tin tài khoản.";
  }
});
</script>

<style scoped>
.overlay { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; background: rgba(0, 0, 0, .5); }
.card { width: min(92vw, 420px); padding: 24px; border-radius: 16px; background: var(--app-page-bg, #fff); color: var(--app-text, #352a45); }
dl { display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; }
dt { font-weight: 700; }
dd { margin: 0; overflow-wrap: anywhere; }
button { padding: 9px 16px; border: 0; border-radius: 10px; background: #c026d3; color: #fff; cursor: pointer; }
</style>
