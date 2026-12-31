<template>
  <div class="page-shell">
    <div class="header-section">
      <router-link :to="{ name: 'AdminStoryList' }" class="back-link">
        <ClassicIcon name="arrow-left" size="sm" /> Quay lại danh sách truyện
      </router-link>
      <h2><ClassicIcon :name="isEdit ? 'edit' : 'plus'" /> {{ isEdit ? "Chỉnh sửa truyện" : "Thêm bộ truyện mới" }}</h2>
    </div>

    <div v-if="loading" class="status-message loading">
      <span class="spinner"></span> Đang tải thông tin truyện...
    </div>

    <form v-else class="story-form" @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="title">Tên bộ truyện <span class="required">*</span></label>
        <input
            id="title"
            v-model="form.title"
            placeholder="Nhập tên truyện..."
            required
        />
      </div>

      <div class="form-group">
        <label for="author">Tác giả</label>
        <input
            id="author"
            v-model="form.author"
            placeholder="Tên tác giả hoặc nhóm dịch..."
        />
      </div>

      <div class="form-group">
        <label for="description">Mô tả chi tiết truyện</label>
        <textarea
            id="description"
            v-model="form.description"
            rows="5"
            placeholder="Viết tóm tắt nội dung câu chuyện tại đây..."
        ></textarea>
      </div>

      <div class="form-group">
        <label for="cover">Đường dẫn ảnh bìa (URL)</label>
        <div class="upload-wrapper">
          <input type="file" accept="image/*" @change="handleCoverUpload" ref="coverFileInput" style="display: none;" />
          <button type="button" class="btn-upload" @click="$refs.coverFileInput.click()" :disabled="uploadingCover"><ClassicIcon name="upload" size="sm" />
            {{ uploadingCover ? 'Đang tải lên...' : 'Tải ảnh lên từ máy' }}
          </button>
          <input
              id="cover"
              v-model="form.coverImageUrl"
              placeholder="Hoặc nhập URL ảnh..."
          />
        </div>

        <div v-if="form.coverImageUrl" class="preview-box">
          <p class="preview-label">Xem trước ảnh bìa:</p>
          <img :src="resolveImageUrl(form.coverImageUrl)" class="preview-img" alt="preview" />
        </div>
      </div>

      <div class="form-group">
        <label>Chọn thể loại truyện</label>
        <span class="label-desc">Tích chọn một hoặc nhiều thể loại phù hợp với nội dung truyện.</span>

        <div class="categories-checkbox-group">
          <label v-for="cat in availableCategories" :key="cat.id" class="checkbox-item">
            <input
                type="checkbox"
                :value="cat.id"
                v-model="form.categoryIds"
            />
            <span class="checkbox-text">{{ cat.name }}</span>
          </label>
        </div>
      </div>

      <div class="form-group">
        <label for="status">Trạng thái phát hành</label>
        <select id="status" v-model="form.status">
          <option value="Đang ra">Đang ra</option>
          <option value="Hoàn thành">✅ Hoàn thành</option>
          <option value="Tạm ngưng">⏳ Tạm ngưng</option>
        </select>
      </div>

      <div v-if="errorMessage" class="status-message error">
        <ClassicIcon name="alert" /> {{ errorMessage }}
      </div>

      <div class="form-actions">
        <button type="submit" class="btn-submit" :disabled="submitting"><ClassicIcon :name="submitting ? 'refresh' : 'check'" size="sm" /> 
          {{ submitting ? "Đang xử lý..." : isEdit ? "Cập nhật dữ liệu" : "Tạo truyện mới" }}
        </button>
        <router-link :to="{ name: 'AdminStoryList' }" class="btn-cancel">
          Hủy bỏ
        </router-link>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { getStory, createStory, updateStory, getCategories} from "../../../api/storyApi";
import { uploadSingleFile } from "../../../api/uploadApi";
import { resolveImageUrl } from "../../../api/axios";

const props = defineProps({
  id: { type: [String, Number], default: null },
});

