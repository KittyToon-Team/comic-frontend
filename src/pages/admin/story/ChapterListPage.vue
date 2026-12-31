<template>
  <section class="chapter-page">
    <header class="page-heading">
      <div>
        <router-link :to="{ name: 'AdminStoryList' }" class="back-link"><ClassicIcon name="arrow-left" size="sm" /> Danh sách truyện</router-link>
        <p class="eyebrow">QUẢN LÝ NỘI DUNG</p>
        <h1>Danh sách chương</h1>
        <p class="subtitle">Theo dõi chương, quyền đọc và giá mở khóa bằng point.</p>
      </div>
      <router-link :to="{ name: 'AdminChapterNew', params: { storyId }, query: { nextChapter } }" class="primary-btn"><ClassicIcon name="plus" size="sm" /> Thêm chương mới
      </router-link>
    </header>

    <div class="stats-grid">
      <article class="stat-card"><span class="stat-icon violet">▤</span><div><small>Tổng số chương</small><strong>{{ chapters.length }}</strong></div></article>
      <article class="stat-card"><span class="stat-icon green">◎</span><div><small>Chương miễn phí</small><strong>{{ freeCount }}</strong></div></article>
      <article class="stat-card"><span class="stat-icon pink">◆</span><div><small>Chương trả point</small><strong>{{ paidCount }}</strong></div></article>
      <article class="stat-card"><span class="stat-icon blue">◉</span><div><small>Tổng lượt xem</small><strong>{{ totalViews.toLocaleString("vi-VN") }}</strong></div></article>
    </div>

    <div class="toolbar">
      <label class="search-box">
        <span><ClassicIcon name="search" /></span>
        <input v-model.trim="keyword" type="search" placeholder="Tìm theo số chương hoặc tiêu đề..." />
      </label>
      <button class="secondary-btn" type="button" :disabled="loading" @click="fetchChapters"><ClassicIcon name="refresh" size="sm" /> Làm mới</button>
    </div>

    <div v-if="loading" class="state-card"><span class="spinner"></span><strong>Đang tải danh sách chương...</strong></div>
    <div v-else-if="errorMessage" class="state-card error-state">
      <span class="state-icon">!</span>
      <strong>Không tải được danh sách chương</strong>
      <p>{{ errorMessage }}</p>
      <button class="secondary-btn" type="button" @click="fetchChapters"><ClassicIcon name="refresh" size="sm" /> Thử lại</button>
    </div>
    <div v-else-if="filteredChapters.length === 0" class="state-card empty-state">
      <span class="state-icon">▤</span>
      <strong>{{ keyword ? "Không tìm thấy chương phù hợp" : "Truyện chưa có chương nào" }}</strong>
      <p>{{ keyword ? "Thử thay đổi từ khóa tìm kiếm." : "Tạo chương đầu tiên để bắt đầu đăng nội dung." }}</p>
      <router-link v-if="!keyword" :to="{ name: 'AdminChapterNew', params: { storyId }, query: { nextChapter: 1 } }" class="primary-btn"><ClassicIcon name="plus" size="sm" /> Tạo chương đầu tiên</router-link>
    </div>
    <div v-else class="table-card">
      <div class="table-heading"><div><strong>Nội dung truyện</strong><span>{{ filteredChapters.length }} chương</span></div><span class="sort-note">Mới nhất trước</span></div>
      <div class="table-scroll">
        <table>
          <thead><tr><th>CHƯƠNG</th><th>TIÊU ĐỀ</th><th>QUYỀN ĐỌC</th><th>GIÁ MỞ KHÓA</th><th>LƯỢT XEM</th><th class="actions-head">THAO TÁC</th></tr></thead>
          <tbody>
            <tr v-for="item in filteredChapters" :key="item.id">
              <td><strong class="chapter-number">Chương {{ formatChapter(item.chapterNumber) }}</strong></td>
              <td><span class="chapter-title">{{ item.title || "Chưa đặt tiêu đề" }}</span><small class="chapter-id">Mã chương #{{ item.id }}</small></td>
              <td><span class="access-badge" :class="accessClass(item)">{{ accessLabel(item) }}</span></td>
              <td><strong v-if="Number(item.price) > 0" class="price-value">{{ Number(item.price).toLocaleString("vi-VN") }} pt</strong><span v-else class="free-value">Miễn phí</span></td>
              <td class="views">{{ Number(item.viewCount || 0).toLocaleString("vi-VN") }}</td>
              <td><div class="row-actions">
                <router-link :to="{ name: 'AdminChapterEdit', params: { storyId, id: item.id } }" class="icon-btn edit-btn" title="Sửa chương"><ClassicIcon name="edit" size="sm" /></router-link>
                <button class="icon-btn delete-btn" type="button" title="Xóa chương" :disabled="deletingId === item.id" @click="handleDelete(item)"><ClassicIcon :name="deletingId === item.id ? 'refresh' : 'trash'" size="sm" /></button>
              </div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { getChaptersByStory, deleteChapter } from "../../../api/chapterApi";

