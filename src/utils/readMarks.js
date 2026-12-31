// Đánh dấu chương đã đọc, lưu trên trình duyệt theo từng tài khoản.
function key() {
  try {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    return `kittytoon-read-${user?.id ?? "guest"}`;
  } catch {
    return "kittytoon-read-guest";
  }
}

export function getReadChapterIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(key())) || []);
  } catch {
    return new Set();
  }
}

export function markChapterRead(chapterId) {
  const ids = getReadChapterIds();
  ids.add(Number(chapterId));
  try {
    localStorage.setItem(key(), JSON.stringify([...ids]));
  } catch {
    // Trình duyệt chặn lưu trữ: bỏ qua
  }
}
