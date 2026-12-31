<template>
  <section class="top-stories">
    <h3>Truyện được đọc nhiều nhất</h3>
    <p v-if="error">{{ error }}</p>
    <p v-else-if="rows.length === 0">Chưa có dữ liệu.</p>
    <table v-else>
      <thead><tr><th>#</th><th>Truyện</th><th>Lượt đọc</th><th>Chương</th><th>Yêu thích</th></tr></thead>
      <tbody>
        <tr v-for="(row, i) in rows" :key="row.id">
          <td>{{ i + 1 }}</td><td>{{ row.title }}</td><td>{{ row.views.toLocaleString("vi-VN") }}</td>
          <td>{{ row.chapters }}</td><td>{{ row.favorites }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../../api/axios";

const rows = ref([]);
const error = ref("");

onMounted(async () => {
  try {
    rows.value = (await api.get("/admin/stats")).data.topStories || [];
  } catch {
    error.value = "Không tải được thống kê.";
  }
});
</script>

<style scoped>
.top-stories { margin-top: 24px; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px; text-align: left; border-bottom: 1px solid rgba(160, 120, 180, .3); }
</style>
