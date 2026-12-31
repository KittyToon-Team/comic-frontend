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
          <div class="lock-icon"><ClassicIcon name="coin" size="xl" /></div>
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
              <ClassicIcon name="arrow-left" class="icon" /> Chương trước
            </button>
            <button class="nav-btn" :disabled="!chapter.nextChapterId" @click="goToChapter(chapter.nextChapterId)">
              Chương sau <ClassicIcon name="arrow-right" class="icon" />
            </button>
          </div>

          <!-- Lock Banner if Login Required -->
          <div v-if="!chapter.hasAccess" class="lock-banner">
            <div class="lock-icon"><ClassicIcon name="lock" size="xl" /></div>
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
          <div
            v-else
            class="images-container"
            :style="{ filter: `brightness(${readerSettings.brightness}%) sepia(${readerSettings.warmth}%)` }"
          >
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

    <ReaderSettings v-if="chapter?.hasAccess" v-model="readerSettings" />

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
import ReaderSettings from "../../components/client/ReaderSettings.vue";
import { loadReaderSettings, saveReaderSettings } from "../../utils/readerSettings";
import { markChapterRead } from "../../utils/readMarks";

const props = defineProps({
  id: { type: [String, Number], required: true },
});

const router = useRouter();
const route = useRoute();
const walletStore = useWalletStore();

