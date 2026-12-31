<template>
  <div class="dashboard-stats">
    <div v-if="loading" style="grid-column: 1 / -1; text-align: center; color: #a21caf;">Đang tải thống kê...</div>
    <StatCard
      v-else
      v-for="stat in stats"
      :key="stat.id"
      :icon="stat.icon"
      :label="stat.label"
      :value="stat.value"
      :bg-color="stat.bgColor"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import StatCard from "./StatCard.vue";
import api from "../../api/axios";

const stats = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const [statsRes, catsRes] = await Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/categories")
    ]);

    const data = statsRes.data || {};
    const categories = catsRes.data || [];

    stats.value = [
      {
        id: 1,
        icon: "books",
        label: "Tổng Truyện",
        value: String(data.stories ?? 0),
        bgColor: "#fff0f6",
      },
      {
        id: 2,
        icon: "tag",
        label: "Tổng Thể Loại",
        value: categories.length.toString(),
        bgColor: "#fef3c7",
      },
      {
        id: 3,
        icon: "users",
        label: "Lượt Đọc",
        value: String(data.views ?? 0),
        bgColor: "#dbeafe",
      },
      {
        id: 4,
        icon: "comment",
        label: "Bình Luận",
        value: String(data.comments ?? 0),
        bgColor: "#e9d5ff",
      },
      { id: 5, icon: "user", label: "Người Dùng", value: String(data.users ?? 0), bgColor: "#dcfce7" },
      { id: 6, icon: "books", label: "Tổng Chương", value: String(data.chapters ?? 0), bgColor: "#ffedd5" },
    ];
  } catch (err) {
    console.error("Lỗi khi tải thống kê", err);
    stats.value = [
      { id: 1, icon: "books", label: "Tổng Truyện", value: "0", bgColor: "#fff0f6" },
      { id: 2, icon: "tag", label: "Tổng Thể Loại", value: "0", bgColor: "#fef3c7" },
      { id: 3, icon: "users", label: "Lượt Truy Cập", value: "0", bgColor: "#dbeafe" },
      { id: 4, icon: "comment", label: "Bình Luận", value: "0", bgColor: "#e9d5ff" },
    ];
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin-bottom: 28px;
}

@media (max-width: 1024px) {
  .dashboard-stats {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
}

@media (max-width: 640px) {
  .dashboard-stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
