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
dl { display:grid; grid-template-columns:minmax(112px, 34%) minmax(0,1fr); column-gap:16px; margin:0 0 20px; }
dt,dd { min-width:0; box-sizing:border-box; padding:10px 0; border-bottom:1px solid var(--admin-line,#eeebf1); font-size:13px; line-height:1.5; }
dt { color:var(--admin-muted,#777180); font-weight:600; }
dd { margin:0; color:var(--kt-text, #F1E8EC) !important; opacity:1 !important; visibility:visible !important; filter:none !important; text-shadow:none !important; font-weight:700; overflow-wrap:anywhere; word-break:break-word; }
.card button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:38px; padding:8px 16px; border-radius:5px; }
:global(html[data-theme="dark"]) .card { background:#241D23; border-color:#493B43; color:#F1E8EC; }
:global(html[data-theme="dark"]) .card h3 { color:#F1DDE5; border-bottom-color:#493B43; }
:global(html[data-theme="dark"]) dt { color:#D8C8D0; border-bottom-color:#40343B; }
:global(html[data-theme="dark"]) .overlay .card dl dd { color:var(--kt-text, #F1E8EC) !important; opacity:1 !important; visibility:visible !important; filter:none !important; text-shadow:none !important; border-bottom-color:#514650 !important; }
:global(html[data-theme="dark"]) .card p { color:#D5C5CC; }
:global(html[data-theme="light"]) .card { background:#FFFFFF; border-color:#E5DFEA; }
:global(html[data-theme="light"]) .card h3 { color:#514960; border-bottom-color:#EEEAF3; }
:global(html[data-theme="light"]) dt { color:#81788D; border-bottom-color:#EEEAF3; }
:global(html[data-theme="light"]) .overlay .card dl dd { color:var(--kt-text, #292333) !important; opacity:1 !important; visibility:visible !important; filter:none !important; text-shadow:none !important; border-bottom-color:#EEEAF3 !important; }
@media (max-width:480px) { .card { width:min(100%,440px); padding:19px; } dl { grid-template-columns: minmax(96px, 38%) minmax(0,1fr); column-gap:10px; } dt,dd { font-size:12px; } }
button { min-height:34px; padding:7px 16px; border:1px solid #796895; border-radius:4px; background:#796895; color:#fff; font-size:12px; font-weight:650; cursor:pointer; }
button:hover { background:#66547f; }
</style>