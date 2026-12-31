<template>
  <div class="dashboard">
    <DashboardHeader />
    <DashboardStats />
    <TopStories />
    <div class="dashboard-content">
      <section class="quick-actions">
        <h3><ClassicIcon name="rocket" /> Hành Động Nhanh</h3>
        <div class="action-buttons">
          <router-link :to="{ name: 'AdminStoryNew' }" class="action-btn primary">
            <ClassicIcon name="plus" /> Thêm Truyện Mới
          </router-link>
          <router-link :to="{ name: 'AdminStoryList' }" class="action-btn secondary">
            <ClassicIcon name="books" /> Quản Lý Truyện
          </router-link>
          <router-link :to="{ name: 'AdminCategoryList' }" class="action-btn secondary">
            <ClassicIcon name="tag" /> Quản Lý Thể Loại
          </router-link>
        </div>
      </section>

      <section class="info-box">
        <div class="info-icon"><ClassicIcon name="info" /></div>
        <div class="info-content">
          <h4>Thông Tin Hữu Ích</h4>
          <p>
            Chào mừng đến dashboard quản trị KittyToon! Bạn có thể quản lý tất
            cả truyện, chương, thể loại và nội dung từ đây. Hãy chọn các mục
            trong menu bên trái để bắt đầu.
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import DashboardHeader from "../../components/admin/DashboardHeader.vue";
import DashboardStats from "../../components/admin/DashboardStats.vue";
import TopStories from "../../components/admin/TopStories.vue";
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  padding: 32px;
  color: var(--text-main, #352a45);
  background: var(--page-bg, #fffdfa);
  transition: background-color .2s ease, color .2s ease;
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 28px;
}

.quick-actions,
.info-box {
  min-width: 0;
  color: var(--text-main, #352a45);
  background: var(--surface, #fff);
  border: 1px solid var(--line, #f5c6dc);
  border-radius: 7px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(35, 27, 49, .04);
  transition: background-color .2s ease, border-color .2s ease, color .2s ease;
}

.quick-actions h3,
.info-box h4 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 18px;
  color: var(--text-main, #a21caf);
  font-size: 16px;
  font-weight: 750;
}

.quick-actions h3 :deep(svg),
.info-icon :deep(svg) {
  color: var(--accent, #a21caf);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 46px;
  padding: 12px 20px;
  border: 1px solid transparent;
  border-radius: 5px;
  text-decoration: none;
  font-weight: 650;
  font-size: 14px;
  text-align: center;
  transition: transform .2s ease, background-color .2s ease, border-color .2s ease;
}

.action-btn:hover {
  transform: translateY(-1px);
}

.action-btn.primary {
  background: #76658f;
  color: #fff;
  box-shadow: none;
}

.action-btn.secondary {
  color: var(--text-main, #8f287b);
  background: var(--surface-soft, #fff5fb);
  border-color: var(--line, #fcd3e7);
}

.action-btn.secondary:hover {
  background: var(--surface-raised, #fdf2f8);
  border-color: var(--accent, #d946ef);
}

.info-box {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.info-icon {
  display: grid;
  place-items: center;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: var(--accent, #a21caf);
  background: var(--surface-soft, #fff5fb);
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-content p {
  margin: 0;
  color: var(--text-muted, #805d78);
  font-size: 14px;
  line-height: 1.7;
}

@media (max-width: 1024px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .dashboard {
    padding: 20px;
  }

  .dashboard-content {
    gap: 16px;
    margin-top: 20px;
  }

  .quick-actions,
  .info-box {
    padding: 20px;
  }
}
</style>
