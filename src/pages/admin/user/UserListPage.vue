<template>
  <div class="page-shell">
    <div class="header-section">
      <div class="title-block">
        <h2>Quản lý Tài khoản</h2>
        <p class="subtitle">
          Tìm kiếm, xem thông tin và phân quyền tài khoản khách hàng trong hệ thống.
        </p>
      </div>
    </div>

    <UserSearchBar v-model="keyword" />

    <transition name="fade">
      <div v-if="toast" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>

    <div v-if="loading" class="status-message loading">
      <span class="spinner"></span> Đang tải danh sách tài khoản...
    </div>
    <div v-else-if="errorMessage" class="status-message error">
      <ClassicIcon name="alert" /> {{ errorMessage }}
    </div>
    <UserTable
      v-else
      :users="users"
      :updating-id="updatingId"
      :locking-id="lockingId"
      @toggle-role="handleToggleRole"
      @toggle-lock="handleToggleLock"
      @adjust-points="openPointsModal"
      @view="(u) => (viewingId = u.id)"
    />
    <UserDetailModal v-if="viewingId" :user-id="viewingId" @close="viewingId = null" />

    <!-- Adjust Points Modal -->
    <div v-if="pointsModalUser" class="modal-overlay" @click.self="closePointsModal">
      <div class="modal-card">
        <h3><ClassicIcon name="coin" /> Điều chỉnh Point</h3>
        <p class="modal-subtitle">
          Tài khoản: <strong>{{ pointsModalUser.username }}</strong>
          (Hiện có: <strong>{{ (pointsModalUser.points ?? 0).toLocaleString("vi-VN") }} point</strong>)
        </p>

        <div class="modal-field">
          <label for="adjustAmount">Số point (+ để cộng, - để trừ)</label>
          <input
            id="adjustAmount"
            v-model.number="adjustForm.amount"
            type="number"
            step="1"
            placeholder="Ví dụ: 50 hoặc -20"
          />
        </div>

        <div class="modal-field">
          <label for="adjustNote">Ghi chú (tùy chọn)</label>
          <input
            id="adjustNote"
            v-model="adjustForm.note"
            type="text"
            placeholder="VD: Thưởng sự kiện, hoàn point..."
          />
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-cancel" @click="closePointsModal" :disabled="adjustingPoints">
            <ClassicIcon name="close" size="sm" /> Hủy
          </button>
          <button type="button" class="btn-save" @click="handleAdjustPoints" :disabled="adjustingPoints || !adjustForm.amount">
            <ClassicIcon :name="adjustingPoints ? 'refresh' : 'check'" size="sm" /> {{ adjustingPoints ? "Đang xử lý..." : "Xác nhận" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import UserSearchBar from "../../../components/admin/users/UserSearchBar.vue";
import UserTable from "../../../components/admin/users/UserTable.vue";
import { getUsers, updateUserRole, adjustUserPoints } from "../../../api/userApi";
import api from "../../../api/axios";
import UserDetailModal from "../../../components/admin/users/UserDetailModal.vue";

const users = ref([]);
const viewingId = ref(null);
const keyword = ref("");
const loading = ref(false);
const errorMessage = ref("");
const updatingId = ref(null);
const lockingId = ref(null);
const pointsModalUser = ref(null);
const adjustingPoints = ref(false);
const adjustForm = ref({ amount: 10, note: "" });
const toast = ref(null);
let debounceTimer = null;
let toastTimer = null;

async function fetchUsers() {
  loading.value = true;
  errorMessage.value = "";
  try {
    const res = await getUsers(keyword.value);
    users.value = res.data;
  } catch (err) {
    errorMessage.value =
      err.response?.data?.message || "Không thể tải được danh sách tài khoản từ hệ thống.";
  } finally {
    loading.value = false;
  }
}

function onSearch() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fetchUsers, 300);
}

function showToast(type, message) {
  toast.value = { type, message };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = null), 3000);
}

async function handleToggleRole(user) {
  if (user.username === "admin") return;
  const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
  updatingId.value = user.id;
  try {
    const res = await updateUserRole(user.id, nextRole);
    const updated = res.data;
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) users.value[idx] = updated;
    showToast(
      "success",
      nextRole === "ADMIN"
        ? `Đã nâng "${user.displayName || user.username}" lên Admin`
        : `Đã hạ "${user.displayName || user.username}" xuống User`
    );
  } catch (err) {
    showToast("error", err.response?.data?.message || "Không thể cập nhật vai trò tài khoản.");
  } finally {
    updatingId.value = null;
  }
}

async function handleToggleLock(user) {
  if (user.username === "admin") return;
  const confirmMsg = user.isLocked 
    ? `Xác nhận MỞ KHÓA tài khoản "${user.displayName || user.username}"?` 
    : `Xác nhận KHÓA tài khoản "${user.displayName || user.username}"? Người dùng này sẽ bị đăng xuất ngay lập tức và không thể truy cập lại.`;
    
  if (!confirm(confirmMsg)) return;
  
  lockingId.value = user.id;
  try {
    const res = await api.put(`/admin/users/${user.id}/toggle-lock`);
    const isLocked = res.data.isLocked;
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) users.value[idx].isLocked = isLocked;
    
    showToast("success", res.data.message);
  } catch (err) {
    showToast("error", err.response?.data?.message || "Không thể thực hiện thao tác này.");
  } finally {
    lockingId.value = null;
  }
}

