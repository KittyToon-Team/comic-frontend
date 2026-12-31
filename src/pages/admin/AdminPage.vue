<template>
  <div class="admin-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed, 'mobile-nav-open': mobileNavOpen }">
    <AdminNavigation :collapsed="sidebarCollapsed" @navigate="mobileNavOpen = false" />
    <button v-if="mobileNavOpen" class="sidebar-backdrop" type="button" aria-label="Đóng menu" @click="mobileNavOpen = false"></button>
    <main class="main-area">
      <header class="topbar">
        <div class="topbar-left">
          <button class="hamburger-btn" type="button" aria-label="Mở hoặc thu gọn menu" :aria-expanded="mobileNavOpen || !sidebarCollapsed" @click="toggleNavigation">
            <span class="hamburger-glyph" aria-hidden="true">{{ mobileNavOpen ? "×" : "☰" }}</span>
          </button>
          <div class="breadcrumb">
          <span class="section-label">KITTYTOON</span>
          <span class="separator">/</span>
          <span class="section-current">Quản trị hệ thống</span>
          </div>
        </div>

        <div class="account-area">
          <button class="account-trigger" type="button" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen">
            <span class="account-avatar">{{ userInitial }}</span>
            <span class="account-copy">
              <strong>{{ currentUser?.displayName || currentUser?.username || 'Quản trị viên' }}</strong>
              <small>Quản trị viên</small>
            </span>
            <ClassicIcon name="chevron-down" />
          </button>

          <div v-if="menuOpen" class="account-menu">
            <div class="menu-heading">
              <strong>{{ currentUser?.displayName || currentUser?.username || 'Quản trị viên' }}</strong>
              <small>{{ currentUser?.email || currentUser?.username || 'Tài khoản quản trị' }}</small>
            </div>
            <router-link :to="{ name: 'Home' }" @click="menuOpen = false">
              <ClassicIcon name="home" /> Trang người dùng
            </router-link>
            <router-link :to="{ name: 'AdminUserList' }" @click="menuOpen = false">
              <ClassicIcon name="users" /> Quản lý tài khoản
            </router-link>
            <button type="button" class="menu-logout" @click="handleLogout">
              <ClassicIcon name="logout" /> Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <div class="page-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import AdminNavigation from "./AdminNavigation.vue";

const router = useRouter();
const menuOpen = ref(false);
const sidebarCollapsed = ref(false);
const mobileNavOpen = ref(false);
function toggleNavigation() {
  if (window.matchMedia("(max-width: 768px)").matches) mobileNavOpen.value = !mobileNavOpen.value;
  else sidebarCollapsed.value = !sidebarCollapsed.value;
}
const currentUser = computed(() => {
  try {
    const raw = localStorage.getItem("currentUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
});
const userInitial = computed(() => {
  const name = currentUser.value?.displayName || currentUser.value?.username || "A";
  return String(name).trim().charAt(0).toUpperCase() || "A";
});

function handleLogout() {
  localStorage.removeItem("currentUser");
  menuOpen.value = false;
  router.push({ name: "Login" });
}
</script>

<style scoped>
.admin-layout { position:relative;
  display: flex;
  min-height: 100vh;
  background: #f7f6fa;
  color: #383344;
}

.main-area {
  flex: 1;
  min-width: 0;
  min-height: 100vh;
  background: #f7f6fa;
}

.topbar {
  height: 68px;
  box-sizing: border-box;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #e9e6ef;
  position: relative;
  z-index: 5;
}

.topbar-left { display:flex; align-items:center; gap:18px; min-width:0; }
.hamburger-btn { display:grid; place-items:center; width:36px; height:36px; flex:0 0 36px; border:1px solid #e8e2f0; background:#fff; color:#665583; cursor:pointer; }
.hamburger-btn:hover { background:#f5f2f8; }
.hamburger-glyph { font-size:20px; line-height:1; }
.sidebar-backdrop { display:none; }
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}
.section-label {
  color: #8875ad;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
}
.separator { color: #c8c2d0; }
.section-current { color: #625b6e; font-weight: 600; }

.account-area { position: relative; }
.account-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border: 1px solid transparent;
  background: transparent;
  color: #40394d;
  cursor: pointer;
  text-align: left;
}
.account-trigger:hover,
.account-trigger[aria-expanded="true"] {
  background: #f7f5fa;
  border-color: #e8e2f0;
}
.account-avatar {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  background: #eee9f6;
  color: #756197;
  font-size: 14px;
  font-weight: 800;
}
.account-copy { display: flex; flex-direction: column; gap: 2px; }
.account-copy strong { font-size: 12px; font-weight: 700; }
.account-copy small { color: #898292; font-size: 11px; }
.account-trigger :deep(svg) { width: 14px; height: 14px; color: #81798d; }

.account-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 224px;
  padding: 6px 0;
  background: #fff;
  border: 1px solid #e6e2eb;
  box-shadow: 0 8px 24px rgba(35, 27, 49, .12);
}
.menu-heading {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-bottom: 1px solid #eeeaf2;
  margin-bottom: 4px;
}
.menu-heading strong { color: #393244; font-size: 12px; }
.menu-heading small { color: #918a9b; font-size: 11px; overflow-wrap: anywhere; }
.account-menu a,
.menu-logout {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
  padding: 10px 14px;
  border: 0;
  background: #fff;
  color: #514a5d;
  text-decoration: none;
  text-align: left;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.account-menu a:hover { background: #f6f3fa; color: #705b98; }
.menu-logout { border-top: 1px solid #eeeaf2; color: #a34d5b; margin-top: 4px; }
.menu-logout:hover { background: #fbf4f5; }
.account-menu :deep(svg) { width: 15px; height: 15px; }

.page-content {
  min-width: 0;
  padding: 24px 32px;
}
@media (min-width: 769px) {
  .sidebar-collapsed :deep(.sidebar) { flex-basis:72px; width:72px; padding-left:8px; padding-right:8px; }
  .sidebar-collapsed :deep(.brand) { justify-content:center; padding-left:0; padding-right:0; font-size:0; }
  .sidebar-collapsed :deep(.brand small), .sidebar-collapsed :deep(.nav-caption), .sidebar-collapsed :deep(.menu a span) { display:none; }
  .sidebar-collapsed :deep(.menu a) { justify-content:center; padding:0; border-left:0; }
}
@media (max-width: 768px) {
  .topbar-left { gap:10px; }
  .sidebar-backdrop { display:block; position:fixed; inset:0; z-index:19; border:0; background:rgba(25,20,32,.42); }
  :deep(.sidebar) { position:fixed; z-index:20; inset:0 auto 0 0; width:260px !important; min-height:100vh; transform:translateX(-105%); transition:transform .2s ease; box-shadow:12px 0 32px rgba(25,20,32,.14); }
  .mobile-nav-open :deep(.sidebar) { transform:translateX(0); }
  .topbar { height: 60px; padding: 0 14px; }
  .breadcrumb { gap: 6px; }
  .section-label { display: none; }
  .page-content { padding: 16px 12px; }
  .account-copy { display: none; }
}
</style>
