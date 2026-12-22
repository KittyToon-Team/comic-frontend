<template>
  <div class="chapter-reader-page">
    <ClientHeader />

    <main class="container main-content">
      <div v-if="loading" class="loading">Đang tải nội dung chương...</div>

      <!-- HTTP 402 Paywall Dialog -->
      <div v-else-if="paywall" class="reader-container">
        <div class="chapter-header" v-if="paywall.storyId || paywall.chapterNumber">
          <div class="breadcrumb" v-if="paywall.storyId">
            <router-link to="/">Trang chủ</router-link> &raquo;
            <router-link :to="`/story/${paywall.storyId}`">{{ paywall.storyTitle || "Quay lại truyện" }}</router-link>
          </div>
          <h1 class="chapter-title" v-if="paywall.chapterNumber">
            Chương {{ paywall.chapterNumber }}<span v-if="paywall.chapterTitle">: {{ paywall.chapterTitle }}</span>
          </h1>
        </div>

        <div class="lock-banner paid-banner">
          <div class="lock-icon">💎</div>
          <h2 class="lock-title">Mở khóa bằng {{ paywall.price }} point</h2>
          <p class="lock-desc">
            {{ paywall.message || `Chương này có giá ${paywall.price} point. Mua một lần để đọc vĩnh viễn.` }}
          </p>

          <div v-if="isLoggedIn" class="wallet-status-box">
            <span>Số dư của bạn: <strong>{{ effectiveBalance.toLocaleString("vi-VN") }} point</strong></span>
            <span v-if="!hasEnoughPoints" class="shortfall-text">
              (Thiếu {{ (paywall.price - effectiveBalance).toLocaleString("vi-VN") }} point)
            </span>
          </div>

          <div v-if="unlockError" class="unlock-error">
            {{ unlockError }}
          </div>

          <div class="lock-actions">
            <button v-if="!isLoggedIn" class="btn-login-prompt" @click="router.push('/login')">
              Đăng nhập để mở khóa
            </button>
            <button
              v-else-if="hasEnoughPoints"
              class="btn-unlock-prompt"
              :disabled="unlocking"
              @click="handleUnlock"
            >
              {{ unlocking ? "Đang mở khóa..." : `Mở khóa bằng ${paywall.price} point` }}
            </button>
            <button v-else class="btn-topup-prompt" @click="router.push({ name: 'Topup', query: { returnTo: route.fullPath } })">
              Nạp thêm point
            </button>

            <router-link
              v-if="paywall.storyId"
              :to="`/story/${paywall.storyId}`"
              class="btn-back-story"
            >
              Quay lại danh sách chương
            </router-link>
          </div>
        </div>
      </div>

      <div v-else-if="error" class="error-message">{{ error }}</div>

      <template v-else-if="chapter">
        <div class="reader-container">
          <!-- Breadcrumb & Header -->
          <div class="chapter-header">
            <div class="breadcrumb">
              <router-link to="/">Trang chủ</router-link> &raquo;
              <router-link :to="`/story/${chapter.storyId}`">{{ chapter.storyTitle }}</router-link>
            </div>
            <h1 class="chapter-title">Chương {{ chapter.chapterNumber }}<span v-if="chapter.title">: {{ chapter.title }}</span></h1>
          </div>

          <!-- Top Navigation -->
          <div class="nav-buttons top-nav">
            <button class="nav-btn" :disabled="!chapter.prevChapterId" @click="goToChapter(chapter.prevChapterId)">
              <span class="icon">⬅️</span> Chương trước
            </button>
            <button class="nav-btn" :disabled="!chapter.nextChapterId" @click="goToChapter(chapter.nextChapterId)">
              Chương sau <span class="icon">➡️</span>
            </button>
          </div>

          <!-- Lock Banner if Login Required -->
          <div v-if="!chapter.hasAccess" class="lock-banner">
            <div class="lock-icon">🔒</div>
            <h2 class="lock-title">Yêu cầu đăng nhập tài khoản</h2>
            <p class="lock-desc">
              {{ chapter.message || 'Vui lòng đăng nhập để tiếp tục đọc chương này.' }}
            </p>
            <div class="lock-actions">
              <button v-if="!isLoggedIn" class="btn-login-prompt" @click="router.push('/login')">
                Đăng nhập ngay
              </button>
            </div>
          </div>

          <!-- Image Viewer (Only render when hasAccess is true) -->
          <div v-else class="images-container">
            <div v-if="!chapter.images || chapter.images.length === 0" class="empty-images">
              Chương này chưa có ảnh.
            </div>
            <img
              v-for="(img, index) in chapter.images"
              :key="index"
              :src="resolveImageUrl(img)"
              :alt="`Trang ${index + 1}`"
              class="comic-page"
              @error="handleImageError"
            />
          </div>

          <!-- Bottom Navigation -->
          <div class="nav-buttons bottom-nav">
            <button class="nav-btn" :disabled="!chapter.prevChapterId" @click="goToChapter(chapter.prevChapterId)">
              <span class="icon">⬅️</span> Chương trước
            </button>
            <button class="nav-btn" :disabled="!chapter.nextChapterId" @click="goToChapter(chapter.nextChapterId)">
              Chương sau <span class="icon">➡️</span>
            </button>
          </div>
        </div>
      </template>
    </main>

    <ClientFooter />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api, { resolveImageUrl } from "../../api/axios";