function openPointsModal(user) {
  pointsModalUser.value = user;
  adjustForm.value = { amount: 10, note: "" };
}

function closePointsModal() {
  pointsModalUser.value = null;
}

async function handleAdjustPoints() {
  const user = pointsModalUser.value;
  if (!user) return;
  const amount = Math.trunc(Number(adjustForm.value.amount));
  if (!amount) {
    showToast("error", "Số point điều chỉnh phải khác 0.");
    return;
  }

  adjustingPoints.value = true;
  try {
    const res = await adjustUserPoints(user.id, amount, adjustForm.value.note);
    const idx = users.value.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users.value[idx].points = res.data.points;
    }
    showToast("success", res.data.message || "Cập nhật point thành công!");
    closePointsModal();
  } catch (err) {
    showToast("error", err.response?.data?.message || "Không thể điều chỉnh point.");
  } finally {
    adjustingPoints.value = false;
  }
}

watch(keyword, onSearch);
onMounted(fetchUsers);
</script>

<style scoped>
.page-shell { min-height:100%; padding:30px 32px 40px; background:var(--admin-page,#f5f4f7); color:var(--admin-text,#302b38); text-align:left; }
.header-section { margin:0 0 24px; padding:0 0 18px; border-bottom:1px solid var(--admin-border,#e5e1e9); }
.title-block h2 { margin:0; color:var(--admin-text,#302b38); font-size:25px; line-height:1.3; font-weight:720; letter-spacing:-.35px; }
.title-block .subtitle { margin:6px 0 0; color:var(--admin-muted,#777180); font-size:13px; line-height:1.55; }
.toast { display:flex; align-items:center; margin:0 0 16px; padding:11px 14px; border:1px solid transparent; border-radius:4px; font-size:13px; font-weight:600; }
.toast.success { background:#edf5ef; color:#397c5b; border-color:#d5e8da; }
.toast.error { background:#f8eeee; color:#a94e5b; border-color:#ecd5d8; }
.fade-enter-active,.fade-leave-active { transition:opacity .18s ease; }
.fade-enter-from,.fade-leave-to { opacity:0; }
.status-message { display:flex; align-items:center; gap:10px; padding:18px; border:1px solid var(--admin-border,#e5e1e9); border-radius:4px; background:var(--admin-panel,#fff); color:var(--admin-muted,#777180); font-size:13px; }
.status-message.error { background:#f8eeee; color:#a94e5b; border-color:#ecd5d8; }
.spinner { width:15px; height:15px; border:2px solid #ddd6e7; border-top-color:#796895; border-radius:50%; display:inline-block; animation:spin .8s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
.modal-overlay { position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center; padding:16px; background:rgba(24,20,30,.58); }
.modal-card { width:min(100%,440px); padding:24px; background:var(--admin-panel,#fff); color:var(--admin-text,#302b38); border:1px solid var(--admin-border,#e5e1e9); border-radius:6px; box-shadow:0 18px 50px rgba(0,0,0,.18); }
.modal-card h3 { display:flex; align-items:center; gap:9px; margin:0 0 8px; color:var(--admin-text,#302b38); font-size:19px; }
.modal-subtitle { margin:0 0 20px; color:var(--admin-muted,#777180); font-size:13px; line-height:1.6; }
.modal-subtitle strong { color:var(--admin-text,#302b38); }
.modal-field { display:flex; flex-direction:column; gap:7px; margin-bottom:15px; }
.modal-field label { color:var(--admin-muted,#625c6b); font-size:12px; font-weight:650; }
.modal-field input { width:100%; box-sizing:border-box; padding:10px 12px; border:1px solid var(--admin-border,#dcd7e3); border-radius:4px; background:var(--admin-input,#fff); color:var(--admin-text,#302b38); font-size:13px; outline:none; }
.modal-field input:focus { border-color:#8875ad; box-shadow:0 0 0 2px rgba(136,117,173,.12); }
.modal-actions { display:flex; justify-content:flex-end; gap:8px; margin-top:22px; }
.btn-cancel,.btn-save { min-height:36px; padding:8px 15px; border:1px solid var(--admin-border,#e5e1e9); border-radius:4px; font-size:13px; font-weight:650; cursor:pointer; }
.btn-cancel { background:var(--admin-panel,#fff); color:var(--admin-text,#302b38); }
.btn-save { background:#796895; color:#fff; border-color:#796895; }
.btn-save:hover:not(:disabled) { background:#66547f; }
.btn-save:disabled,.btn-cancel:disabled { opacity:.55; cursor:not-allowed; }
@media (max-width:760px) { .page-shell { padding:20px 14px 28px; } .title-block h2 { font-size:21px; } .modal-card { padding:20px; } }
</style>