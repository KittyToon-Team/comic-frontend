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
      <button type="button" @click="$emit('close')"><ClassicIcon name="close" size="sm" /> Đóng</button>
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
.overlay { position:fixed; inset:0; z-index:1000; display:grid; place-items:center; padding:16px; background:rgba(24,20,30,.58); }
.card { width:min(92vw,440px); padding:24px; border:1px solid var(--admin-border,#e5e1e9); border-radius:6px; background:var(--admin-panel,#fff); color:var(--admin-text,#302b38); box-shadow:0 18px 50px rgba(0,0,0,.18); }
.card h3 { margin:0 0 18px; padding-bottom:14px; border-bottom:1px solid var(--admin-line,#eeebf1); color:var(--admin-text,#302b38); font-size:18px; }
.card p { color:var(--admin-muted,#777180); font-size:13px; }
dl { display:grid; grid-template-columns:125px minmax(0,1fr); gap:0 14px; margin:0 0 20px; }
dt,dd { padding:9px 0; border-bottom:1px solid var(--admin-line,#eeebf1); font-size:12px; line-height:1.45; }
dt { color:var(--admin-muted,#777180); font-weight:600; }
dd { margin:0; color:var(--admin-text,#302b38); font-weight:600; overflow-wrap:anywhere; }
button { min-height:34px; padding:7px 16px; border:1px solid #796895; border-radius:4px; background:#796895; color:#fff; font-size:12px; font-weight:650; cursor:pointer; }
button:hover { background:#66547f; }
</style>