<template>
  <section class="password-panel">
    <div class="panel-heading">
      <h2>Đổi mật khẩu</h2>
      <p>Cập nhật mật khẩu để bảo vệ tài khoản của bạn.</p>
    </div>
    <form class="password-form" @submit.prevent="submit">
    <label>Mật khẩu hiện tại<input v-model="form.oldPassword" type="password" autocomplete="current-password" required /></label>
    <label>Mật khẩu mới (ít nhất 6 ký tự)<input v-model="form.newPassword" type="password" autocomplete="new-password" minlength="6" required /></label>
    <label>Nhập lại mật khẩu mới<input v-model="form.confirmPassword" type="password" autocomplete="new-password" required /></label>
    <p v-if="message" :class="ok ? 'success' : 'fail'">{{ message }}</p>
    <button type="submit" :disabled="saving"><ClassicIcon :name="saving ? 'refresh' : 'key'" size="sm" /> {{ saving ? "Đang lưu..." : "Đổi mật khẩu" }}</button>
    </form>
  </section>
</template>

<script setup>
import { reactive, ref } from "vue";
import api from "../../api/axios";

const empty = { oldPassword: "", newPassword: "", confirmPassword: "" };
const form = reactive({ ...empty });
const saving = ref(false);
const message = ref("");
const ok = ref(false);

async function submit() {
  message.value = "";
  ok.value = false;
  if (form.newPassword !== form.confirmPassword) {
    message.value = "Mật khẩu xác nhận không khớp.";
    return;
  }
  saving.value = true;
  try {
    const res = await api.post("/change-password", { ...form });
    ok.value = true;
    message.value = res.data?.message || "Đổi mật khẩu thành công!";
    Object.assign(form, empty);
  } catch (e) {
    message.value = e.response?.data?.message || "Không đổi được mật khẩu.";
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.password-panel {
  width:min(100%, 680px);
  margin:0 auto;
  padding:26px 30px 30px;
  background:#fff;
  border:1px solid #e5e1e9;
  border-radius:5px;
  box-shadow:0 2px 8px rgba(35,29,44,.045);
}
.panel-heading { padding-bottom:18px; margin-bottom:22px; border-bottom:1px solid #eeebf1; }
.panel-heading h2 { margin:0 0 6px; color:#302b38; font-size:19px; font-weight:750; }
.panel-heading p { margin:0; color:#777180; font-size:13px; line-height:1.5; }
.password-form { display:flex; flex-direction:column; gap:17px; width:100%; max-width:520px; }
label { display:flex; flex-direction:column; gap:7px; color:#514a5d; font-size:13px; font-weight:650; }
input {
  width:100%; min-height:42px; padding:10px 12px; box-sizing:border-box;
  border:1px solid #dcd7e3; border-radius:4px; background:#fff; color:#302b38;
  font-size:14px; outline:none;
}
input:focus { border-color:#8875ad; box-shadow:0 0 0 2px rgba(136,117,173,.12); }
button {
  align-self:flex-start; min-width:160px; padding:11px 18px;
  border:1px solid #796895; border-radius:4px; background:#796895; color:#fff;
  font-size:13px; font-weight:700; cursor:pointer;
}
button:hover:not(:disabled) { background:#66547f; }
button:disabled { opacity:.6; cursor:not-allowed; }
.success,.fail { margin:0; padding:10px 12px; border-radius:4px; font-size:13px; }
.success { background:#edf6f0; color:#397c5b; border:1px solid #d7e9dd; }
.fail { background:#fbf0f1; color:#a94e5b; border:1px solid #efd9dc; }
@media (max-width:600px) {
  .password-panel { padding:20px 16px; }
  .password-form { max-width:none; }
  button { width:100%; }
}

/* Theme-aware password form: keep the panel and its form on one surface. */
.password-panel {
  background:var(--kt-surface, #fff) !important;
  color:var(--kt-text, #302b38) !important;
  border-color:var(--kt-border, #e5e1e9) !important;
}
.panel-heading { border-bottom-color:var(--kt-line, #eeebf1) !important; }
.panel-heading h2 { color:var(--kt-text, #302b38) !important; opacity:1 !important; }
.panel-heading p { color:var(--kt-muted, #777180) !important; }
.password-form {
  width:100% !important;
  max-width:none !important;
  padding:0 !important;
  margin:0 !important;
  background:transparent !important;
  color:var(--kt-text, #302b38) !important;
  border:0 !important;
  box-shadow:none !important;
}
.password-form label { color:var(--kt-text, #302b38) !important; }
.password-form input {
  background:var(--kt-field, #fff) !important;
  color:var(--kt-text, #302b38) !important;
  border-color:var(--kt-border, #dcd7e3) !important;
}
.password-form input::placeholder { color:var(--kt-subtle, #96909d) !important; }
:global(html[data-theme="dark"]) .password-panel {
  background:#282430 !important;
  color:#eeeaf2 !important;
  border-color:#484150 !important;
}
:global(html[data-theme="dark"]) .panel-heading h2,
:global(html[data-theme="dark"]) .password-form label { color:#eeeaf2 !important; }
:global(html[data-theme="dark"]) .panel-heading p { color:#c0bac8 !important; }
:global(html[data-theme="dark"]) .password-form input {
  background:#332e3b !important;
  color:#eeeaf2 !important;
  border-color:#484150 !important;
}
:global(html[data-theme="dark"]) .password-form input:-webkit-autofill {
  -webkit-text-fill-color:#eeeaf2 !important;
  box-shadow:0 0 0 1000px #332e3b inset !important;
}
</style>