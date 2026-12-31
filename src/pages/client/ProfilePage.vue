<template>
  <div class="profile-page-wrapper">
    <ClientHeader />
    <main class="profile-page">
      <div class="container">
      <div class="profile-header">
        <div class="avatar-section">
          <div class="avatar-circle">
            {{ getInitial(user.displayName) }}
          </div>
          <div class="user-info">
            <h1>{{ user.displayName || user.username }}</h1>
            <p class="email">{{ user.email }}</p>
            <div class="user-badges">
              <span class="role-badge">{{ user.role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên' }}</span>
              <span v-if="!isAdmin" class="points-badge"><ClassicIcon name="coin" size="sm" /> {{ walletStore.points.toLocaleString('vi-VN') }} point</span>
              <router-link v-if="!isAdmin" :to="{ name: 'Topup' }" class="topup-link"><ClassicIcon name="wallet" size="sm" /> Nạp point</router-link>
            </div>
          </div>
        </div>
      </div>

      <div class="tabs-container">
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'history' }"
          @click="activeTab = 'history'"
        >
          <ClassicIcon name="calendar" class="tab-icon" /> Lịch sử đọc
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'favorites' }"
          @click="activeTab = 'favorites'"
        >
          <ClassicIcon name="heart" class="tab-icon" /> Truyện yêu thích
        </button>
        <button v-if="!isAdmin"
          class="tab-btn" 
          :class="{ active: activeTab === 'transactions' }"
          @click="activeTab = 'transactions'"
        >
          <ClassicIcon name="wallet" class="tab-icon" /> Lịch sử giao dịch
        </button>
        <button v-if="isOwnProfile"
          class="tab-btn"
          :class="{ active: activeTab === 'password' }"
          @click="activeTab = 'password'"
        >
          <ClassicIcon name="key" size="sm" /> Đổi mật khẩu
        </button>
      </div>

      <div class="tab-content">
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Đang tải dữ liệu...</p>
        </div>

        <ChangePasswordForm v-else-if="activeTab === 'password' && isOwnProfile" />

        <!-- History Tab -->
        <div v-else-if="activeTab === 'history'" class="grid-layout">
          <div v-if="history.length === 0" class="empty-state">
            Bạn chưa đọc truyện nào. Hãy khám phá ngay nhé!
          </div>
          <div v-for="item in history" :key="item.id" class="story-card" @click="goToStory(item.story?.id)">
            <div class="cover-wrapper">
              <img v-if="item.story?.coverImageUrl" :src="resolveImageUrl(item.story.coverImageUrl)" :alt="item.story?.title" @error="$event.target.style.display = 'none'" />
              <div v-else class="no-cover">No Pic</div>
            </div>
            <div class="story-info">
              <h3>{{ item.story?.title || 'Truyện không tồn tại' }}</h3>
              <p class="chapter-info" v-if="item.chapter">Đang đọc: Chương {{ item.chapter.chapterNumber }}</p>
              <p class="time-ago">Đọc lúc: {{ formatDate(item.lastReadAt) }}</p>
              <router-link v-if="item.chapter" :to="`/doc/${item.chapter.id}`" class="continue-link" @click.stop><ClassicIcon name="book" size="sm" /> Đọc tiếp</router-link>
            </div>
          </div>
        </div>

        <!-- Favorites Tab -->
        <div v-else-if="activeTab === 'favorites'" class="grid-layout">
          <div v-if="favorites.length === 0" class="empty-state">
            Bạn chưa có truyện yêu thích nào.
          </div>
          <div v-for="item in favorites" :key="item.id" class="story-card" @click="goToStory(item.story?.id)">
            <div class="cover-wrapper">
              <img v-if="item.story?.coverImageUrl" :src="resolveImageUrl(item.story.coverImageUrl)" :alt="item.story?.title" @error="$event.target.style.display = 'none'" />
              <div v-else class="no-cover">No Pic</div>
            </div>
            <div class="story-info">
              <h3>{{ item.story?.title || 'Truyện không tồn tại' }}</h3>
              <p class="time-ago">Đã thêm: {{ formatDate(item.createdAt) }}</p>
            </div>
          </div>
        </div>

        <!-- Transactions Tab -->
        <div v-else-if="activeTab === 'transactions' && !isAdmin" class="transactions-box">
          <div v-if="transactions.length === 0" class="empty-state">
            Chưa có giao dịch point nào.
          </div>
          <div v-else class="tx-list">
            <div v-for="tx in transactions" :key="tx.id" class="tx-item">
              <div class="tx-left">
                <span class="tx-type" :class="tx.amount >= 0 ? 'topup' : 'spend'">
                  {{ tx.type === 'TOPUP' ? 'Nạp / Cộng' : 'Chi tiêu / Trừ' }}
                </span>
                <div class="tx-note">{{ tx.note || tx.ref || 'Giao dịch point' }}</div>
                <div class="tx-meta">
                  <span>{{ formatDate(tx.createdAt) }}</span>
                  <span v-if="tx.ref"> • Mã: {{ tx.ref }}</span>
                </div>
              </div>
              <div class="tx-amount" :class="tx.amount >= 0 ? 'positive' : 'negative'">
                {{ tx.amount >= 0 ? `+${tx.amount}` : tx.amount }} pt
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
  <ClientFooter />
