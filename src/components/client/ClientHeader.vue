<template>
  <header class="site-header">
    <div class="top-header">
      <div class="container header-inner">
        <router-link :to="currentUser ? { name: 'UserHome', params: { id: currentUser.id } } : { name: 'Home' }" class="brand">
          <img :src="logoUrl" alt="KittyToon Logo" class="brand-logo" />
          <div class="brand-text">
            <strong>KittyToon</strong>
            <span>Đọc truyện tranh online</span>
          </div>
        </router-link>

        <div class="account-hint" v-if="!currentUser">
          <span>Tạo tài khoản để yêu thích truyện và nhận thông báo</span>
          <button type="button" @click="goToLogin"><ClassicIcon name="login" size="sm" /> Đăng nhập</button>
        </div>
        <div class="user-profile" v-if="currentUser">
          <router-link v-if="!isAdmin" :to="{ name: 'Topup' }" class="point-pill" title="Bấm để nạp thêm point">
            <span class="point-icon"><ClassicIcon name="coin" /></span>
            <span class="point-value">{{ walletStore.points.toLocaleString('vi-VN') }} pt</span>
          </router-link>

          <div class="account-menu">
            <button type="button" class="account-trigger" @click="accountMenuOpen = !accountMenuOpen"
              :aria-expanded="accountMenuOpen" aria-haspopup="menu">
              <span class="avatar"><ClassicIcon name="crown" class="avatar-icon" /></span>
              <span class="account-trigger-info">
                <strong>{{ currentUser.displayName || currentUser.username }}</strong>
                <small>{{ isAdmin ? 'Quản trị viên' : 'Tài khoản của tôi' }}</small>
              </span>
              <ClassicIcon name="chevron-down" size="sm" />
            </button>

            <div v-if="accountMenuOpen" class="account-dropdown" role="menu">
              <div class="dropdown-user">
                <strong>{{ currentUser.displayName || currentUser.username }}</strong>
                <span>{{ currentUser.email || currentUser.username }}</span>
                <em>{{ isAdmin ? 'Quản trị viên' : 'Thành viên' }}</em>
              </div>
              <router-link :to="{ name: 'Profile', params: { id: currentUser.id } }" role="menuitem" @click="closeAccountMenu">
                <ClassicIcon name="user" size="sm" /> Hồ sơ cá nhân
              </router-link>
              <router-link v-if="isAdmin" :to="{ name: 'AdminDashboard' }" role="menuitem" class="admin-entry" @click="closeAccountMenu">
                <ClassicIcon name="crown" size="sm" /> Trang quản trị
              </router-link>
              <button type="button" role="menuitem" class="dropdown-logout" @click="logout">
                <ClassicIcon name="logout" size="sm" /> Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <nav class="main-nav">
      <div class="container nav-inner">
        <a href="#" @click.prevent="goToProfileTab('history')">Lịch sử</a>
        <router-link :to="{ name: 'StoryFilter' }">Tìm truyện</router-link>
        <a href="#" @click.prevent="goToProfileTab('favorites')">Theo dõi</a>
        <div class="dropdown">
          <a href="#" @click.prevent class="dropbtn">Thể loại <ClassicIcon name="chevron-down" size="sm" /></a>
          <div class="dropdown-content">
            <router-link :to="{ name: 'StoryFilter' }">Tất cả thể loại</router-link>
            <router-link 
              v-for="cat in categories" 
              :key="cat.id" 
              :to="{ name: 'StoryFilter', query: { cat: cat.id } }"
            >
              {{ cat.name }}
            </router-link>
          </div>
        </div>
        <router-link :to="{ name: 'StoryFilter', query: { sort: 'hot' } }">Xếp hạng</router-link>
        <router-link :to="{ name: 'StoryFilter', query: { sort: 'new' } }">Truyện mới</router-link>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../../api/axios";
import { useWalletStore } from "../../stores/wallet";
import logoUrl from "../../images/Logo.png";

const router = useRouter();
const walletStore = useWalletStore();
const currentUser = ref(null);
const accountMenuOpen = ref(false);
const closeAccountMenu = () => { accountMenuOpen.value = false; };
const isAdmin = computed(() => ["ADMIN", "ROLE_ADMIN"].includes(currentUser.value?.role));
const searchInput = ref(null);
const searchQuery = ref('');
const categories = ref([]);

