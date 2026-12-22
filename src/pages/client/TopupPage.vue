<template>
  <div class="topup-page-wrapper">
    <ClientHeader />

    <main class="topup-page">
      <div class="container">
        <div class="topup-header">
          <div>
            <h1>💎 Nạp Point Đọc Truyện</h1>
            <p class="subtitle">
              Chọn gói nạp phù hợp để mở khóa vĩnh viễn các chương truyện yêu thích.
            </p>
          </div>
          <div class="balance-card">
            <span class="balance-label">Số dư hiện tại</span>
            <strong class="balance-value">
              {{ walletStore.points.toLocaleString("vi-VN") }} <span>point</span>
            </strong>
          </div>
        </div>

        <div class="mock-notice">
          <span>ℹ️</span>
          <span>
            Hệ thống đang sử dụng <strong>cổng thanh toán giả lập (MOCK)</strong> phục vụ phát triển.
            Sau khi tạo đơn, bạn nhấn xác nhận để mô phỏng cổng thanh toán gửi callback cộng point.
          </span>
        </div>

        <div v-if="statusMessage" class="alert-box" :class="statusType">
          {{ statusMessage }}
        </div>
        <div v-if="pendingOrder?.status === 'PAID' && returnToChapter" class="return-banner">
          <div><strong>Point đã được cộng vào ví!</strong><small>Bạn có thể quay lại chương vừa chọn để tiếp tục đọc.</small></div>
          <button type="button" @click="router.push(returnToChapter)">Quay lại chương →</button>
        </div>

        <!-- Step 1: Select Package -->
        <section class="section-card">
          <h2>1. Chọn gói nạp point</h2>

          <div v-if="loadingPackages" class="loading-box">Đang tải danh sách gói nạp...</div>

          <div v-else class="packages-grid">
            <button
              v-for="pkg in packages"
              :key="pkg.id"
              type="button"
              class="package-card"
              :class="{ selected: selectedPackageId === pkg.id }"
              @click="selectPackage(pkg.id)"
            >
              <span v-if="pkg.bonusPercent > 0" class="bonus-badge">
                +{{ pkg.bonusPercent }}% thưởng
              </span>
              <div class="pkg-name">{{ pkg.name }}</div>
              <div class="pkg-points">
                💎 {{ pkg.points.toLocaleString("vi-VN") }} <span>point</span>
              </div>
              <div class="pkg-price">
                {{ pkg.amountVnd.toLocaleString("vi-VN") }} đ
              </div>
            </button>
          </div>

          <div class="action-row">
            <button
              type="button"
              class="btn-primary"
              :disabled="!selectedPackageId || creatingOrder"
              @click="handleCreateOrder"
            >
              {{ creatingOrder ? "Đang tạo đơn..." : "Tạo đơn nạp" }}
            </button>
          </div>
        </section>

        <!-- Step 2: Pending Mock Order Confirmation -->
        <section v-if="pendingOrder" class="section-card order-card">
          <h2>2. Xác nhận thanh toán đơn #{{ pendingOrder.orderId }}</h2>
          <div class="order-summary">
            <div class="summary-row">
              <span>Mã đơn hàng</span>
              <strong>#{{ pendingOrder.orderId }}</strong>
            </div>
            <div class="summary-row">
              <span>Số tiền</span>
              <strong>{{ pendingOrder.amountVnd.toLocaleString("vi-VN") }} đ</strong>
            </div>
            <div class="summary-row">
              <span>Số point nhận được</span>
              <strong class="text-accent">+{{ pendingOrder.points.toLocaleString("vi-VN") }} point</strong>
            </div>
            <div class="summary-row">
              <span>Trạng thái</span>
              <span class="status-pill" :class="pendingOrder.status.toLowerCase()">
                {{ pendingOrder.status }}
              </span>
            </div>
            <div class="summary-row">
              <span>Cổng thanh toán</span>
              <span>{{ pendingOrder.provider }}</span>
            </div>
          </div>

          <div class="order-actions">
            <button
              type="button"
              class="btn-confirm"
              :disabled="confirming || pendingOrder.status === 'PAID'"
              @click="handleMockConfirm"
            >
              {{
                confirming
                  ? "Đang xác nhận..."
                  : pendingOrder.status === "PAID"
                    ? "Đã thanh toán"
                    : "Xác nhận thanh toán thành công (Giả lập)"
              }}
            </button>
            <button
              type="button"
              class="btn-secondary"
              :disabled="confirming"
              @click="goToHistory"
            >
              Xem lịch sử giao dịch
            </button>
          </div>
        </section>
      </div>
    </main>

    <ClientFooter />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import ClientHeader from "../../components/client/ClientHeader.vue";
