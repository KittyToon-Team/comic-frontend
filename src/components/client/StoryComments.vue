<template>
  <section class="comments">
    <h2>Bình luận ({{ comments.length }})</h2>

    <form v-if="loggedIn" class="comment-form" @submit.prevent="submit">
      <textarea v-model="content" rows="3" maxlength="1000" placeholder="Viết bình luận của bạn..."></textarea>
      <button type="submit" :disabled="sending || !content.trim()"><ClassicIcon :name="sending ? 'refresh' : 'comment'" size="sm" /> {{ sending ? "Đang gửi..." : "Gửi bình luận" }}</button>
    </form>
    <p v-else><router-link to="/login">Đăng nhập</router-link> để bình luận.</p>

    <p v-if="error" class="comment-error">{{ error }}</p>
    <p v-if="comments.length === 0">Chưa có bình luận nào.</p>
    <article v-for="c in comments" :key="c.id" class="comment">
      <header><strong>{{ c.authorName || "Người dùng" }}</strong> <small>{{ formatDate(c.createdAt) }}</small></header>
      <p>{{ c.content }}</p>
    </article>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../../api/axios";

const props = defineProps({ storyId: { type: [String, Number], required: true } });
const emit = defineEmits(["posted"]);

const comments = ref([]);
const content = ref("");
const sending = ref(false);
const error = ref("");
let loggedIn = false;
try {
  loggedIn = !!JSON.parse(localStorage.getItem("currentUser"))?.token;
} catch {
  loggedIn = false;
}

async function load() {
  try {
    const res = await api.get(`/stories/${props.storyId}/comments`);
    comments.value = res.data || [];
  } catch {
    error.value = "Không tải được bình luận.";
  }
}

async function submit() {
  sending.value = true;
  error.value = "";
  try {
    await api.post("/comments", { storyId: Number(props.storyId), content: content.value.trim() });
    content.value = "";
    await load();
    emit("posted");
  } catch (e) {
    const data = e.response?.data;
    error.value = (typeof data === "string" ? data : data?.message) || "Không gửi được bình luận.";
  } finally {
    sending.value = false;
  }
}

const formatDate = (value) => (value ? new Date(value).toLocaleString("vi-VN") : "");

onMounted(load);
</script>

<style scoped>
.comments { margin-top: 32px; }
.comment-form { display: flex; flex-direction: column; gap: 8px; align-items: flex-end; }
textarea { width: 100%; box-sizing: border-box; padding: 12px; border-radius: 12px; border: 1px solid #c9a4d8; background: transparent; color: inherit; font: inherit; }
button { padding: 10px 18px; border: 0; border-radius: 10px; background: #c026d3; color: #fff; font-weight: 700; cursor: pointer; }
button:disabled { opacity: .5; cursor: not-allowed; }
.comment { padding: 12px 0; border-bottom: 1px solid rgba(160, 120, 180, .3); }
.comment p { margin: 6px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.comment small { opacity: .65; margin-left: 8px; }
.comment-error { color: #e11d48; }
</style>