onMounted(async () => {
  const raw = localStorage.getItem("currentUser");
  if (raw) {
    currentUser.value = JSON.parse(raw);
    if (!isAdmin.value) walletStore.fetchBalance();
  }
  try {
    const res = await api.get("/categories");
    categories.value = res.data || [];
  } catch (err) {
    console.error("Lỗi tải thể loại:", err);
  }
});

const goToLogin = () => {
  router.push("/login");
};

const logout = () => {
  closeAccountMenu();
  localStorage.removeItem("currentUser");
  currentUser.value = null;
  walletStore.reset();
  router.push("/login");
};

const goToProfileTab = (tab) => {
  if (!currentUser.value) {
    alert("Vui lòng đăng nhập để sử dụng tính năng này!");
    router.push("/login");
    return;
  }
  router.push({ name: 'Profile', params: { id: currentUser.value.id }, query: { tab } });
};

</script>

<style scoped>
.site-header {
  background: #fff;
  box-shadow: 0 8px 24px rgba(236, 72, 153, 0.08);
}

.top-header {
  padding: 20px 0;
  background: rgba(255, 255, 255, 0.96);
}

.header-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 24px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: inherit;
  text-decoration: none;
}

.brand-logo {
  width: 62px;
  height: 62px;
  object-fit: contain;
  border-radius: 18px;
  padding: 9px;
  background: linear-gradient(135deg, #fff0f6 0%, #ffd6e6 100%);
  border: 1px solid #f5c6dc;
}

.brand-text strong {
  display: block;
  color: #a21caf;
  font-size: 25px;
  line-height: 1;
}

.brand-text span {
  display: block;
  margin-top: 6px;
  color: #933f83;
  font-size: 13px;
}

.search-box {
  display: flex;
  height: 44px;
  border: 1px solid #f5c6dc;
  border-radius: 999px;
  background: #fff5fb;
  overflow: hidden;
}

.search-box input {
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  padding: 0 18px;
  color: #33121f;
  font-size: 14px;
}

.search-box button,
.account-hint button {
  border: 0;
  cursor: pointer;
  font-weight: 700;
}

.search-box button {
  min-width: 86px;
  color: #fff;
  background: linear-gradient(135deg, #d946ef 0%, #f472b6 100%);
}

.account-hint {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  color: #933f83;
  font-size: 13px;
}

.account-hint button {
  padding: 9px 16px;
  border-radius: 999px;
  color: #be185d;
  background: #fdf2f8;
  border: 1px solid #f5c6dc;
}

/* User Profile Styles */
.user-profile {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.point-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  background: linear-gradient(135deg, #fff0f6 0%, #fae8ff 100%);
  border: 1px solid #f0abfc;
  color: #a21caf;
  font-size: 13px;
  font-weight: 800;
  text-decoration: none;
  white-space: nowrap;
  box-shadow: 0 3px 10px rgba(217, 70, 239, 0.14);
  transition: all 0.2s ease;
}

.point-pill:hover {
  transform: translateY(-1px);
  background: linear-gradient(135deg, #fce7f3 0%, #f5d0fe 100%);
  box-shadow: 0 6px 14px rgba(217, 70, 239, 0.22);
}

.point-icon {
  font-size: 14px;
}

.user-profile .avatar {
  background: linear-gradient(135deg, #d946ef 0%, #f472b6 100%);
  padding: 8px;
  border-radius: 50%;
  border: 2px solid #fce7f3;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(236, 72, 153, 0.2);
  transition: all 0.3s ease;
}

.user-profile .avatar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(236, 72, 153, 0.3);
}

.avatar-icon {
  width: 20px;
  height: 20px;
  color: white;
  stroke-width: 2.5px;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.user-info strong {
  color: #a21caf;
  font-size: 15px;
  margin-bottom: 2px;
}

.user-info a {
  color: #db2777;
  font-size: 13px;
  text-decoration: none;
}

.user-info a:hover {
  text-decoration: underline;
}

.main-nav {
  background: #f5c6dc;
}

.nav-inner {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 50px;
  gap: 4px;
}

.nav-inner a {
  display: inline-flex;
  align-items: center;
  height: 50px;
  padding: 0 18px;
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  text-transform: uppercase;
  text-decoration: none;
}

.nav-inner a:hover {
  background: rgba(255, 255, 255, 0.16);
}

.dropdown {
  position: relative;
  display: inline-block;
  height: 100%;
}

.dropbtn {
  display: inline-flex;
  align-items: center;
  height: 50px;
  padding: 0 18px;
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  text-transform: uppercase;
  text-decoration: none;
}

.dropdown-content {
  display: none;
  position: absolute;
  background-color: #fff;
  min-width: 180px;
  box-shadow: 0px 8px 16px 0px rgba(236, 72, 153, 0.2);
  z-index: 100;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
  border: 1px solid #f5c6dc;
  border-top: none;
}

.dropdown-content a {
  color: #9f1239;
  padding: 12px 16px;
  text-decoration: none;
  display: block;
  text-transform: none;
  font-weight: 600;
  height: auto;
  font-size: 14px;
}

.dropdown-content a:hover {
  background-color: #fdf2f8;
}

.dropdown:hover .dropdown-content {
  display: block;
}

.dropdown:hover .dropbtn {
  background: rgba(255, 255, 255, 0.16);
}

@media (max-width: 920px) {
  .header-inner {
    grid-template-columns: 1fr;
  }

  .account-hint, .user-profile {
    align-items: flex-start;
    justify-content: flex-start;
  }

  .user-info {
    align-items: flex-start;
  }

  .nav-inner {
    justify-content: flex-start;
    overflow-x: auto;
  }

  .nav-inner a {
    flex: 0 0 auto;
  }
}

@media (max-width: 560px) {
  .top-header {
    padding: 16px 0;
  }
}

/* Account dropdown */
.account-menu { position: relative; }
.account-trigger { display: flex; align-items: center; gap: 10px; border: 0; padding: 5px 8px; border-radius: 14px; background: transparent; color: inherit; cursor: pointer; font: inherit; text-align: left; }
.account-trigger:hover { background: rgba(217, 70, 239, .08); }
.account-trigger-info { display: flex; flex-direction: column; min-width: 82px; }
.account-trigger-info strong { color: #a21caf; font-size: 13px; }
.account-trigger-info small { margin-top: 3px; color: #93627f; font-size: 11px; }
.account-dropdown { position: absolute; top: calc(100% + 10px); right: 0; z-index: 2200; width: 260px; padding: 8px; border: 1px solid #f1c7df; border-radius: 14px; background: #fff; box-shadow: 0 16px 40px rgba(48, 38, 65, .18); }
.dropdown-user { display: flex; flex-direction: column; gap: 4px; padding: 12px; border-bottom: 1px solid #f7e3ef; }
.dropdown-user strong { color: #831843; font-size: 14px; }
.dropdown-user span { overflow: hidden; color: #98758c; font-size: 11px; text-overflow: ellipsis; }
.dropdown-user em { width: fit-content; margin-top: 4px; padding: 3px 8px; border-radius: 999px; background: #fce7f3; color: #a21caf; font-size: 10px; font-style: normal; font-weight: 700; }
.account-dropdown > a, .account-dropdown > button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 12px; border: 0; border-radius: 10px; background: transparent; color: #663653; font: inherit; font-size: 13px; text-align: left; text-decoration: none; cursor: pointer; }
.account-dropdown > a:hover, .account-dropdown > button:hover { background: #fff1f8; color: #a21caf; }
.account-dropdown .admin-entry { color: #9d239e; font-weight: 750; }
.account-dropdown .dropdown-logout { margin-top: 5px; border-top: 1px solid #f7e3ef; border-radius: 0 0 10px 10px; color: #be345d; }
@media (max-width: 920px) { .account-dropdown { right: auto; left: 0; } }


:global([data-theme="dark"]) .account-dropdown { background: #281d30; border-color: #57405e; box-shadow: 0 14px 38px rgba(0,0,0,.4); }
:global([data-theme="dark"]) .dropdown-user { border-bottom-color: #4a354f; }
:global([data-theme="dark"]) .dropdown-user strong { color: #f6d9ff; }
:global([data-theme="dark"]) .dropdown-user span, :global([data-theme="dark"]) .account-trigger-info small { color: #c5a9ca; }
:global([data-theme="dark"]) .account-dropdown > a, :global([data-theme="dark"]) .account-dropdown > button { color: #f1dff4; }
:global([data-theme="dark"]) .account-dropdown > a:hover, :global([data-theme="dark"]) .account-dropdown > button:hover { background: #45304d; color: #ff9de5; }
:global([data-theme="dark"]) .account-dropdown .dropdown-logout { border-top-color: #4a354f; color: #ff9aaf; }


/* Header palette refresh */
:global(html[data-theme="light"]) .site-header { background:#FFFFFF !important; box-shadow:0 5px 22px rgba(65,53,88,.07) !important; }
:global(html[data-theme="light"]) .top-header { background:#FFFFFF !important; }
:global(html[data-theme="light"]) .brand-logo { background:linear-gradient(135deg,#F1EDF7,#E8E0F1) !important; border-color:#DED7E9 !important; }
:global(html[data-theme="light"]) .brand-text strong,
:global(html[data-theme="light"]) .account-trigger-info strong { color:#78669F !important; }
:global(html[data-theme="light"]) .brand-text span,
:global(html[data-theme="light"]) .account-hint { color:#81788F !important; }
:global(html[data-theme="light"]) .search-box { background:#F8F7FC !important; border-color:#E3DCEC !important; }
:global(html[data-theme="light"]) .search-box input { color:#423B50 !important; }
:global(html[data-theme="light"]) .search-box button { background:#8976B5 !important; color:#fff !important; }
:global(html[data-theme="light"]) .account-hint button { color:#6F5E91 !important; background:#F1EDF7 !important; border-color:#DED7E9 !important; }
:global(html[data-theme="light"]) .point-pill { background:#F1EDF7 !important; border-color:#DED7E9 !important; color:#6F5E91 !important; box-shadow:none !important; }
:global(html[data-theme="light"]) .user-profile .avatar { background:#8976B5 !important; border-color:#E8E1F0 !important; box-shadow:none !important; }
:global(html[data-theme="light"]) .main-nav { background:#8976B5 !important; }
:global(html[data-theme="light"]) .nav-inner a { color:#FFFFFF !important; }
:global(html[data-theme="light"]) .nav-inner a:hover,
:global(html[data-theme="light"]) .dropdown:hover .dropbtn { background:rgba(255,255,255,.17) !important; }
:global(html[data-theme="light"]) .dropdown-content { background:#FFFFFF !important; border-color:#E8E3F0 !important; box-shadow:0 12px 28px rgba(65,53,88,.12) !important; }
:global(html[data-theme="light"]) .dropdown-content a { color:#514960 !important; }
:global(html[data-theme="light"]) .dropdown-content a:hover { background:#F4F1F8 !important; }
:global(html[data-theme="light"]) .account-dropdown { background:#FFFFFF !important; border-color:#E8E3F0 !important; box-shadow:0 16px 40px rgba(48,38,65,.16) !important; }
:global(html[data-theme="light"]) .dropdown-user { border-bottom-color:#EEEAF3 !important; }
:global(html[data-theme="light"]) .dropdown-user strong { color:#514960 !important; }
:global(html[data-theme="light"]) .dropdown-user span { color:#898194 !important; }
:global(html[data-theme="light"]) .dropdown-user em { background:#F1EDF7 !important; color:#78669F !important; }
:global(html[data-theme="light"]) .account-dropdown .dropdown-logout { border-top-color:#EEEAF3 !important; color:#8C6170 !important; }
:global(html[data-theme="light"]) .account-dropdown > a,
:global(html[data-theme="light"]) .account-dropdown > button { color:#514960 !important; }
:global(html[data-theme="light"]) .account-dropdown > a:hover,
:global(html[data-theme="light"]) .account-dropdown > button:hover { background:#F4F1F8 !important; color:#78669F !important; }
:global(html[data-theme="dark"]) .site-header,
:global(html[data-theme="dark"]) .top-header { background:#282333 !important; }
:global(html[data-theme="dark"]) .brand-text strong,
:global(html[data-theme="dark"]) .account-trigger-info strong { color:#D6C8EB !important; }
:global(html[data-theme="dark"]) .brand-text span,
:global(html[data-theme="dark"]) .account-hint { color:#B6AFC2 !important; }
:global(html[data-theme="dark"]) .main-nav { background:#514762 !important; }
:global(html[data-theme="dark"]) .search-box { background:#302A3C !important; border-color:#514762 !important; }
:global(html[data-theme="dark"]) .search-box input { color:#E9E3F0 !important; }
:global(html[data-theme="dark"]) .search-box button { background:#8976B5 !important; }

</style>