import ClientFooter from "../../components/client/ClientFooter.vue";
import { useWalletStore } from "../../stores/wallet";
import {
  getTopupPackages,
  createTopupOrder,
  confirmMockTopup,
} from "../../api/walletApi";

const router = useRouter();
const route = useRoute();
const returnToChapter = typeof route.query.returnTo === "string" && route.query.returnTo.startsWith("/doc/")
  ? route.query.returnTo
  : "";
const walletStore = useWalletStore();

const packages = ref([]);
const loadingPackages = ref(true);
const selectedPackageId = ref(null);
const creatingOrder = ref(false);
const confirming = ref(false);
const pendingOrder = ref(null);
const statusMessage = ref("");
const statusType = ref("success");

onMounted(async () => {
  walletStore.fetchBalance();
  try {
    const res = await getTopupPackages();
    packages.value = res.data || [];
    if (packages.value.length > 0) {
      selectedPackageId.value = packages.value[0].id;
    }
  } catch (err) {
    statusType.value = "error";
    statusMessage.value = err.response?.data?.message || "Không thể tải danh sách gói nạp.";
  } finally {
    loadingPackages.value = false;
  }
});

function selectPackage(pkgId) {
  selectedPackageId.value = pkgId;
}

async function handleCreateOrder() {
  if (!selectedPackageId.value) return;
  creatingOrder.value = true;
  statusMessage.value = "";
  try {
    const res = await createTopupOrder(selectedPackageId.value);
    pendingOrder.value = res.data;
    statusType.value = "info";
    statusMessage.value = `Đã tạo đơn nạp #${res.data.orderId}. Vui lòng xác nhận thanh toán bên dưới.`;
  } catch (err) {
    statusType.value = "error";
    statusMessage.value = err.response?.data?.message || "Không thể tạo đơn nạp.";
  } finally {
    creatingOrder.value = false;
  }
}

async function handleMockConfirm() {
  if (!pendingOrder.value) return;
  confirming.value = true;
  statusMessage.value = "";
  try {
    const res = await confirmMockTopup(pendingOrder.value.orderId);
    pendingOrder.value.status = res.data.status;
    walletStore.setPoints(res.data.points);
    statusType.value = "success";
    statusMessage.value = res.data.message || "Nạp point thành công!";
  } catch (err) {
    statusType.value = "error";
    statusMessage.value = err.response?.data?.message || "Xác nhận thanh toán thất bại.";
  } finally {
    confirming.value = false;
  }
}

function goToHistory() {
  const raw = localStorage.getItem("currentUser");
  const user = raw ? JSON.parse(raw) : null;
  if (user?.id) {
    router.push({ name: "Profile", params: { id: user.id }, query: { tab: "transactions" } });
  }
}
</script>

<style scoped>
 .return-banner{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 19px;margin:0 0 20px;border:1px solid #ccebd8;border-radius:15px;background:#f0fbf4;color:#176b3c}.return-banner strong,.return-banner small{display:block}.return-banner strong{font-size:14px}.return-banner small{margin-top:4px;color:#4e8767;font-size:12px}.return-banner button{padding:10px 14px;border:0;border-radius:10px;background:#16834b;color:#fff;font-weight:750;cursor:pointer;white-space:nowrap}
.topup-page-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topup-page {
  flex: 1;
  padding: 40px 0 60px;
  background: #fffdfa;
}

.topup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  background: linear-gradient(135deg, #fff0f6 0%, #fbcfe8 100%);
  border: 1px solid #fce7f3;
  border-radius: 24px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: 0 10px 28px rgba(236, 72, 153, 0.1);
}

.topup-header h1 {
  margin: 0 0 8px;
  color: #831843;
  font-size: 28px;
  font-weight: 800;
}

.subtitle {
  margin: 0;
  color: #9d174d;
  font-size: 15px;
}

.balance-card {
  background: #ffffff;
  border: 1px solid #f0abfc;
  border-radius: 18px;
  padding: 16px 24px;
  text-align: right;
  min-width: 190px;
  box-shadow: 0 6px 16px rgba(162, 28, 175, 0.08);
}

.balance-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #933f83;
  margin-bottom: 4px;
  text-transform: uppercase;
}