const router = useRouter();
const isEdit = computed(() => !!props.id);

const loading = ref(false);
const submitting = ref(false);
const errorMessage = ref("");
const uploadingCover = ref(false);

const availableCategories = ref([]);

const form = reactive({
  title: "",
  author: "",
  description: "",
  coverImageUrl: "",
  status: "Đang ra",
  categoryIds: []
});

onMounted(async () => {
  try {
    const catRes = await getCategories();
    availableCategories.value = catRes.data;
  } catch(err) {
    console.error("Không tải được danh mục");
  }

  if (isEdit.value) {
    loading.value = true;
    try {
      const res = await getStory(props.id);
      Object.assign(form, res.data);
      if(res.data.categories) {
        form.categoryIds = res.data.categories.map(c => c.id);
      }
    } catch (err) {
      errorMessage.value = "Không thể lấy dữ liệu bộ truyện này từ hệ thống.";
    } finally {
      loading.value = false;
    }
  }
});

async function handleSubmit() {
  submitting.value = true;
  errorMessage.value = "";
  try {
    if (isEdit.value) {
      await updateStory(props.id, form);
    } else {
      await createStory(form);
    }
    router.push({ name: "AdminStoryList" });
  } catch (err) {
    errorMessage.value = err.response?.data?.message || "Lưu thông tin thất bại. Vui lòng kiểm tra lại.";
  } finally {
    submitting.value = false;
  }
}

const handleCoverUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  uploadingCover.value = true;
  errorMessage.value = "";
  try {
    const res = await uploadSingleFile(file);
    form.coverImageUrl = res.data.url;
  } catch (error) {
    errorMessage.value = "Lỗi khi tải ảnh lên. Vui lòng thử lại.";
    console.error(error);
  } finally {
    uploadingCover.value = false;
    event.target.value = "";
  }
};

</script>