const readerSettings = ref(loadReaderSettings());
watch(readerSettings, saveReaderSettings);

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
      markChapterRead(id);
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
.chapter-reader-page{min-height:100vh;display:flex;flex-direction:column;background:#171321;color:#f7f2ff}
.main-content{width:min(100% - 32px,1000px);margin:0 auto;padding:28px 0 64px;flex:1;display:flex;flex-direction:column;align-items:center}
.loading,.error-message,.empty-images{width:100%;box-sizing:border-box;text-align:center;padding:42px 24px;font-size:14px;border-radius:16px}
.loading{color:#d8c8ff;background:#211b30}.error-message{color:#ffd6df;background:#3a1d2c;border:1px solid #754052}.reader-container{width:100%;display:flex;flex-direction:column;gap:16px}
.chapter-header{padding:22px 24px;border:1px solid #3b304c;border-radius:18px;background:linear-gradient(145deg,#282036,#211b2d);box-shadow:0 12px 30px #08061045;text-align:center}
.breadcrumb{margin-bottom:11px;color:#a99bb9;font-size:12px}.breadcrumb a{color:#d4a8ff;text-decoration:none;font-weight:700}.breadcrumb a:hover{text-decoration:underline}
.chapter-title{margin:0;color:#fff;font-size:clamp(20px,3vw,28px);line-height:1.35;font-weight:800}
.nav-buttons{display:flex;justify-content:space-between;gap:12px}.nav-btn{flex:1;min-height:46px;padding:11px 16px;display:flex;align-items:center;justify-content:center;gap:9px;border:1px solid #4a3b60;border-radius:12px;background:#2b2338;color:#e2c8ff;font-size:13px;font-weight:750;cursor:pointer;transition:.18s}.nav-btn:hover:not(:disabled){background:#3b2d4e;border-color:#a77add;transform:translateY(-1px)}.nav-btn:disabled{opacity:.38;cursor:not-allowed}
.lock-banner{display:flex;flex-direction:column;align-items:center;gap:14px;padding:clamp(26px,5vw,48px);border:1px solid #55406f;border-radius:20px;background:radial-gradient(circle at top,#3b2b51 0,#251d34 60%);text-align:center;box-shadow:0 18px 45px #09061055}
.paid-banner{border-color:#74519a;background:radial-gradient(circle at top,#49315f 0,#251d34 65%)}
.lock-icon{width:64px;height:64px;display:grid;place-items:center;border-radius:20px;background:#a56ce52a;font-size:32px}.lock-title{margin:0;color:#f5eaff;font-size:clamp(20px,3vw,25px);font-weight:850}.lock-desc{max-width:560px;margin:0;color:#c6b5d8;font-size:14px;line-height:1.7}
.wallet-status-box{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:12px 16px;border:1px solid #75589a;border-radius:12px;background:#a56ce51a;color:#f1e4ff;font-size:13px}.wallet-status-box strong{color:#e8caff}.shortfall-text{color:#ffb8c5;font-weight:750}
.unlock-error{padding:11px 14px;border:1px solid #a74d65;border-radius:10px;background:#64283c;color:#ffd8e0;font-size:13px}
.lock-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:5px}
.btn-login-prompt,.btn-unlock-prompt,.btn-topup-prompt{padding:13px 20px;border:0;border-radius:11px;color:#fff;font-size:13px;font-weight:800;cursor:pointer;transition:.18s}
.btn-login-prompt,.btn-unlock-prompt{background:linear-gradient(135deg,#9562e9,#c05bd7);box-shadow:0 8px 20px #9b5de538}.btn-topup-prompt{background:linear-gradient(135deg,#d95b9e,#a85ce2);box-shadow:0 8px 20px #b94da638}.btn-login-prompt:hover,.btn-unlock-prompt:hover,.btn-topup-prompt:hover{filter:brightness(1.08);transform:translateY(-1px)}.btn-unlock-prompt:disabled{opacity:.55;cursor:wait}
.btn-back-story{display:inline-flex;align-items:center;padding:12px 17px;border:1px solid #65517b;border-radius:11px;color:#e2d0f4;text-decoration:none;font-size:12px;font-weight:700}.btn-back-story:hover{background:#ffffff0b}
.images-container{overflow:hidden;display:flex;flex-direction:column;align-items:center;min-height:260px;border:1px solid #332a40;border-radius:14px;background:#08070b}.empty-images{color:#a99bb9}.comic-page{display:block;width:100%;max-width:900px;height:auto;object-fit:contain;margin:0;padding:0}
@media(max-width:600px){.main-content{width:calc(100% - 20px);padding:16px 0 38px}.chapter-header{padding:18px 14px}.nav-buttons{gap:8px}.nav-btn{padding:10px 7px;font-size:11px}.lock-banner{padding:27px 16px}.lock-actions{width:100%;flex-direction:column}.btn-login-prompt,.btn-unlock-prompt,.btn-topup-prompt,.btn-back-story{width:100%;box-sizing:border-box;justify-content:center}.wallet-status-box{font-size:12px}}

/* Reader uses a calm warm-lavender canvas in both themes. */
:global(html[data-theme="light"]) .chapter-reader-page { background:#F5F2F9 !important; color:#423B50 !important; }
:global(html[data-theme="light"]) .chapter-header { background:#FFFFFF !important; border-color:#E8E3F0 !important; box-shadow:0 8px 24px rgba(65,53,88,.06) !important; }
:global(html[data-theme="light"]) .breadcrumb { color:#81788F !important; }
:global(html[data-theme="light"]) .breadcrumb a { color:#78669F !important; }
:global(html[data-theme="light"]) .chapter-title { color:#514460 !important; }
:global(html[data-theme="light"]) .nav-btn { background:#FFFFFF !important; color:#78669F !important; border-color:#DED7E9 !important; }
:global(html[data-theme="light"]) .nav-btn:hover:not(:disabled) { background:#F0ECF6 !important; border-color:#BFB1D5 !important; }
:global(html[data-theme="light"]) .images-container { background:#EAE6F0 !important; border-color:#DED7E9 !important; }
:global(html[data-theme="light"]) .lock-banner,
:global(html[data-theme="light"]) .paid-banner { background:#FFFFFF !important; border-color:#DED7E9 !important; }
:global(html[data-theme="light"]) .lock-title { color:#514460 !important; }
:global(html[data-theme="light"]) .lock-desc { color:#746B82 !important; }
:global(html[data-theme="light"]) .lock-icon { background:#F0ECF6 !important; color:#78669F !important; }
:global(html[data-theme="light"]) .wallet-status-box { background:#F7F4FA !important; color:#514960 !important; border-color:#DED7E9 !important; }
:global(html[data-theme="light"]) .wallet-status-box strong { color:#6F5E91 !important; }
:global(html[data-theme="light"]) .btn-login-prompt,
:global(html[data-theme="light"]) .btn-unlock-prompt { background:#8976B5 !important; box-shadow:none !important; }
:global(html[data-theme="light"]) .btn-topup-prompt { background:#A58DBE !important; box-shadow:none !important; }
:global(html[data-theme="light"]) .btn-back-story { color:#78669F !important; border-color:#DED7E9 !important; }
:global(html[data-theme="dark"]) .chapter-reader-page { background:#1D1A26 !important; color:#E9E3F0 !important; }
:global(html[data-theme="dark"]) .chapter-header { background:#282333 !important; border-color:#40394E !important; }
:global(html[data-theme="dark"]) .chapter-title { color:#E9E3F0 !important; }
:global(html[data-theme="dark"]) .nav-btn { background:#302A3C !important; color:#D6C8EB !important; border-color:#514762 !important; }
:global(html[data-theme="dark"]) .images-container { background:#15131B !important; border-color:#40394E !important; }
:global(html[data-theme="dark"]) .lock-banner,
:global(html[data-theme="dark"]) .paid-banner { background:#282333 !important; border-color:#514762 !important; }
:global(html[data-theme="dark"]) .lock-title { color:#E9E3F0 !important; }
:global(html[data-theme="dark"]) .lock-desc { color:#B6AFC2 !important; }
:global(html[data-theme="dark"]) .btn-login-prompt,
:global(html[data-theme="dark"]) .btn-unlock-prompt { background:#8976B5 !important; }
:global(html[data-theme="dark"]) .btn-topup-prompt { background:#A58DBE !important; }

</style>