</div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { History, Heart, Wallet } from 'lucide-vue-next';
import api, { resolveImageUrl } from '../../api/axios';
import { getWalletTransactions } from '../../api/walletApi';
import { useWalletStore } from '../../stores/wallet';
import ClientHeader from '../../components/client/ClientHeader.vue';
import ClientFooter from '../../components/client/ClientFooter.vue';
import ChangePasswordForm from '../../components/client/ChangePasswordForm.vue';

const route = useRoute();
const router = useRouter();
const walletStore = useWalletStore();
const isAdmin = computed(() => ["ADMIN", "ROLE_ADMIN"].includes(user.value?.role));

const user = ref({});
const isOwnProfile = ref(false);
const activeTab = ref('history');
const history = ref([]);
const favorites = ref([]);
const transactions = ref([]);
const loading = ref(true);

onMounted(async () => {
  const userId = route.params.id;
  
  if (route.query.tab) {
    activeTab.value = route.query.tab;
  }

  // Lấy thông tin user từ localStorage nếu trùng khớp
  const localUser = JSON.parse(localStorage.getItem('currentUser'));
  if (localUser && localUser.id == userId) {
    user.value = localUser;
    isOwnProfile.value = true;
  } else {
    user.value = { displayName: 'Người dùng ẩn danh', role: 'USER' };
  }

  if (!isAdmin.value) await walletStore.fetchBalance();
  await fetchData(userId);
});

watch(() => route.query.tab, (newTab) => {
  if (newTab) {
    activeTab.value = newTab;
  }
});

const fetchData = async (userId) => {
  loading.value = true;
  try {
    const [histRes, favRes, txRes] = await Promise.all([
      api.get(`/users/${userId}/reading-history`),
      api.get(`/users/${userId}/favorites`),
      isAdmin.value ? Promise.resolve({ data: [] }) : getWalletTransactions().catch(() => ({ data: [] }))
    ]);
    history.value = histRes.data || [];
    favorites.value = favRes.data || [];
    transactions.value = txRes.data || [];
  } catch (error) {
    console.error("Lỗi tải dữ liệu profile:", error);
  } finally {
    loading.value = false;
  }
};