.balance-value {
  font-size: 26px;
  color: #a21caf;
  font-weight: 800;
}

.balance-value span {
  font-size: 14px;
  font-weight: 600;
}

.mock-notice {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  background: #fdf4ff;
  border: 1px dashed #d946ef;
  color: #701a75;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 20px;
}

.alert-box {
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 20px;
}

.alert-box.success {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.alert-box.info {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.alert-box.error {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.section-card {
  background: #ffffff;
  border: 1px solid #fce7f3;
  border-radius: 22px;
  padding: 28px;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(236, 72, 153, 0.06);
}

.section-card h2 {
  margin: 0 0 20px;
  color: #86198f;
  font-size: 20px;
}

.loading-box {
  text-align: center;
  padding: 32px;
  color: #933f83;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 16px;
}

.package-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px 18px;
  background: #fff9fc;
  border: 2px solid #fce7f3;
  border-radius: 18px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.package-card:hover {
  border-color: #f472b6;
  transform: translateY(-2px);
}

.package-card.selected {
  background: linear-gradient(135deg, #fff0f6 0%, #fae8ff 100%);
  border-color: #d946ef;
  box-shadow: 0 10px 24px rgba(217, 70, 239, 0.16);
}

.bonus-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
}

.pkg-name {
  font-size: 14px;
  font-weight: 700;
  color: #9d174d;
}

.pkg-points {
  font-size: 24px;
  font-weight: 800;
  color: #86198f;
}

.pkg-points span {
  font-size: 14px;
  font-weight: 600;
}

.pkg-price {
  font-size: 16px;
  font-weight: 700;
  color: #be185d;
  padding-top: 6px;
  border-top: 1px dashed #f5c6dc;
  width: 100%;
  text-align: center;
}

.action-row {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
}

.btn-primary,
.btn-confirm,
.btn-secondary {
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn-primary,
.btn-confirm {
  background: linear-gradient(135deg, #d946ef 0%, #f472b6 100%);
  color: #fff;
  box-shadow: 0 4px 14px rgba(217, 70, 239, 0.25);
}

.btn-confirm {
  background: linear-gradient(135deg, #16a34a 0%, #22c55e 100%);
  box-shadow: 0 4px 14px rgba(22, 163, 74, 0.25);
}

.btn-secondary {
  background: #fff;
  color: #be185d;
  border: 2px solid #fbcfe8;
}

.btn-primary:disabled,
.btn-confirm:disabled,
.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.order-summary {
  background: #fff9fc;
  border: 1px solid #fce7f3;
  border-radius: 14px;
  padding: 16px 20px;
  margin-bottom: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed #f5c6dc;
  font-size: 14px;
  color: #4c1d32;
}

.summary-row:last-child {
  border-bottom: none;
}

.text-accent {
  color: #a21caf;
}

.status-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.status-pill.pending {
  background: #fef3c7;
  color: #b45309;
}

.status-pill.paid {
  background: #dcfce7;
  color: #15803d;
}

.status-pill.failed {
  background: #fee2e2;
  color: #b91c1c;
}

.order-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

@media (max-width: 768px) {
  .return-banner{align-items:flex-start;flex-direction:column}
  .return-banner button{width:100%}
  .topup-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .balance-card {
    text-align: left;
    width: 100%;
  }

  .action-row {
    justify-content: stretch;
  }

  .action-row .btn-primary {
    width: 100%;
  }
}
</style>
