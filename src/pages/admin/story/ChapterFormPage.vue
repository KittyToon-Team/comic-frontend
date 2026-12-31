<template>
  <section class="form-page">
    <header class="form-heading">
      <div>
        <router-link v-if="currentStoryId" :to="{ name: 'AdminChapterList', params: { storyId: currentStoryId } }" class="back-link"><ClassicIcon name="arrow-left" size="sm" /> Quay lại danh sách chương</router-link>
        <p class="eyebrow">QUẢN LÝ NỘI DUNG</p>
        <h1>{{ isEdit ? "Chỉnh sửa chương" : "Thêm chương mới" }}</h1>
        <p class="subtitle">Thiết lập số chương, quyền đọc, giá point và hình ảnh theo đúng thứ tự.</p>
      </div>
      <span class="form-tag">{{ isEdit ? "CẬP NHẬT" : "TẠO MỚI" }}</span>
    </header>

    <div v-if="loading" class="state-card">Đang tải dữ liệu chương...</div>
    <form v-else class="chapter-form" @submit.prevent="handleSubmit">
      <section class="form-section">
        <div class="section-heading"><span class="section-number">01</span><div><h2>Thông tin chương</h2><p>Thông tin cơ bản và cách độc giả truy cập chương.</p></div></div>
        <div class="form-grid">
          <label class="field"><span>Số chương <b>*</b></span><input v-model="form.chapterNumber" type="number" min="0.1" step="0.1" required placeholder="Ví dụ: 1 hoặc 1.5" /></label>
          <label class="field field-wide"><span>Tiêu đề chương</span><input v-model.trim="form.title" maxlength="180" placeholder="Ví dụ: Khởi đầu mới..." /></label>
          <label class="field"><span>Quyền truy cập</span><select v-model.number="form.accessType" @change="handleAccessTypeChange"><option :value="0">Công khai – miễn phí</option><option :value="1">Yêu cầu đăng nhập</option><option :value="2">Trả point</option></select></label>
          <label v-if="form.accessType === 2" class="field"><span>Giá mở khóa <b>*</b></span><div class="price-input"><input v-model.number="form.price" type="number" min="1" step="1" required /><strong>POINT</strong></div><small>Độc giả thanh toán một lần để mở khóa vĩnh viễn.</small></label>
        </div>
        <div class="access-preview" :class="{ paid: form.accessType === 2, private: form.accessType === 1 }">
          <span>{{ form.accessType === 2 ? "◆" : form.accessType === 1 ? "◉" : "◎" }}</span>
          <div><strong>{{ form.accessType === 2 ? "Chương trả point" : form.accessType === 1 ? "Chương yêu cầu đăng nhập" : "Chương công khai" }}</strong><small>{{ form.accessType === 2 ? `Giá mở khóa: ${Number(form.price || 0).toLocaleString("vi-VN")} point` : form.accessType === 1 ? "Chỉ người dùng đã đăng nhập mới đọc được." : "Tất cả độc giả có thể đọc miễn phí." }}</small></div>
        </div>
      </section>

      <section class="form-section">
        <div class="section-heading"><span class="section-number">02</span><div><h2>Ảnh nội dung</h2><p>Thêm ảnh theo thứ tự hiển thị trong trình đọc truyện.</p></div></div>
        <input ref="fileInput" class="hidden-input" type="file" accept="image/*" multiple @change="handleFileSelect" />
        <button type="button" class="drop-zone" @click="fileInput?.click()"><ClassicIcon name="upload" size="sm" />
          <span class="upload-symbol">↑</span><strong>Chọn ảnh từ thiết bị</strong><small>Hỗ trợ JPG, PNG, WEBP · Tối đa 20 MB mỗi ảnh</small>
        </button>
        <div v-if="uploadedFiles.length" class="image-toolbar"><strong>{{ uploadedFiles.length }} ảnh trong chương</strong><small>Dùng mũi tên để sắp xếp thứ tự đọc.</small></div>
        <div v-if="uploadedFiles.length" class="image-grid">
          <article v-for="(item, index) in uploadedFiles" :key="item.key" class="image-card">
            <div class="image-preview"><img :src="item.preview" :alt="`Trang ${index + 1}`" /><span>TRANG {{ index + 1 }}</span></div>
            <div class="image-meta"><strong>{{ item.name }}</strong><small>{{ item.file ? formatFileSize(item.size) : "Ảnh đã lưu" }}</small></div>
            <div class="image-actions"><button type="button" :disabled="index === 0" @click="moveImage(index, -1)" title="Đưa lên trước"><ClassicIcon name="arrow-left" size="sm" /></button><button type="button" :disabled="index === uploadedFiles.length - 1" @click="moveImage(index, 1)" title="Đưa xuống sau"><ClassicIcon name="arrow-right" size="sm" /></button><button type="button" class="remove-image" @click="removeFile(index)" title="Xóa ảnh"><ClassicIcon name="trash" size="sm" /></button></div>
          </article>
        </div>
        <div v-else class="no-images">Chưa có ảnh nào. Hãy thêm ít nhất một ảnh để lưu chương.</div>
      </section>

      <div v-if="errorMessage" class="error-alert"><ClassicIcon name="alert" /> {{ errorMessage }}</div>
      <footer class="form-footer">
        <router-link v-if="currentStoryId" :to="{ name: 'AdminChapterList', params: { storyId: currentStoryId } }" class="cancel-btn"><ClassicIcon name="close" size="sm" /> Hủy</router-link>
        <button type="submit" class="save-btn" :disabled="submitting || loading"><ClassicIcon :name="submitting ? 'refresh' : 'check'" size="sm" /> {{ submitting ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo chương" }}</button>
      </footer>
    </form>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { getChapter, createChapter, updateChapter } from "../../../api/chapterApi";
import { uploadMultipleFiles } from "../../../api/uploadApi";
import { resolveImageUrl } from "../../../api/axios";

const props = defineProps({ id: { type: [String, Number], default: null }, storyId: { type: [String, Number], default: null } });
const router = useRouter();
const route = useRoute();
const fileInput = ref(null);
const isEdit = computed(() => !!props.id);
const currentStoryId = ref(props.storyId || route.params.storyId || null);
const loading = ref(false);
const submitting = ref(false);
const errorMessage = ref("");
const uploadedFiles = ref([]);
let imageKey = 0;
const form = reactive({
  storyId: currentStoryId.value ? Number(currentStoryId.value) : null,
  chapterNumber: route.query.nextChapter ? Number(route.query.nextChapter) : 1,
  title: "",
  accessType: 0,
  price: 0,
});

function handleAccessTypeChange() {
  if (form.accessType === 2 && Number(form.price) <= 0) form.price = 10;
  if (form.accessType !== 2) form.price = 0;
}
function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 2);
  return `${(bytes / Math.pow(1024, index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}
function handleFileSelect(event) {
  const files = Array.from(event.target.files || []);
  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    if (file.size > 20 * 1024 * 1024) {
      errorMessage.value = `Ảnh "${file.name}" vượt quá 20 MB.`;
      continue;
    }
    const preview = URL.createObjectURL(file);
    uploadedFiles.value.push({ key: ++imageKey, name: file.name, size: file.size, file, preview, objectUrl: preview, originalUrl: null });
  }
  event.target.value = "";
}
function removeFile(index) {
  const [removed] = uploadedFiles.value.splice(index, 1);
  if (removed?.objectUrl) URL.revokeObjectURL(removed.objectUrl);
}
function moveImage(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= uploadedFiles.value.length) return;
  const items = [...uploadedFiles.value];
  [items[index], items[target]] = [items[target], items[index]];
  uploadedFiles.value = items;
}
function getErrorMessage(err) {
  const status = err.response?.status;
  const data = err.response?.data;
  const message = typeof data === "string" ? data : data?.message || data?.error;
  if (status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403) return "Bạn không có quyền thực hiện thao tác này.";
  if (status === 409) return message || "Số chương đã tồn tại hoặc chương đang được tham chiếu bởi giao dịch.";
  if (status >= 500) return message || "Backend gặp lỗi khi lưu chương. Kiểm tra log Spring Boot.";
  if (!err.response) return "Không kết nối được backend. Kiểm tra máy chủ và proxy.";
  return message || "Lưu dữ liệu chương thất bại.";
}
onMounted(async () => {
  if (!isEdit.value) return;
  loading.value = true;
  try {
    const { data } = await getChapter(props.id);
    if (data.story?.id) {
      currentStoryId.value = Number(data.story.id);
      form.storyId = Number(data.story.id);
    }
    form.chapterNumber = Number(data.chapterNumber);
    form.title = data.title || "";
    form.accessType = Number(data.accessType ?? 0);
    form.price = Number(data.price ?? 0);
    for (const image of data.images || []) {
      const preview = resolveImageUrl(image.imageUrl);
      uploadedFiles.value.push({ key: ++imageKey, name: `Trang ${image.imageOrder}`, size: 0, file: null, preview, objectUrl: null, originalUrl: image.imageUrl });
    }
  } catch (err) {
    errorMessage.value = getErrorMessage(err);
  } finally {
    loading.value = false;
  }
});
onBeforeUnmount(() => {
  uploadedFiles.value.forEach(item => { if (item.objectUrl) URL.revokeObjectURL(item.objectUrl); });
});
async function handleSubmit() {
  errorMessage.value = "";
  const number = Number(form.chapterNumber);
  const price = Number(form.price || 0);
  if (!currentStoryId.value) { errorMessage.value = "Không xác định được truyện cần thêm chương."; return; }
  if (!Number.isFinite(number) || number <= 0) { errorMessage.value = "Số chương phải lớn hơn 0."; return; }
  if (uploadedFiles.value.length === 0) { errorMessage.value = "Vui lòng thêm ít nhất một ảnh nội dung."; return; }
  if (form.accessType === 2 && (!Number.isInteger(price) || price <= 0)) { errorMessage.value = "Giá mở khóa phải là số point nguyên lớn hơn 0."; return; }

  submitting.value = true;
  try {
    const urls = new Array(uploadedFiles.value.length);
    const newFiles = [];
    const positions = [];
    uploadedFiles.value.forEach((item, index) => {
      if (item.file) { newFiles.push(item.file); positions.push(index); }
      else urls[index] = item.originalUrl;
    });
    if (newFiles.length) {
      const uploadResponse = await uploadMultipleFiles(newFiles);
      const uploadedUrls = uploadResponse.data?.urls;
      if (!Array.isArray(uploadedUrls) || uploadedUrls.length !== newFiles.length) {
        throw new Error("Máy chủ tải ảnh không trả về đủ đường dẫn ảnh.");
      }
      uploadedUrls.forEach((url, index) => { urls[positions[index]] = url; });
    }
    const payload = {
      storyId: Number(currentStoryId.value),
      chapterNumber: number,
      title: form.title?.trim() || "",
      accessType: Number(form.accessType),
      price: form.accessType === 2 ? price : 0,
      imageUrls: urls,
    };
    if (isEdit.value) await updateChapter(props.id, payload);
    else await createChapter(payload);
    await router.push({ name: "AdminChapterList", params: { storyId: currentStoryId.value } });
  } catch (err) {
    errorMessage.value = getErrorMessage(err);
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.form-page{width:100%;max-width:1180px;box-sizing:border-box;min-height:100%;margin:0 auto;padding:clamp(20px,3vw,38px) clamp(16px,2.5vw,32px) 48px;background:transparent;color:#29223a;text-align:left}
.form-heading{width:100%;box-sizing:border-box;display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-bottom:22px;border-bottom:1px solid #e9e5f2;margin-bottom:22px}
.back-link{display:block;margin-bottom:17px;color:#8b5cf6;text-decoration:none;font-size:13px;font-weight:700}.eyebrow{margin:0 0 7px;color:#9b8caf;font-size:10px;font-weight:800;letter-spacing:1.6px}
.form-heading h1{margin:0;color:#2c2140;font-size:clamp(25px,3vw,31px);font-weight:800;letter-spacing:-.7px}.subtitle{margin:8px 0 0;color:#82798f;font-size:14px}.form-tag{padding:7px 11px;border-radius:999px;background:#f0eaff;color:#8154d4;font-size:10px;font-weight:800;letter-spacing:1px}
.chapter-form{width:100%;max-width:none;margin:0 auto;box-sizing:border-box;background:#fff;border:1px solid #ebe7f2;border-radius:19px;box-shadow:0 10px 30px #38245b09;overflow:hidden}.form-section{padding:25px 28px;border-bottom:1px solid #f0edf5}.section-heading{display:flex;align-items:center;gap:13px;margin-bottom:22px}.section-number{width:36px;height:36px;display:grid;place-items:center;border-radius:11px;background:#f1eaff;color:#8051df;font-size:12px;font-weight:850}.section-heading h2{margin:0;color:#352a48;font-size:16px}.section-heading p{margin:4px 0 0;color:#9a91a6;font-size:12px}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.field{display:flex;flex-direction:column;gap:8px;color:#51465f;font-size:12px;font-weight:750}.field b{color:#e05278}.field input,.field select{width:100%;height:44px;box-sizing:border-box;padding:0 13px;border:1px solid #e8e3ef;border-radius:10px;background:#fcfbfe;color:#332a42;font:inherit;font-weight:500;outline:none}.field input:focus,.field select:focus{border-color:#a78bfa;box-shadow:0 0 0 3px #8b5cf61a;background:#fff}.field-wide{grid-column:1/-1}.field small{color:#9a91a6;font-size:11px;font-weight:500}.price-input{position:relative}.price-input input{padding-right:72px}.price-input strong{position:absolute;right:13px;top:50%;transform:translateY(-50%);color:#8b50d6;font-size:10px}
.access-preview{display:flex;align-items:center;gap:12px;margin-top:20px;padding:13px 15px;border-radius:12px;background:#eef9f2;color:#25814b}.access-preview>span{font-size:19px}.access-preview strong,.access-preview small{display:block}.access-preview strong{font-size:12px}.access-preview small{margin-top:3px;font-size:11px;opacity:.8}.access-preview.paid{background:#f4edff;color:#8150ce}.access-preview.private{background:#fff6e6;color:#a87421}
.hidden-input{display:none}.drop-zone{width:100%;min-height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;border:1.5px dashed #c9b8ee;border-radius:14px;background:#fbf9ff;color:#5b4a76;cursor:pointer;transition:.2s}.drop-zone:hover{border-color:#8b5cf6;background:#f7f2ff}.upload-symbol{width:35px;height:35px;display:grid;place-items:center;border-radius:11px;background:#eee6ff;color:#8051df;font-size:22px;font-weight:800}.drop-zone strong{font-size:13px}.drop-zone small{color:#9a91a6;font-size:11px}
.image-toolbar{display:flex;justify-content:space-between;gap:12px;margin:20px 0 12px}.image-toolbar strong{color:#443754;font-size:12px}.image-toolbar small{color:#9a91a6;font-size:11px}.image-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}.image-card{overflow:hidden;border:1px solid #ece7f3;border-radius:13px;background:#fff}.image-preview{position:relative;height:150px;background:#f5f2f8}.image-preview img{width:100%;height:100%;object-fit:contain}.image-preview span{position:absolute;left:8px;top:8px;padding:4px 7px;border-radius:6px;background:#29223ac9;color:#fff;font-size:9px;font-weight:800}.image-meta{display:flex;flex-direction:column;gap:4px;padding:10px 11px 5px}.image-meta strong{overflow:hidden;color:#50445e;font-size:11px;text-overflow:ellipsis;white-space:nowrap}.image-meta small{color:#a39aaa;font-size:10px}.image-actions{display:flex;gap:6px;padding:7px 10px 10px}.image-actions button{width:27px;height:27px;border:1px solid #eae5f1;border-radius:7px;background:#faf9fc;color:#76678b;font-weight:800;cursor:pointer}.image-actions button:disabled{opacity:.35;cursor:not-allowed}.image-actions .remove-image{margin-left:auto;border-color:#ffe0e5;background:#fff2f3;color:#d64b68}.no-images{padding:22px;text-align:center;border:1px dashed #e4deed;border-radius:12px;color:#a198aa;font-size:12px}
.error-alert{margin:18px 28px 0;padding:12px 14px;border:1px solid #ffd5dc;border-radius:10px;background:#fff3f4;color:#bd4059;font-size:12px}.form-footer{display:flex;justify-content:flex-end;gap:10px;padding:20px 28px;background:#fcfbfe}.cancel-btn,.save-btn{display:inline-flex;align-items:center;justify-content:center;min-width:105px;padding:11px 17px;border-radius:10px;font-size:12px;font-weight:800;text-decoration:none;cursor:pointer}.cancel-btn{border:1px solid #e7e1ee;background:#fff;color:#766b84}.save-btn{border:0;background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;box-shadow:0 7px 17px #9b5de52a}.save-btn:disabled{opacity:.6;cursor:wait}.state-card{padding:40px;background:#fff;border:1px solid #eeeaf5;border-radius:16px;color:#7e718f;text-align:center}
@media(max-width:650px){.form-page{padding:18px 12px 30px}.chapter-form{width:100%}.form-page{padding:18px 14px}.form-heading{align-items:flex-start;flex-direction:column}.form-section{padding:20px 16px}.form-grid{grid-template-columns:1fr}.field-wide{grid-column:auto}.image-toolbar{flex-direction:column;gap:5px}.form-footer{padding:16px}.cancel-btn,.save-btn{flex:1}}

/* Theme-aware admin chapter form: keep contrast consistent in both modes. */
:global(html[data-theme="dark"] .form-page) { background:#1d1a26 !important; color:#e9e3f0 !important; }
:global(html[data-theme="dark"] .form-heading h1),
:global(html[data-theme="dark"] .section-heading h2),
:global(html[data-theme="dark"] .field),
:global(html[data-theme="dark"] .image-toolbar strong) { color:#eee8f5 !important; }
:global(html[data-theme="dark"] .eyebrow),
:global(html[data-theme="dark"] .subtitle),
:global(html[data-theme="dark"] .section-heading p),
:global(html[data-theme="dark"] .field small),
:global(html[data-theme="dark"] .image-toolbar small) { color:#b8aec6 !important; }
:global(html[data-theme="dark"] .form-heading) { border-bottom-color:#40394e !important; }
:global(html[data-theme="dark"] .form-tag),
:global(html[data-theme="dark"] .section-number) { background:#393047 !important; color:#d5c3f2 !important; }
:global(html[data-theme="dark"] .chapter-form),
:global(html[data-theme="dark"] .state-card) { background:#282333 !important; border-color:#40394e !important; color:#e9e3f0 !important; box-shadow:none !important; }
:global(html[data-theme="dark"] .form-section) { border-bottom-color:#40394e !important; }
:global(html[data-theme="dark"] .field input),
:global(html[data-theme="dark"] .field select) { background:#332d40 !important; color:#f0ebf6 !important; border-color:#514762 !important; color-scheme:dark; }
:global(html[data-theme="dark"] .field input::placeholder) { color:#a99eb8 !important; }
:global(html[data-theme="dark"] .access-preview) { background:#20392f !important; color:#a9e2c0 !important; }
:global(html[data-theme="dark"] .access-preview.paid) { background:#3a2d4c !important; color:#d7c1fa !important; }
:global(html[data-theme="dark"] .access-preview.private) { background:#443824 !important; color:#f0d29a !important; }
:global(html[data-theme="dark"] .drop-zone) { background:#302a3c !important; border-color:#625576 !important; color:#e5dcef !important; }
:global(html[data-theme="dark"] .drop-zone small),
:global(html[data-theme="dark"] .no-images) { color:#b8aec6 !important; }
:global(html[data-theme="dark"] .image-card) { background:#302a3c !important; border-color:#514762 !important; }
:global(html[data-theme="dark"] .image-preview) { background:#211d2a !important; }
:global(html[data-theme="dark"] .image-meta strong) { color:#eee8f5 !important; }
:global(html[data-theme="dark"] .image-actions button) { background:#40364e !important; border-color:#5b4e6b !important; color:#e5dcef !important; }
:global(html[data-theme="dark"] .form-footer) { background:#211d2a !important; }
:global(html[data-theme="dark"] .cancel-btn) { background:#332d40 !important; border-color:#514762 !important; color:#e5dcef !important; }
:global(html[data-theme="dark"] .error-alert) { background:#422832 !important; border-color:#71404e !important; color:#ffc1ca !important; }

</style>