const getInitial = (name) => {
  return name ? name.charAt(0).toUpperCase() : '?';
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const goToStory = (id) => {
  if (!id) return;
  router.push({ name: 'StoryDetail', params: { id } });
};
</script>

<style scoped>
.profile-page-wrapper { min-height:100vh; display:flex; flex-direction:column; background:#f5f4f7; }
.profile-page { flex:1; padding:34px 0 48px; background:#f5f4f7; }
.profile-page > .container { width:min(100% - 40px, 1080px); margin:0 auto; }
.profile-header { display:flex; align-items:center; min-height:150px; padding:28px 34px; margin-bottom:24px; background:#fff; border:1px solid #e5e1e9; border-left:4px solid #796895; border-radius:5px; box-shadow:0 2px 8px rgba(35,29,44,.045); }
.avatar-section { display:flex; align-items:center; gap:20px; }
.avatar-circle { width:76px; height:76px; flex:0 0 76px; display:grid; place-items:center; background:#eeeaf4; color:#796895; border:1px solid #e0d9e9; border-radius:50%; font-size:30px; font-weight:750; box-shadow:none; }
.user-info h1 { margin:0 0 5px; color:#302b38; font-size:25px; line-height:1.25; font-weight:750; }
.user-info .email { margin:0 0 12px; color:#777180; font-size:14px; }
.user-badges { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
.role-badge,.points-badge,.topup-link { display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border:1px solid #e5e1e9; border-radius:3px; font-size:12px; font-weight:650; }
.role-badge { background:#f5f3f8; color:#66547f; }
.points-badge { background:#f7f5fa; color:#66547f; }
.topup-link { background:#796895; color:#fff; border-color:#796895; text-decoration:none; }
.topup-link:hover { background:#66547f; }
.tabs-container { display:flex; align-items:stretch; gap:4px; margin:0 0 18px; padding:0 12px; overflow-x:auto; background:#fff; border:1px solid #e5e1e9; border-radius:5px; }
.tab-btn { position:relative; display:inline-flex; align-items:center; justify-content:center; gap:7px; flex:0 0 auto; padding:16px 18px; border:0; border-bottom:3px solid transparent; background:transparent; color:#686172; font-size:14px; font-weight:650; white-space:nowrap; cursor:pointer; transition:color .15s ease, background .15s ease; }
.tab-btn:hover { color:#66547f; background:#faf9fb; }
.tab-btn.active { color:#66547f; background:#f7f5fa; border-bottom-color:#796895; box-shadow:none; }
.tab-icon { width:16px; height:16px; margin:0; stroke-width:2; }
.tab-content { min-width:0; }
.grid-layout { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; }
.story-card { display:flex; align-items:center; gap:15px; min-width:0; padding:14px; background:#fff; border:1px solid #e5e1e9; border-radius:5px; box-shadow:none; cursor:pointer; transition:border-color .15s ease, background .15s ease; }
.story-card:hover { transform:none; border-color:#b9abc9; background:#fcfbfd; box-shadow:none; }
.cover-wrapper { width:68px; height:92px; flex:0 0 68px; overflow:hidden; display:flex; align-items:center; justify-content:center; background:#f0edf4; border:1px solid #e5e1e9; border-radius:3px; }
.cover-wrapper img { display:block; width:100%; height:100%; object-fit:cover; }
.no-cover { display:grid; place-items:center; width:100%; height:100%; color:#796895; font-size:11px; }
.story-info { min-width:0; display:flex; flex-direction:column; justify-content:center; }
.story-info h3 { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; margin:0 0 7px; color:#302b38; font-size:14px; line-height:1.45; font-weight:700; }
.chapter-info { margin:0 0 5px; color:#796895; font-size:12px; font-weight:650; }
.time-ago { margin:0; color:#898391; font-size:11px; }
.continue-link { display:inline-block; margin-top:9px; color:#66547f; font-size:13px; font-weight:700; text-decoration:none; }
.continue-link:hover { text-decoration:underline; }
.empty-state { grid-column:1/-1; padding:42px 20px; text-align:center; color:#777180; background:#fff; border:1px dashed #d9d3e1; border-radius:5px; font-style:normal; }
.transactions-box { padding:18px; background:#fff; border:1px solid #e5e1e9; border-radius:5px; box-shadow:none; }
.tx-list { display:flex; flex-direction:column; gap:8px; }
.tx-item { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:13px 14px; background:#faf9fb; border:1px solid #eeebf1; border-radius:4px; }
.tx-left { display:flex; flex-direction:column; gap:4px; min-width:0; }
.tx-type { display:inline-block; width:fit-content; padding:3px 7px; border-radius:3px; font-size:11px; font-weight:700; }
.tx-type.topup { background:#eaf4ee; color:#397c5b; }
.tx-type.spend { background:#f8ecee; color:#a94e5b; }
.tx-note { color:#302b38; font-size:13px; font-weight:650; }
.tx-meta { color:#898391; font-size:11px; }
.tx-amount { font-size:15px; font-weight:750; white-space:nowrap; }
.tx-amount.positive { color:#397c5b; }
.tx-amount.negative { color:#b84f5d; }
.loading-state { padding:55px 20px; text-align:center; color:#796895; }
@media (max-width:760px) {
  .profile-page { padding:20px 0 32px; }
  .profile-page > .container { width:calc(100% - 24px); }
  .profile-header { min-height:0; padding:20px; }
  .avatar-section { gap:14px; }
  .avatar-circle { width:60px; height:60px; flex-basis:60px; font-size:24px; }
  .user-info h1 { font-size:20px; }
  .tabs-container { padding:0 5px; margin-bottom:14px; }
  .tab-btn { padding:13px 12px; font-size:13px; }
  .grid-layout { grid-template-columns:1fr; gap:10px; }
}
@media (max-width:420px) {
  .profile-header { padding:16px; }
  .avatar-section { align-items:flex-start; }
  .avatar-circle { width:48px; height:48px; flex-basis:48px; font-size:20px; }
  .user-info h1 { font-size:18px; }
  .tx-item { align-items:flex-start; }
}

:global(html[data-theme="dark"]) .profile-page-wrapper,
:global(html[data-theme="dark"]) .profile-page { background:#1d1a24 !important; }
:global(html[data-theme="dark"]) .profile-header,
:global(html[data-theme="dark"]) .tabs-container,
:global(html[data-theme="dark"]) .story-card,
:global(html[data-theme="dark"]) .transactions-box,
:global(html[data-theme="dark"]) .empty-state { background:#282430 !important; border-color:#484150 !important; color:#eeeaf2 !important; }
:global(html[data-theme="dark"]) .profile-header { border-left-color:#b7a6d1 !important; }
:global(html[data-theme="dark"]) .user-info h1,
:global(html[data-theme="dark"]) .story-info h3,
:global(html[data-theme="dark"]) .tx-note { color:#eeeaf2 !important; }
:global(html[data-theme="dark"]) .user-info .email,
:global(html[data-theme="dark"]) .time-ago,
:global(html[data-theme="dark"]) .tx-meta { color:#b8b1c1 !important; }
:global(html[data-theme="dark"]) .role-badge,
:global(html[data-theme="dark"]) .points-badge,
:global(html[data-theme="dark"]) .tab-btn:hover,
:global(html[data-theme="dark"]) .tab-btn.active { background:#393146 !important; color:#d7c9e8 !important; border-color:#514762 !important; }
:global(html[data-theme="dark"]) .tab-btn { color:#c0bac8 !important; }
:global(html[data-theme="dark"]) .cover-wrapper { background:#302b38 !important; border-color:#484150 !important; }
:global(html[data-theme="dark"]) .tx-item { background:#302b38 !important; border-color:#484150 !important; }
:global(html[data-theme="dark"]) .password-panel { background:#282430 !important; border-color:#484150 !important; }
</style>