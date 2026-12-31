<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <div class="brand-icon">
          <ClassicIcon name="key" class="icon" />
        </div>
        <h2>Đăng nhập</h2>
        <p>Sử dụng email của bạn để đăng nhập vào hệ thống</p>
      </div>

      <form @submit.prevent="handleSubmit" class="auth-form">
        <div class="form-group">
          <label>Email hoặc Tên đăng nhập</label>
          <div class="input-wrapper">
            <ClassicIcon name="user" class="input-icon" />
            <input 
              type="text" 
              v-model="email" 
              placeholder="Nhập email hoặc tên đăng nhập..." 
              autocomplete="username"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label>Mật khẩu</label>
          <div class="input-wrapper">
            <ClassicIcon name="lock" class="input-icon" />
            <input 
              type="password" 
              v-model="password" 
              placeholder="••••••••" 
              autocomplete="current-password"
              required
            />
          </div>
          <div class="forgot-password-link">
            <router-link :to="{ name: 'ForgotPassword' }">Quên mật khẩu?</router-link>
          </div>
        </div>

        <div v-if="message" class="alert" :class="{ error: isError, success: !isError }">
          {{ message }}
        </div>

        <button type="submit" class="submit-btn" :disabled="loading || !email || !password"><ClassicIcon :name="loading ? 'refresh' : 'login'" size="sm" /> {{ loading ? "Đang xử lý..." : "Đăng nhập" }}
        </button>

        <button type="button" class="guest-btn" @click="handleGuestLogin" :disabled="loading">
          <ClassicIcon name="user" class="guest-icon" />
          Tiếp tục dưới quyền Khách
        </button>
      </form>

      <div class="auth-footer">
        <p>
          Chưa có tài khoản?
          <router-link :to="{ name: 'Register' }">Đăng ký ngay</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

import api from "../../api/axios";

const router = useRouter();

const email = ref("");
const password = ref("");
const loading = ref(false);
const message = ref("");
const isError = ref(false);

const handleSubmit = async () => {
  if (!email.value || !password.value) {
    isError.value = true;
    message.value = "Vui lòng nhập tài khoản và mật khẩu.";
    return;
  }

  loading.value = true;
  message.value = "";
  isError.value = false;

  try {
    const response = await api.post("/login", {
      email: email.value,
      password: password.value,
    });

    if (response.status === 200) {
      const user = response.data;
      localStorage.setItem("currentUser", JSON.stringify(user));

      if (user.role === "ADMIN") {
        message.value = "Đăng nhập Admin thành công! Đang chuyển hướng...";
        setTimeout(() => {
          router.push("/admin");
        }, 1000);
      } else {
        message.value = "Đăng nhập thành công!";
        setTimeout(() => {
          router.push({ name: "UserHome", params: { id: user.id } });
        }, 1000);
      }
    }
  } catch (error) {
    isError.value = true;

    if (error.response) {
      const status = error.response.status;
      message.value =
        error.response.data?.message ||
        (status === 401
          ? "Sai email hoặc mật khẩu."
          : status === 403
            ? "Tài khoản không có quyền thực hiện thao tác này."
            : "Máy chủ gặp lỗi khi xử lý đăng nhập. Vui lòng thử lại.");
    } else if (error.code === "ERR_NETWORK") {
      message.value = "Không thể kết nối tới máy chủ. Hãy kiểm tra backend và cấu hình API.";
    } else {
      message.value = "Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.";
    }

  } finally {
    loading.value = false;
  }
};

const handleGuestLogin = () => {
  localStorage.removeItem("currentUser");
  router.push({ name: "Home" });
};
</script>

<style scoped>
.auth-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
  box-sizing: border-box;
  background: #f5f3f8;
}
.auth-card {
  width: 100%;
  max-width: 430px;
  box-sizing: border-box;
  padding: 38px 40px;
  background: #fff;
  border: 1px solid #e7e2ed;
  border-top: 3px solid #82709f;
  box-shadow: 0 8px 28px rgba(43, 34, 57, .06);
}
.auth-header { text-align: center; margin-bottom: 30px; }
.brand-icon {
  width: 48px; height: 48px; margin: 0 auto 16px;
  display: flex; align-items: center; justify-content: center;
  background: #eeeaf4; color: #776493;
}
.icon { width: 25px; height: 25px; color: #776493; stroke-width: 2; }
.auth-header h2 { color: #393244; font-size: 25px; font-weight: 750; margin: 0 0 7px; }
.auth-header p { color: #81798c; font-size: 13px; margin: 0; }
.form-group { margin-bottom: 19px; }
.form-group label { display: block; color: #514a5d; font-size: 13px; font-weight: 650; margin-bottom: 7px; }
.input-wrapper { position: relative; display: flex; align-items: center; }
.input-icon { position: absolute; left: 13px; width: 17px; height: 17px; color: #9288a1; stroke-width: 2; }
.input-wrapper input {
  width: 100%; box-sizing: border-box; padding: 12px 14px 12px 42px;
  border: 1px solid #dcd7e3; border-radius: 3px;
  background: #fff; color: #393244; font-size: 14px;
}
.input-wrapper input:focus { outline: none; border-color: #8875ad; box-shadow: 0 0 0 2px rgba(136,117,173,.12); }
.input-wrapper input::placeholder { color: #aaa4b1; }
.forgot-password-link { text-align: right; margin-top: 8px; }
.forgot-password-link a { color: #76618f; font-size: 12px; text-decoration: none; font-weight: 650; }
.forgot-password-link a:hover, .auth-footer a:hover { text-decoration: underline; }
.alert { padding: 11px 13px; border-radius: 3px; font-size: 13px; margin-bottom: 16px; text-align: center; }
.alert.error { background: #fbf0f1; color: #a04450; border: 1px solid #efd5d8; }
.alert.success { background: #eff6f0; color: #39754a; border: 1px solid #d6e8d9; }
.submit-btn, .guest-btn {
  width: 100%; box-sizing: border-box; padding: 13px;
  border-radius: 3px; font-size: 14px; font-weight: 700; cursor: pointer;
}
.submit-btn { background: #76658f; color: #fff; border: 1px solid #76658f; margin-bottom: 10px; }
.submit-btn:hover:not(:disabled) { background: #65547e; }
.submit-btn:disabled { opacity: .6; cursor: not-allowed; }
.guest-btn {
  background: #fff; color: #65547e; border: 1px solid #d9d2e2;
  display: flex; align-items: center; justify-content: center; gap: 8px;
}
.guest-btn:hover:not(:disabled) { background: #f7f5fa; }
.guest-icon { width: 16px; height: 16px; }
.auth-footer { margin-top: 26px; text-align: center; }
.auth-footer p { color: #81798c; font-size: 13px; margin: 0; }
.auth-footer a { color: #705b8d; font-weight: 700; text-decoration: none; margin-left: 4px; }
@media (max-width: 480px) { .auth-card { padding: 28px 22px; } }
</style>
