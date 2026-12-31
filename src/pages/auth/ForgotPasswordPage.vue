<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <div class="brand-icon">
          <ClassicIcon name="key" class="icon" />
        </div>
        <h2>Quên Mật Khẩu</h2>
        <p>Tính năng đặt lại mật khẩu</p>
      </div>

      <div class="security-notice">
        <div class="notice-icon"><ClassicIcon name="shield" size="xl" /></div>
        <h3>Thông báo bảo mật</h3>
        <p>
          Để đảm bảo an toàn tuyệt đối cho tài khoản độc giả, tính năng đặt lại mật khẩu tự động không cần xác thực email đã được vô hiệu hóa.
        </p>
        <p class="sub-notice">
          Nếu bạn quên mật khẩu, vui lòng liên hệ trực tiếp với Ban Quản Trị qua email <strong>support@kittytoon.com</strong> để được hỗ trợ xác minh danh tính và khôi phục tài khoản.
        </p>
      </div>

      <div class="auth-footer">
        <p>
          Đã nhớ lại mật khẩu?
          <router-link :to="{ name: 'Login' }"><ClassicIcon name="arrow-left" size="sm" /> Quay lại Đăng nhập</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>

</script>

<style scoped>
.auth-container {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  padding: 28px; box-sizing: border-box; background: #f5f3f8;
}
.auth-card {
  width: 100%; max-width: 460px; box-sizing: border-box; padding: 38px 40px;
  background: #fff; border: 1px solid #e7e2ed; border-top: 3px solid #82709f;
  box-shadow: 0 8px 28px rgba(43, 34, 57, .06); text-align: center;
}
.auth-header { margin-bottom: 24px; }
.brand-icon {
  width: 48px; height: 48px; margin: 0 auto 16px; display: flex;
  align-items: center; justify-content: center; background: #eeeaf4;
}
.icon { width: 25px; height: 25px; color: #776493; stroke-width: 2; }
.auth-header h2 { color: #393244; font-size: 25px; font-weight: 750; margin: 0 0 7px; }
.auth-header p { color: #81798c; font-size: 13px; margin: 0; }
.security-notice {
  background: #f7f5fa; border: 1px solid #e4deeb; border-left: 3px solid #8875ad;
  padding: 22px 20px; margin-bottom: 24px; text-align: left;
}
.notice-icon { font-size: 30px; margin-bottom: 10px; color: #776493; }
.security-notice h3 { color: #514761; margin: 0 0 8px; font-size: 16px; }
.security-notice p { color: #625b6e; font-size: 13px; line-height: 1.65; margin: 0 0 12px; }
.sub-notice { font-size: 12px !important; color: #6c5a82 !important; border-top: 1px solid #e2dce9; padding-top: 12px; margin-bottom: 0 !important; }
.auth-footer { margin-top: 24px; }
.auth-footer p { color: #81798c; font-size: 13px; margin: 0; }
.auth-footer a { color: #705b8d; font-weight: 700; text-decoration: none; margin-left: 4px; }
.auth-footer a:hover { text-decoration: underline; }
@media (max-width: 480px) { .auth-card { padding: 28px 22px; } }
</style>
