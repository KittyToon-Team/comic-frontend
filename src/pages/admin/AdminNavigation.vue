<template>
  <aside class="sidebar">
    <div class="brand">
      <span class="brand-mark">K</span>
      <span>KittyToon <small>ADMIN</small></span>
    </div>

    <div class="nav-caption">TỔNG QUAN</div>
    <nav class="menu">
      <router-link :to="{ name: 'AdminDashboard' }" @click="$emit('navigate')">
        <ClassicIcon name="dashboard" /> <span>Dashboard</span>
      </router-link>
    </nav>

    <div class="nav-caption management-caption">QUẢN LÝ NỘI DUNG</div>
    <nav class="menu">
      <router-link :to="{ name: 'AdminStoryList' }" @click="$emit('navigate')">
        <ClassicIcon name="books" /> <span>Quản lý truyện</span>
      </router-link>
      <router-link :to="{ name: 'AdminCategoryList' }" @click="$emit('navigate')">
        <ClassicIcon name="tag" /> <span>Quản lý thể loại</span>
      </router-link>
      <router-link :to="{ name: 'AdminUserList' }" @click="$emit('navigate')">
        <ClassicIcon name="users" /> <span>Quản lý tài khoản</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup>
defineEmits(["navigate"]);
</script>

<style scoped>
.sidebar {
  flex: 0 0 236px;
  width: 236px;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 22px 14px;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-right: 1px solid #e9e6ef;
  color: #50495b;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 4px 20px;
  margin-bottom: 22px;
  border-bottom: 1px solid #eeeaf2;
  color: #665583;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -.3px;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  background: #eee9f6;
  color: #77649b;
  font-size: 16px;
  font-weight: 800;
}
.brand small {
  display: block;
  margin-top: 1px;
  color: #a29aaa;
  font-size: 9px;
  letter-spacing: 1.2px;
}
.nav-caption {
  padding: 0 10px;
  color: #a19aa9;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .9px;
  margin-bottom: 8px;
}
.management-caption { margin-top: 26px; }
.menu {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.menu a {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 40px;
  box-sizing: border-box;
  padding: 0 10px;
  border-left: 3px solid transparent;
  color: #686172;
  text-decoration: none;
  font-size: 13px;
  font-weight: 550;
  transition: background .15s ease, color .15s ease;
}
.menu a :deep(svg) { width: 16px; height: 16px; color: #91889e; }
.menu a:hover {
  background: #f7f5fa;
  color: #665583;
}
.menu a.router-link-exact-active {
  background: #f0ecf6;
  border-left-color: #8875ad;
  color: #655181;
  font-weight: 700;
}
.menu a.router-link-exact-active :deep(svg) { color: #77639d; }
@media (max-width: 768px) {
  .sidebar { flex-basis: 190px; width: 190px; padding: 16px 8px; }
  .brand { font-size: 14px; }
  .menu a { font-size: 12px; }
}
</style>
