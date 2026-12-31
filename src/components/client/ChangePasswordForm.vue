<template>
  <form class="password-form" @submit.prevent="submit">
    <label>Mật khẩu hiện tại<input v-model="form.oldPassword" type="password" autocomplete="current-password" required /></label>
    <label>Mật khẩu mới (ít nhất 6 ký tự)<input v-model="form.newPassword" type="password" autocomplete="new-password" minlength="6" required /></label>
    <label>Nhập lại mật khẩu mới<input v-model="form.confirmPassword" type="password" autocomplete="new-password" required /></label>
    <p v-if="message" :class="ok ? 'success' : 'fail'">{{ message }}</p>
    <button type="submit" :disabled="saving">{{ saving ? "Đang lưu..." : "Đổi mật khẩu" }}</button>
  </form>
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
.password-form { display: flex; flex-direction: column; gap: 14px; max-width: 420px; }
label { display: flex; flex-direction: column; gap: 6px; font-weight: 600; }
input { padding: 10px 12px; border-radius: 10px; border: 1px solid #c9a4d8; background: transparent; color: inherit; }
button { padding: 11px; border: 0; border-radius: 10px; background: #c026d3; color: #fff; font-weight: 700; cursor: pointer; }
.success { color: #16a34a; }
.fail { color: #e11d48; }
</style>
