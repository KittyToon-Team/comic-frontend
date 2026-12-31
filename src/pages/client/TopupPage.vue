<template>
  <div class="topup-page-wrapper">
    <ClientHeader />

    <main class="topup-page">
      <div class="container">
        <div class="topup-header">
          <div>
            <h1><ClassicIcon name="coin" /> Nạp Point Đọc Truyện</h1>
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
          <span><ClassicIcon name="info" /></span>
          <span>
            Hệ thống đang sử dụng <strong>cổng thanh toán giả lập (MOCK)</strong> phục vụ phát triển.
            Không có giao dịch tiền thật. Sau khi tạo đơn, bạn nhấn xác nhận để mô phỏng callback cộng point.
          </span>
        </div>

        <div v-if="statusMessage" class="alert-box" :class="statusType">
          {{ statusMessage }}
        </div>
        <div v-if="pendingOrder?.status === 'PAID' && returnToChapter" class="return-banner">
          <div><strong>Point đã được cộng vào ví!</strong><small>Bạn có thể quay lại chương vừa chọn để tiếp tục đọc.</small></div>
          <button type="button" @click="router.push(returnToChapter)"><ClassicIcon name="arrow-left" size="sm" /> Quay lại chương</button>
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
              <ClassicIcon v-if="selectedPackageId === pkg.id" name="check" size="sm" /><span v-if="pkg.bonusPercent > 0" class="bonus-badge">
                +{{ pkg.bonusPercent }}% thưởng
              </span>
              <div class="pkg-name">{{ pkg.name }}</div>
              <div class="pkg-points">
                <ClassicIcon name="coin" size="sm" /> {{ pkg.points.toLocaleString("vi-VN") }} <span>point</span>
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
              <ClassicIcon name="wallet" size="sm" /> {{ creatingOrder ? "Đang tạo đơn..." : "Tạo đơn nạp" }}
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
              <ClassicIcon name="check" size="sm" /> {{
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
              <ClassicIcon name="calendar" size="sm" /> Xem lịch sử giao dịch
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
    packages.value = (res.data || []).map((pkg) => ({
      ...pkg,
      // Recover UTF-8 text that was mistakenly decoded as Latin-1/Windows-1252 upstream.
      name: decodeMojibake(pkg.name),
    }));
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

function decodeMojibake(value) {
  if (typeof value !== "string") return value;
  let result = value;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (!/(Ã|Â|Æ|Ä|áº|á»|â€)/u.test(result)) break;
    try {
      const bytes = Uint8Array.from(result, (character) => character.charCodeAt(0));
      const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (decoded === result) break;
      result = decoded;
    } catch {
      break;
    }
  }
  return result;
}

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
.topup-page-wrapper{min-height:100vh;display:flex;flex-direction:column;background:#f8f7fc}.topup-page{flex:1;padding:clamp(24px,4vw,48px) 0 64px;background:#f8f7fc}.topup-page .container{width:min(100% - 32px,1080px);margin:0 auto}
.topup-header{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:clamp(22px,4vw,36px);margin-bottom:20px;border:1px solid #eee4ff;border-radius:22px;background:radial-gradient(circle at 90% 10%,#f1dfff 0,transparent 35%),linear-gradient(135deg,#fff 0,#faf5ff 100%);box-shadow:0 12px 35px #39245b0b}
.topup-header h1{margin:0 0 9px;color:#30233f;font-size:clamp(24px,3vw,32px);font-weight:850;letter-spacing:-.7px}.subtitle{max-width:570px;margin:0;color:#83768f;font-size:14px;line-height:1.6}
.balance-card{min-width:190px;padding:17px 21px;border:1px solid #e8dcfa;border-radius:16px;background:#fff;text-align:right;box-shadow:0 6px 20px #6b43a20b}.balance-label{display:block;margin-bottom:6px;color:#9a8ba8;font-size:10px;font-weight:850;letter-spacing:1px;text-transform:uppercase}.balance-value{color:#8150d0;font-size:27px;font-weight:850}.balance-value span{font-size:12px}
.mock-notice{display:flex;gap:11px;align-items:flex-start;margin-bottom:20px;padding:14px 17px;border:1px solid #e5d7ff;border-radius:13px;background:#f4efff;color:#65478e;font-size:12px;line-height:1.65}.mock-notice>span:first-child{font-size:17px}
.alert-box{margin-bottom:18px;padding:13px 16px;border-radius:12px;font-size:13px;font-weight:700}.alert-box.success{border:1px solid #ccebd8;background:#effaf3;color:#207448}.alert-box.info{border:1px solid #d7e5ff;background:#f1f6ff;color:#3c67a7}.alert-box.error{border:1px solid #ffd6dc;background:#fff2f4;color:#b63e58}
.section-card{margin-bottom:20px;padding:clamp(20px,3vw,28px);border:1px solid #ebe6f2;border-radius:19px;background:#fff;box-shadow:0 8px 25px #39245b08}.section-card h2{margin:0 0 20px;color:#352a45;font-size:17px;font-weight:850}
.loading-box{padding:32px;text-align:center;color:#8c7e9b;font-size:13px}.packages-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}
.package-card{position:relative;display:flex;min-height:160px;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:22px 15px;border:1.5px solid #ece6f5;border-radius:16px;background:#fcfbfe;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s}.package-card:hover{transform:translateY(-2px);border-color:#c4a8f3}.package-card.selected{border-color:#9665e5;background:linear-gradient(145deg,#fbf7ff,#f5edff);box-shadow:0 8px 22px #8b5cf61b}
.bonus-badge{position:absolute;top:10px;right:10px;padding:4px 8px;border-radius:999px;background:#eee5ff;color:#8353d2;font-size:10px;font-weight:850}.pkg-name{color:#766685;font-size:12px;font-weight:800}.pkg-points{color:#8150d0;font-size:24px;font-weight:900}.pkg-points span{font-size:12px}.pkg-price{width:100%;padding-top:8px;border-top:1px solid #eee8f5;color:#4f435e;text-align:center;font-size:13px;font-weight:850}
.action-row{display:flex;justify-content:flex-end;margin-top:20px}.btn-primary,.btn-confirm,.btn-secondary{min-height:43px;padding:11px 18px;border:0;border-radius:10px;font-size:12px;font-weight:850;cursor:pointer;transition:.18s}.btn-primary,.btn-confirm{background:linear-gradient(135deg,#8b5cf6,#c35cdb);color:#fff;box-shadow:0 7px 18px #8b5cf629}.btn-confirm{background:linear-gradient(135deg,#238c58,#38a66d)}.btn-secondary{border:1px solid #e6dff0;background:#fff;color:#765b96}.btn-primary:hover:not(:disabled),.btn-confirm:hover:not(:disabled),.btn-secondary:hover:not(:disabled){transform:translateY(-1px)}.btn-primary:disabled,.btn-confirm:disabled,.btn-secondary:disabled{opacity:.55;cursor:not-allowed}
.order-summary{margin-bottom:18px;padding:14px 17px;border:1px solid #eee8f5;border-radius:13px;background:#fcfbfe}.summary-row{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 0;border-bottom:1px solid #f0edf5;color:#766b83;font-size:12px}.summary-row:last-child{border-bottom:0}.summary-row strong{color:#3c304d}.text-accent{color:#8050d1!important}.status-pill{padding:5px 9px;border-radius:999px;font-size:10px;font-weight:850}.status-pill.pending{background:#fff4dc;color:#a36c19}.status-pill.paid{background:#e8f8ef;color:#25804d}.status-pill.failed{background:#fff0f1;color:#c44b61}.order-actions{display:flex;flex-wrap:wrap;gap:10px}
.return-banner{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 20px;padding:16px 19px;border:1px solid #ccebd8;border-radius:15px;background:#f0fbf4;color:#176b3c}.return-banner strong,.return-banner small{display:block}.return-banner strong{font-size:14px}.return-banner small{margin-top:4px;color:#4e8767;font-size:12px}.return-banner button{padding:10px 14px;border:0;border-radius:10px;background:#16834b;color:#fff;font-weight:750;cursor:pointer;white-space:nowrap}

:global(html[data-theme="dark"]) .topup-page-wrapper,
:global(html[data-theme="dark"]) .topup-page { background: #17131d; }
:global(html[data-theme="dark"]) .topup-header {
  background: radial-gradient(circle at 90% 10%, #493052 0, transparent 38%), linear-gradient(135deg, #28202f, #211a29);
  border-color: #49344f;
  box-shadow: 0 12px 35px rgba(0,0,0,.22);
}
:global(html[data-theme="dark"]) .topup-header h1,
:global(html[data-theme="dark"]) .section-card h2 { color: #f5eafa; }
:global(html[data-theme="dark"]) .subtitle,
:global(html[data-theme="dark"]) .balance-label { color: #c1a9c8; }
:global(html[data-theme="dark"]) .balance-card,
:global(html[data-theme="dark"]) .section-card,
:global(html[data-theme="dark"]) .order-summary {
  background: #241d2b;
  border-color: #49394f;
  box-shadow: 0 8px 25px rgba(0,0,0,.18);
}
:global(html[data-theme="dark"]) .balance-value,
:global(html[data-theme="dark"]) .pkg-points { color: #e2a1f0; }
:global(html[data-theme="dark"]) .mock-notice {
  color: #ddc7ef; background: #30243b; border-color: #60466f;
}
:global(html[data-theme="dark"]) .package-card {
  background: #2a2232; border-color: #4a3b52;
}
:global(html[data-theme="dark"]) .package-card.selected {
  background: linear-gradient(145deg, #382642, #30203d); border-color: #c56bdb;
}
:global(html[data-theme="dark"]) .pkg-name,
:global(html[data-theme="dark"]) .summary-row { color: #c8b8d0; }
:global(html[data-theme="dark"]) .pkg-price,
:global(html[data-theme="dark"]) .summary-row strong { color: #f1e6f5; }
:global(html[data-theme="dark"]) .pkg-price,
:global(html[data-theme="dark"]) .summary-row { border-color: #44364b; }
:global(html[data-theme="dark"]) .btn-secondary {
  color: #e0c6eb; background: #30263a; border-color: #594765;
}
:global(html[data-theme="dark"]) .alert-box.success { color: #9ce0b6; background: #183528; border-color: #285c3e; }
:global(html[data-theme="dark"]) .alert-box.info { color: #b8d4ff; background: #1d2b43; border-color: #30496f; }
:global(html[data-theme="dark"]) .alert-box.error { color: #ffb9c4; background: #3b2029; border-color: #673341; }
:global(html[data-theme="dark"]) .return-banner { color: #a9e4bd; background: #193629; border-color: #2d6545; }
:global(html[data-theme="dark"]) .return-banner small { color: #a5cbb2; }
@media(max-width:720px){.topup-page .container{width:calc(100% - 24px)}.topup-header{align-items:flex-start;flex-direction:column}.balance-card{width:100%;box-sizing:border-box;text-align:left}.action-row{justify-content:stretch}.action-row .btn-primary{width:100%}.return-banner{align-items:flex-start;flex-direction:column}.return-banner button{width:100%}.order-actions>*{width:100%}}
</style>