import { unlockChapter } from "../../api/walletApi";
import { useWalletStore } from "../../stores/wallet";
import ClientHeader from "../../components/client/ClientHeader.vue";
import ClientFooter from "../../components/client/ClientFooter.vue";

const props = defineProps({
  id: { type: [String, Number], required: true },
});

const router = useRouter();
const route = useRoute();
const walletStore = useWalletStore();

const chapter = ref(null);
const paywall = ref(null);
const loading = ref(true);
const error = ref(null);
const unlocking = ref(false);
const unlockError = ref("");

const isLoggedIn = computed(() => {
  try {
    const raw = localStorage.getItem("currentUser");
    const user = raw ? JSON.parse(raw) : null;
    return !!user?.token;
  } catch {
    return false;
  }
});

const effectiveBalance = computed(() => {
  if (walletStore.loaded) return walletStore.points;
  return Number(paywall.value?.currentPoints ?? 0);
});

const hasEnoughPoints = computed(() => {
  if (!paywall.value) return false;
  return effectiveBalance.value >= Number(paywall.value.price ?? 0);
});

const handleImageError = (e) => {
  console.error("Failed to load image:", e.target.src);
  e.target.style.display = "none";
};

async function fetchChapter(id) {
  loading.value = true;
  error.value = null;
  paywall.value = null;
  unlockError.value = "";
  chapter.value = null;

  try {
    const res = await api.get(`/chapters/${id}`);
    chapter.value = res.data;

    if (chapter.value.hasAccess) {
      saveReadingHistory(chapter.value.storyId, id);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (e) {
    if (e.response?.status === 402) {
      paywall.value = e.response.data;
      if (isLoggedIn.value) {
        walletStore.setPoints(e.response.data?.currentPoints ?? 0);
      }
    } else {
      error.value = e.response?.data?.message || e.response?.data || "Không tìm thấy chương hoặc lỗi kết nối";
      console.error(e);
    }
  } finally {
    loading.value = false;
  }
}

async function handleUnlock() {
  if (!paywall.value) return;
  unlocking.value = true;
  unlockError.value = "";
  try {
    const res = await unlockChapter(props.id);
    walletStore.setPoints(res.data.remainingPoints);
    await fetchChapter(props.id);
  } catch (e) {
    if (e.response?.status === 409) {
      await fetchChapter(props.id);
    } else if (e.response?.status === 402) {
      paywall.value = e.response.data;
      walletStore.setPoints(e.response.data?.currentPoints ?? walletStore.points);
      unlockError.value = e.response.data?.message || "Số dư point không đủ.";
    } else {
      unlockError.value = e.response?.data?.message || "Không thể mở khóa chương, vui lòng thử lại.";
    }
  } finally {
    unlocking.value = false;
  }
}

async function saveReadingHistory(storyId, chapterId) {
  let user = null;
  try {
    const raw = localStorage.getItem("currentUser");
    user = raw ? JSON.parse(raw) : null;
  } catch {
    return;
  }
  if (!user?.token) return;

  try {
    await api.post("/reading-history", {
      storyId: storyId,
      lastChapterId: chapterId,
    });
  } catch (err) {
    // Silent fail for reading history logging
  }
}

function goToChapter(id) {
  if (!id) return;
  router.push(`/doc/${id}`);
}

onMounted(() => fetchChapter(props.id));
watch(() => props.id, (newId) => fetchChapter(newId));
</script>

<style scoped>
.chapter-reader-page {
  min-height: 100vh;
  background: #111827;
  color: #f9fafb;
  display: flex;
  flex-direction: column;
}

.main-content {
  padding: 20px 0 60px;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.loading, .error-message, .empty-images {
  text-align: center;
  padding: 40px;
  font-size: 1.1rem;
}

.loading {
  color: #fbcfe8;
}

.error-message {
  color: #fda4af;
  background: #881337;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #be123c;
}

.reader-container {
  width: 100%;
  max-width: 800px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chapter-header {
  background: #1f2937;
  padding: 20px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  text-align: center;
}

.breadcrumb {
  font-size: 14px;
  color: #9ca3af;
  margin-bottom: 10px;
}

.breadcrumb a {
  color: #f472b6;
  text-decoration: none;
  font-weight: 600;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.chapter-title {
  margin: 0;
  color: #f9fafb;
  font-size: 24px;
}

.nav-buttons {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.nav-btn {
  flex: 1;
  padding: 14px 20px;
  background: #374151;
  color: #f9a8d4;
  border: 1px solid #4b5563;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.nav-btn:hover:not(:disabled) {
  background: #4b5563;
  border-color: #6b7280;
  transform: translateY(-2px);
}

.nav-btn:disabled {
  background: #1f2937;
  color: #4b5563;
  border-color: #374151;
  cursor: not-allowed;
}

.lock-banner {
  background: #1e1b4b;
  border: 2px dashed #a855f7;
  border-radius: 20px;
  padding: 50px 30px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.lock-icon {
  font-size: 54px;
}

.lock-title {
  margin: 0;
  color: #e9d5ff;
  font-size: 24px;
  font-weight: 800;
}

.lock-desc {
  margin: 0;
  color: #c4b5fd;
  font-size: 15px;
  max-width: 500px;
  line-height: 1.6;
}

.wallet-status-box {
  background: rgba(168, 85, 247, 0.16);
  border: 1px solid rgba(216, 180, 254, 0.5);
  border-radius: 12px;
  padding: 10px 18px;
  font-size: 14px;
  color: #f3e8ff;
}

.shortfall-text {
  margin-left: 6px;
  color: #fda4af;
  font-weight: 600;
}

.unlock-error {
  color: #fecdd3;
  background: rgba(225, 29, 72, 0.2);
  border: 1px solid #fb7185;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 14px;
}

.lock-actions {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.btn-login-prompt,
.btn-unlock-prompt,
.btn-topup-prompt {
  color: white;
  border: none;
  padding: 14px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-login-prompt,
.btn-unlock-prompt {
  background: linear-gradient(135deg, #d946ef 0%, #a855f7 100%);
  box-shadow: 0 4px 16px rgba(168, 85, 247, 0.4);
}

.btn-topup-prompt {
  background: linear-gradient(135deg, #ec4899 0%, #f43f5e 100%);
  box-shadow: 0 4px 16px rgba(244, 63, 94, 0.35);
}

.btn-back-story {
  display: inline-flex;
  align-items: center;
  padding: 14px 22px;
  border-radius: 12px;
  color: #e9d5ff;
  text-decoration: none;
  border: 1px solid #6b21a8;
  font-weight: 600;
  font-size: 14px;
}

.btn-back-story:hover {
  background: rgba(168, 85, 247, 0.12);
}

.btn-unlock-prompt:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.images-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #000;
  min-height: 500px;
}

.comic-page {
  width: 100%;
  max-width: 800px;
  display: block;
  object-fit: contain;
  margin: 0;
  padding: 0;
}
</style>
