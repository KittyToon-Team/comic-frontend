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
            Hủy
          </button>
          <button type="button" class="btn-save" @click="handleAdjustPoints" :disabled="adjustingPoints || !adjustForm.amount">
            {{ adjustingPoints ? "Đang xử lý..." : "Xác nhận" }}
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
.page-shell {
  padding: 32px;
  background: #fffdfa;
  min-height: 100%;
  text-align: left;
}

.header-section {
  margin-bottom: 28px;
  border-bottom: 2px dashed #fcd3e7;
  padding-bottom: 20px;
}

.title-block h2 {
  margin: 0;
  color: #a21caf;
  font-size: 28px;
  font-weight: 700;
}

.title-block .subtitle {
  margin: 6px 0 0 0;
  color: #933f83;
  font-size: 14px;
}

.toast {
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 16px;
  border: 1px solid transparent;
}
.toast.success {
  background: #f0fdf4;
  color: #16a34a;
  border-color: #bbf7d0;
}
.toast.error {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.status-message {
  padding: 20px;
  border-radius: 12px;
  font-size: 14px;
}
.status-message.error {
  background: #fef2f2;
  color: #b91c1c;
}
.status-message.loading {
  color: #db2777;
  display: flex;
  align-items: center;
  gap: 10px;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(219, 39, 119, 0.25);
  border-top-color: #db2777;
  border-radius: 50%;
  display: inline-block;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(51, 18, 31, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.modal-card {
  background: #ffffff;
  border-radius: 18px;
  padding: 24px;
  width: 100%;
  max-width: 420px;
  border: 1px solid #f5c6dc;
  box-shadow: 0 20px 40px rgba(162, 28, 175, 0.16);
}

.modal-card h3 {
  margin: 0 0 8px;
  color: #a21caf;
  font-size: 20px;
}

.modal-subtitle {
  margin: 0 0 18px;
  font-size: 14px;
  color: #4c1d32;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.modal-field label {
  font-size: 13px;
  font-weight: 700;
  color: #9f1239;
}

.modal-field input {
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #f5c6dc;
  background: #fff5fb;
  font-size: 14px;
  color: #33121f;
  outline: none;
}

.modal-field input:focus {
  border-color: #d946ef;
  background: #fff;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-cancel,
.btn-save {
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  border: none;
}

.btn-cancel {
  background: #fff1f2;
  color: #9d174d;
  border: 1px solid #fbcfe8;
}

.btn-save {
  background: linear-gradient(135deg, #d946ef 0%, #f472b6 100%);
  color: #fff;
}

.btn-save:disabled,
.btn-cancel:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