const props = defineProps({ storyId: { type: [String, Number], required: true } });
const storyId = computed(() => Number(props.storyId));
const chapters = ref([]);
const loading = ref(false);
const errorMessage = ref("");
const keyword = ref("");
const deletingId = ref(null);

const nextChapter = computed(() => {
  const highest = chapters.value.reduce((max, item) => Math.max(max, Number(item.chapterNumber) || 0), 0);
  return highest + 1;
});
const freeCount = computed(() => chapters.value.filter(item => Number(item.price || 0) <= 0 && Number(item.accessType || 0) !== 1).length);
const paidCount = computed(() => chapters.value.filter(item => Number(item.price || 0) > 0).length);
const totalViews = computed(() => chapters.value.reduce((sum, item) => sum + Number(item.viewCount || 0), 0));
const filteredChapters = computed(() => {
  const q = keyword.value.toLocaleLowerCase("vi");
  return [...chapters.value]
    .sort((a, b) => Number(b.chapterNumber) - Number(a.chapterNumber))
    .filter(item => !q || String(item.chapterNumber).includes(q) || String(item.title || "").toLocaleLowerCase("vi").includes(q));
});

function formatChapter(value) {
  return Number(value).toLocaleString("vi-VN", { maximumFractionDigits: 2 });
}
function accessLabel(item) {
  if (Number(item.price || 0) > 0 || Number(item.accessType) === 2) return "Trả point";
  return Number(item.accessType) === 1 ? "Cần đăng nhập" : "Công khai";
}
function accessClass(item) {
  if (Number(item.price || 0) > 0 || Number(item.accessType) === 2) return "paid";
  return Number(item.accessType) === 1 ? "private" : "public";
}
function errorText(err) {
  const status = err.response?.status;
  const data = err.response?.data;
  const serverMessage = typeof data === "string" ? data : data?.message || data?.error || data?.detail;
  if (status === 401) return "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.";
  if (status === 403) return "Tài khoản hiện tại không có quyền quản lý chương (HTTP 403).";
  if (status === 404) return "Không tìm thấy truyện hoặc API danh sách chương (HTTP 404).";
  if (status >= 500) return serverMessage || "Backend gặp lỗi khi truy vấn dữ liệu chương. Hãy xem log Spring Boot để biết lỗi SQL cụ thể.";
  if (!err.response) return "Không nhận được phản hồi từ backend. Kiểm tra Spring Boot và proxy Vite.";
  return serverMessage || `Không tải được chương (HTTP ${status || "không rõ"}).`;
}
async function fetchChapters() {
  loading.value = true;
  errorMessage.value = "";
  try {
    const res = await getChaptersByStory(storyId.value);
    if (!Array.isArray(res.data)) throw new Error("API không trả về danh sách chương dạng mảng.");
    chapters.value = res.data;
  } catch (err) {
    console.error("GET admin chapters failed:", err);
    errorMessage.value = errorText(err);
  } finally {
    loading.value = false;
  }
}
async function handleDelete(item) {
  if (!window.confirm(`Xóa Chương ${formatChapter(item.chapterNumber)}? Thao tác này không thể hoàn tác.`)) return;
  deletingId.value = item.id;
  try {
    await deleteChapter(item.id);
    chapters.value = chapters.value.filter(chapter => chapter.id !== item.id);
  } catch (err) {
    const message = err.response?.data?.message || "Không thể xóa chương. Nếu chương đã có người mở khóa, hệ thống sẽ giữ lại để bảo toàn lịch sử giao dịch.";
    window.alert(message);
  } finally {
    deletingId.value = null;
  }
}
onMounted(fetchChapters);
</script>

