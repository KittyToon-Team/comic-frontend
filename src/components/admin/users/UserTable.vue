<template>
  <div class="table-responsive">
    <table>
      <thead>
        <tr>
          <th style="width: 60px">ID</th>
          <th>Tài khoản</th>
          <th>Tên hiển thị</th>
          <th>Email</th>
          <th style="width: 130px">Ngày tạo</th>
          <th style="width: 110px; text-align: center">Point</th>
          <th style="width: 120px; text-align: center">Trạng thái</th>
          <th style="width: 220px; text-align: center">Hành động</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td class="font-bold">{{ u.id }}</td>
          <td class="font-semibold text-main">{{ u.username }}</td>
          <td>{{ u.displayName || "—" }}</td>
          <td>{{ u.email }}</td>
          <td>{{ formatDate(u.createdAt) }}</td>
          <td style="text-align: center">
            <span v-if="u.role !== 'ADMIN' && u.role !== 'ROLE_ADMIN'" class="badge badge-points"><ClassicIcon name="coin" size="sm" /> {{ (u.points ?? 0).toLocaleString("vi-VN") }}</span><span v-else class="admin-no-points">Không áp dụng</span>
          </td>
          <td style="text-align: center">
            <span class="badge" :class="u.isLocked ? 'badge-locked' : 'badge-active'">
               {{ u.isLocked ? 'Bị khóa' : 'Hoạt động' }}
            </span>
          </td>
          <td style="text-align: center">
            <div class="action-group">
              <button class="btn-action" title="Xem chi tiết" aria-label="Xem chi tiết" @click="$emit('view', u)"><ClassicIcon name="eye" size="sm" /> Xem</button>
              <button v-if="u.role !== 'ADMIN' && u.role !== 'ROLE_ADMIN'" class="btn-action points" @click="$emit('adjust-points', u)">
                <ClassicIcon name="coin" size="sm" /> Point
              </button>
              <button v-if="u.username !== 'admin'" class="btn-action" :class="u.isLocked ? 'unlock' : 'lock'" @click="$emit('toggle-lock', u)" :disabled="lockingId === u.id">
                  <ClassicIcon :name="u.isLocked ? 'unlock' : 'lock'" size="sm" /> {{ u.isLocked ? "Mở" : "Khóa" }}
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="users.length === 0">
          <td colspan="8" class="empty-state">
            <div class="empty-icon"><ClassicIcon name="user" size="xl" /></div>
            <p>Không tìm thấy tài khoản nào khớp với tìm kiếm hiện tại.</p>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  users: { type: Array, required: true },
  lockingId: { type: [Number, String, null], default: null },
});
defineEmits(["toggle-lock", "adjust-points", "view"]);

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("vi-VN");
}
</script>

<style scoped>
.table-responsive { width:100%; overflow-x:auto; background:var(--admin-panel,#fff); border:1px solid var(--admin-border,#e5e1e9); border-radius:5px; box-shadow:0 2px 8px rgba(35,29,44,.035); }
table { width:100%; min-width:1050px; border-collapse:collapse; table-layout:auto; }
th { padding:13px 14px; background:var(--admin-table-head,#f2eff5); color:var(--admin-muted,#655e6e); border-bottom:1px solid var(--admin-border,#e5e1e9); font-size:11px; font-weight:750; letter-spacing:.35px; text-align:left; white-space:nowrap; }
td { padding:14px; border-bottom:1px solid var(--admin-line,#eeebf1); color:var(--admin-text,#302b38); font-size:12px; line-height:1.45; text-align:left; vertical-align:middle; }
tbody tr:last-child td { border-bottom:0; }
tbody tr:hover td { background:var(--admin-row-hover,#faf9fb); }
.font-bold { font-weight:700; font-variant-numeric:tabular-nums; }
.font-semibold { font-weight:650; }
.text-main { color:var(--admin-accent,#796895); }
.empty-state { padding:42px 20px !important; color:var(--admin-muted,#777180); text-align:center !important; }
.empty-icon { margin-bottom:8px; color:var(--admin-accent,#796895); font-size:28px; }
.empty-state p { margin:0; }
.badge { display:inline-flex; align-items:center; justify-content:center; min-height:24px; padding:3px 8px; border:1px solid transparent; border-radius:3px; font-size:11px; font-weight:650; white-space:nowrap; }
.badge-active { background:#edf5ef; color:#397c5b; border-color:#d5e8da; }
.badge-locked { background:#f8eeee; color:#a94e5b; border-color:#ecd5d8; }
.admin-no-points { color:var(--admin-muted,#898391); font-size:11px; font-style:normal; }
.badge-points { background:var(--admin-soft,#f1edf6); color:var(--admin-accent,#66547f); border-color:var(--admin-border,#e5e1e9); font-variant-numeric:tabular-nums; }
.action-group { display:flex; flex-wrap:nowrap; align-items:center; justify-content:flex-start; gap:6px; white-space:nowrap; }
.btn-action { display:inline-flex; align-items:center; justify-content:center; gap:5px; min-height:30px; padding:5px 9px; border:1px solid var(--admin-border,#ddd8e2); border-radius:3px; background:var(--admin-panel,#fff); color:var(--admin-text,#514a5d); font-size:11px; line-height:1; font-weight:650; white-space:nowrap; cursor:pointer; transition:background .15s,border-color .15s,color .15s; }
.btn-action:hover:not(:disabled) { background:var(--admin-soft,#f3f0f6); border-color:#c9bfd5; color:var(--admin-accent,#66547f); }
.btn-action:disabled { opacity:.5; cursor:not-allowed; }
.btn-action.points { background:var(--admin-soft,#f3f0f6); color:var(--admin-accent,#66547f); border-color:var(--admin-border,#e5e1e9); }
.btn-action.points:hover:not(:disabled) { background:#eae4f1; }
.btn-action.lock { background:#fff; color:#a94e5b; border-color:#ead5d8; }
.btn-action.lock:hover:not(:disabled) { background:#f8eeee; }
.btn-action.unlock { background:#fff; color:#397c5b; border-color:#d5e8da; }
.btn-action.unlock:hover:not(:disabled) { background:#edf5ef; }
@media (max-width:760px) { th,td { padding:11px 10px; } }
</style>