<style scoped>
.page-shell {
  width:100%;
  max-width:1080px;
  box-sizing:border-box;
  margin:0 auto;
  padding:32px clamp(18px, 3vw, 36px) 48px;
  min-height:100%;
  background:transparent;
  color:var(--admin-text,#302b38);
  text-align:left;
}
.header-section {
  width:100%;
  margin:0 0 24px;
  padding:0 0 18px;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  border-bottom:1px solid var(--admin-border,#e5e1e9);
}
.back-link { display:inline-flex; align-items:center; gap:6px; margin-bottom:12px; color:var(--admin-accent,#796895); text-decoration:none; font-size:13px; font-weight:650; }
.back-link:hover { color:#66547f; text-decoration:underline; }
.header-section h2 { display:flex; align-items:center; gap:9px; margin:0; color:var(--admin-text,#302b38); font-size:25px; line-height:1.3; font-weight:730; }
.story-form {
  width:100%;
  max-width:none;
  box-sizing:border-box;
  padding:clamp(20px, 2.5vw, 32px);
  background:var(--admin-panel,#fff);
  border:1px solid var(--admin-border,#e5e1e9);
  border-radius:5px;
  box-shadow:0 2px 8px rgba(35,29,44,.035);
}
.form-group { display:flex; flex-direction:column; align-items:stretch; width:100%; margin-bottom:21px; }
.form-group label { margin-bottom:8px; color:var(--admin-text,#514a5d); font-size:13px; font-weight:650; }
.required { color:#b45b68; }
.form-group input,.form-group textarea,.form-group select {
  display:block; width:100%; min-height:42px; box-sizing:border-box; padding:10px 12px;
  border:1px solid var(--admin-border,#dcd7e3); border-radius:4px;
  background:var(--admin-input,#fff); color:var(--admin-text,#302b38);
  font-family:inherit; font-size:13px; outline:none;
  transition:border-color .15s,box-shadow .15s;
}
.form-group textarea { min-height:130px; resize:vertical; line-height:1.55; }
.form-group input:focus,.form-group textarea:focus,.form-group select:focus {
  border-color:#8875ad; box-shadow:0 0 0 2px rgba(136,117,173,.12);
}
.upload-wrapper { display:grid; grid-template-columns:auto minmax(0,1fr); gap:10px; width:100%; }
.btn-upload {
  min-height:42px; padding:9px 14px; border:1px solid #d9d1e2; border-radius:4px;
  background:var(--admin-soft,#f3f0f6); color:var(--admin-accent,#66547f);
  font-size:12px; font-weight:650; cursor:pointer; white-space:nowrap;
}
.btn-upload:hover:not(:disabled) { background:#eae4f1; }
.btn-upload:disabled { opacity:.6; cursor:not-allowed; }
.preview-box { display:flex; flex-direction:column; align-items:flex-start; gap:7px; margin-top:14px; }
.preview-label { margin:0; color:var(--admin-muted,#777180); font-size:12px; font-weight:600; }
.preview-img { width:112px; height:154px; object-fit:cover; border:1px solid var(--admin-border,#e5e1e9); border-radius:4px; }
.label-desc { margin:-1px 0 10px; color:var(--admin-muted,#777180); font-size:12px; line-height:1.5; }
.categories-checkbox-group {
  display:flex; flex-wrap:wrap; gap:8px; width:100%; box-sizing:border-box;
  padding:14px; border:1px solid var(--admin-border,#e5e1e9); border-radius:4px;
  background:var(--admin-soft,#f7f5f9);
}
.checkbox-item {
  display:inline-flex; align-items:center; gap:7px; padding:8px 11px;
  border:1px solid var(--admin-border,#e1dce6); border-radius:4px;
  background:var(--admin-panel,#fff); color:var(--admin-text,#514a5d);
  cursor:pointer; user-select:none; transition:border-color .15s,background .15s;
}
.checkbox-item:hover { border-color:#b9accb; background:var(--admin-soft,#f3f0f6); }
.checkbox-item input[type="checkbox"] { width:14px; height:14px; margin:0; accent-color:#796895; cursor:pointer; }
.checkbox-text { color:inherit; font-size:12px; font-weight:600; }
.form-actions { display:flex; align-items:center; gap:9px; margin-top:26px; padding-top:20px; border-top:1px solid var(--admin-line,#eeebf1); }
.btn-submit,.btn-cancel {
  display:inline-flex; align-items:center; justify-content:center; min-height:38px;
  padding:9px 17px; border-radius:4px; font-size:12px; font-weight:700; cursor:pointer;
}
.btn-submit { border:1px solid #796895; background:#796895; color:#fff; }
.btn-submit:hover:not(:disabled) { background:#66547f; }
.btn-submit:disabled { background:#c9c3d0; border-color:#c9c3d0; color:#fff; cursor:not-allowed; }
.btn-cancel { border:1px solid var(--admin-border,#ddd8e2); background:var(--admin-panel,#fff); color:var(--admin-text,#514a5d); text-decoration:none; }
.btn-cancel:hover { background:var(--admin-soft,#f3f0f6); }
.status-message { width:100%; box-sizing:border-box; margin-top:16px; padding:12px 14px; border:1px solid var(--admin-border,#e5e1e9); border-radius:4px; font-size:13px; }
.status-message.error { background:#f8eeee; color:#a94e5b; border-color:#ecd5d8; }
.status-message.loading { color:var(--admin-muted,#777180); font-weight:600; }
.spinner { display:inline-block; width:15px; height:15px; border:2px solid #ddd6e7; border-top-color:#796895; border-radius:50%; animation:spin .8s linear infinite; vertical-align:middle; }
@keyframes spin { to { transform:rotate(360deg); } }
@media (max-width:700px) {
  .page-shell { padding:20px 14px 32px; }
  .header-section h2 { font-size:21px; }
  .story-form { padding:18px 15px; }
  .upload-wrapper { grid-template-columns:1fr; }
  .btn-upload { justify-self:start; }
  .form-actions { flex-wrap:wrap; }
}
</style>