<style scoped>
.chapter-page{min-height:100%;padding:clamp(20px,3vw,38px);background:#f8f7fc;color:#242039;text-align:left}
.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding-bottom:24px;border-bottom:1px solid #e9e5f2}
.back-link{display:inline-block;color:#8b5cf6;text-decoration:none;font-size:13px;font-weight:700;margin-bottom:18px}
.eyebrow{margin:0 0 7px;color:#9b8caf;font-size:10px;font-weight:800;letter-spacing:1.6px}
.page-heading h1{margin:0;color:#2c2140;font-size:clamp(25px,3vw,32px);font-weight:800;letter-spacing:-.7px}
.subtitle{margin:8px 0 0;color:#82798f;font-size:14px}
.primary-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 18px;border:0;border-radius:12px;background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;text-decoration:none;font-weight:750;font-size:13px;box-shadow:0 8px 20px #9b5de526;transition:transform .18s,box-shadow .18s}
.primary-btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px #9b5de53a}
.stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:22px 0}
.stat-card{display:flex;align-items:center;gap:13px;padding:17px;background:#fff;border:1px solid #eeeaf5;border-radius:16px;box-shadow:0 5px 18px #38245b08}
.stat-icon{width:42px;height:42px;display:grid;place-items:center;border-radius:13px;font-size:20px;font-weight:800}
.stat-icon.violet{background:#f1eaff;color:#8051df}.stat-icon.green{background:#e8f8ef;color:#21965a}.stat-icon.pink{background:#ffedf6;color:#dc4f9a}.stat-icon.blue{background:#eaf3ff;color:#4385d8}
.stat-card small{display:block;color:#92899f;font-size:11px;margin-bottom:4px}.stat-card strong{color:#302641;font-size:22px;font-weight:800}
.toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:22px 0 14px}
.search-box{display:flex;align-items:center;gap:10px;width:min(440px,100%);padding:0 14px;background:#fff;border:1px solid #e9e4f1;border-radius:12px;color:#a49ab3}
.search-box span{font-size:23px}.search-box input{width:100%;height:44px;border:0;outline:0;background:transparent;color:#302641;font:inherit;font-size:13px}
.secondary-btn{padding:10px 15px;border:1px solid #e6e0ef;border-radius:11px;background:#fff;color:#6d5b86;font-size:12px;font-weight:750;cursor:pointer}.secondary-btn:hover{border-color:#bda5f1;color:#8051df}.secondary-btn:disabled{opacity:.6;cursor:wait}
.table-card{overflow:hidden;background:#fff;border:1px solid #ebe7f2;border-radius:17px;box-shadow:0 8px 25px #38245b08}
.table-heading{display:flex;justify-content:space-between;align-items:center;padding:18px 21px;border-bottom:1px solid #f0edf5}.table-heading strong{color:#342a45;font-size:14px}.table-heading span{margin-left:10px;color:#9a91a6;font-size:12px}.table-heading .sort-note{margin:0}
.table-scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:760px}thead{background:#faf9fc}th{padding:13px 17px;text-align:left;color:#958ba4;font-size:10px;letter-spacing:.7px;font-weight:800;border-bottom:1px solid #eeeaf4}td{padding:15px 17px;border-bottom:1px solid #f2eff6;color:#51465f;font-size:13px}tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:#fcfbfe}
.chapter-number{color:#7c4bd6;font-size:13px}.chapter-title{display:block;color:#332a42;font-weight:700}.chapter-id{display:block;margin-top:4px;color:#a59cad;font-size:10px}
.access-badge{display:inline-flex;padding:6px 10px;border-radius:999px;font-size:11px;font-weight:750}.access-badge.public{background:#eaf8ef;color:#26834d}.access-badge.private{background:#fff4df;color:#aa741e}.access-badge.paid{background:#f3eaff;color:#8b50d6}
.price-value{color:#8b50d6}.free-value{color:#8e8798}.views{color:#746b82;font-variant-numeric:tabular-nums}.actions-head{text-align:center}.row-actions{display:flex;justify-content:center;gap:8px}.icon-btn{width:32px;height:32px;display:grid;place-items:center;border:1px solid transparent;border-radius:9px;font-size:17px;cursor:pointer}.edit-btn{background:#f1eaff;color:#8051df;text-decoration:none}.delete-btn{background:#fff0f1;color:#d34c66}.icon-btn:disabled{opacity:.5;cursor:wait}
.state-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:230px;padding:30px;background:#fff;border:1px solid #eeeaf5;border-radius:17px;text-align:center;color:#4a4059}.state-card p{max-width:560px;margin:0;color:#8d8499;font-size:13px;line-height:1.6}.state-icon{width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:#f3eaff;color:#8b50d6;font-size:21px;font-weight:800}.error-state .state-icon{background:#fff0f1;color:#cf465f}.error-state p{color:#b24e60}.empty-state .primary-btn{margin-top:6px}.spinner{width:20px;height:20px;border:2px solid #e9ddff;border-top-color:#8b5cf6;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:900px){.stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.chapter-page{padding:18px 14px}.page-heading{align-items:flex-start;flex-direction:column}.page-heading .primary-btn{width:100%}.stats-grid{gap:9px}.stat-card{padding:12px;gap:9px}.stat-icon{width:36px;height:36px}.stat-card strong{font-size:19px}.toolbar{align-items:stretch;flex-direction:column}.search-box{width:auto}}

/* Theme-aware chapter list: avoid mixed light panels and dark controls. */
:global(html[data-theme="dark"] .chapter-page) { background:#1d1a26 !important; color:#e9e3f0 !important; }
:global(html[data-theme="dark"] .page-heading) { border-bottom-color:#40394e !important; }
:global(html[data-theme="dark"] .page-heading h1) { color:#eee8f5 !important; }
:global(html[data-theme="dark"] .eyebrow),
:global(html[data-theme="dark"] .subtitle) { color:#b8aec6 !important; }
:global(html[data-theme="dark"] .stat-card),
:global(html[data-theme="dark"] .table-card),
:global(html[data-theme="dark"] .state-card) { background:#282333 !important; border-color:#40394e !important; color:#e9e3f0 !important; box-shadow:none !important; }
:global(html[data-theme="dark"] .stat-card small),
:global(html[data-theme="dark"] .table-heading span),
:global(html[data-theme="dark"] .state-card p) { color:#b8aec6 !important; }
:global(html[data-theme="dark"] .stat-card strong),
:global(html[data-theme="dark"] .table-heading strong),
:global(html[data-theme="dark"] .chapter-title) { color:#eee8f5 !important; }
:global(html[data-theme="dark"] .search-box) { background:#332d40 !important; border-color:#514762 !important; color:#b8aec6 !important; }
:global(html[data-theme="dark"] .search-box input) { background:transparent !important; color:#f0ebf6 !important; }
:global(html[data-theme="dark"] .search-box input::placeholder) { color:#a99eb8 !important; }
:global(html[data-theme="dark"] .secondary-btn) { background:#332d40 !important; border-color:#514762 !important; color:#e5dcef !important; }
:global(html[data-theme="dark"] .table-heading) { border-bottom-color:#40394e !important; }
:global(html[data-theme="dark"] .table-card table thead) { background:#383047 !important; }
:global(html[data-theme="dark"] .table-card table th) { background:#383047 !important; color:#d8cce8 !important; border-bottom-color:#514762 !important; }
:global(html[data-theme="dark"] .table-card table td) { background:#282333 !important; color:#e9e3f0 !important; border-bottom-color:#40394e !important; }
:global(html[data-theme="dark"] .table-card table tbody tr:hover td) { background:#332d40 !important; }
:global(html[data-theme="dark"] .chapter-id) { color:#b8aec6 !important; }
:global(html[data-theme="dark"] .access-badge.public) { background:#20392f !important; color:#a9e2c0 !important; }
:global(html[data-theme="dark"] .access-badge.private) { background:#443824 !important; color:#f0d29a !important; }
:global(html[data-theme="dark"] .access-badge.paid) { background:#3a2d4c !important; color:#d7c1fa !important; }
:global(html[data-theme="dark"] .edit-btn) { background:#3a2d4c !important; color:#d7c1fa !important; }
:global(html[data-theme="dark"] .delete-btn) { background:#422832 !important; color:#ffc1ca !important; }
:global(html[data-theme="dark"] .state-icon) { background:#3a2d4c !important; color:#d7c1fa !important; }

</style>
