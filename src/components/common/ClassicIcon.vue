<template>
  <svg
    class="classic-icon"
    :class="sizeClass"
    xmlns="http://www.w3.org/2000/svg"
    :viewBox="viewBox"
     :width="typeof size === 'number' ? size : undefined"
    :height="typeof size === 'number' ? size : undefined"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(path, index) in paths" :key="index" :d="path" />
  </svg>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 18 },
});

const icons = {
  home: ["M12 3 2.5 11h2.2v9h5.4v-5.8h3.8V20h5.4v-9h2.2L12 3z"],
  dashboard: ["M3 3h8v8H3V3zm10 0h8v5h-8V3zM3 13h8v8H3v-8zm10-3h8v11h-8V10z"],
  book: ["M4 3.5A2.5 2.5 0 0 1 6.5 1H21v18H6.5A2.5 2.5 0 0 0 4 21.5v-18zM2 5v15a3 3 0 0 0 3 3h16v-2H5a1 1 0 0 1 0-2h14V3H5a3 3 0 0 0-3 2z"],
  books: ["M3 3h5v18H3V3zm6-1h5v19H9V2zm6 3h6v15h-6V5z"],
  tag: ["M3 4a1 1 0 0 1 1-1h7l10 10-7 7L4 10V4zm4 2.5A1.5 1.5 0 1 0 7 9.5a1.5 1.5 0 0 0 0-3z"],
  users: ["M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8-1a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1 20v-2c0-3 4-5 8-5s8 2 8 5v2H1zm16-7c3 0 6 1.5 6 4v3h-4v-2c0-2-1-3.8-2.8-5z"],
  user: ["M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-9 10a9 9 0 0 1 18 0H3z"],
  crown: ["m2 7 5 4 5-8 5 8 5-4-2 13H4L2 7zm4 11h12l.5-3H5.5l.5 3z"],
  chart: ["M3 3h2v16h16v2H3V3zm4 9 4-4 3 3 5-6 1.5 1.3-6.4 7.6-3-3-2.7 2.7L7 12z"],
  rocket: ["M14 3c3-2 6-2 7-2 0 1 0 4-2 7l-5 5-5-5 5-5zM8 9l4 4-5 5-3-1 1-3 3-5zm6 6 3 3-1 3-3 1-1-3 2-4zM5 18l1 1-3 3H1l1-2 3-2z"],
  plus: ["M10 2h4v8h8v4h-8v8h-4v-8H2v-4h8V2z"],
  edit: ["M3 17.3 16.8 3.5a2.4 2.4 0 0 1 3.4 0l.3.3a2.4 2.4 0 0 1 0 3.4L6.7 21H3v-3.7zM14.5 5.8l3.7 3.7"],
  trash: ["M6 7h12l-1 14H7L6 7zm2-4h8l1 2h4v2H3V5h4l1-2z"],
  search: ["M10.5 2a8.5 8.5 0 1 0 5.3 15.1l5.1 5.1 1.4-1.4-5.1-5.1A8.5 8.5 0 0 0 10.5 2zm0 2a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z"],
  lock: ["M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10h2zm2 0h8V7a4 4 0 0 0-8 0v3z"],
  unlock: ["M6 10V7a6 6 0 0 1 11.8-1.5l-2 .5A4 4 0 0 0 8 7v3h12v12H4V10h2z"],
  eye: ["M12 5c-5 0-9 4.2-11 7 2 2.8 6 7 11 7s9-4.2 11-7c-2-2.8-6-7-11-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"],
  "eye-off": ["m3 2 19 19-1.4 1.4-4-4A12 12 0 0 1 12 20C7 20 3 16 1 12c1-1.5 2.4-3 4-4L1.6 3.4 3 2zm9 5a5 5 0 0 1 5 5c0 .6-.1 1.1-.3 1.6l-6.3-6.3c.5-.2 1-.3 1.6-.3zM12 4c5 0 9 4 11 8-.8 1.1-1.7 2.2-2.8 3.1l-3-3A5 5 0 0 0 12 7c-.5 0-1 .1-1.5.2L8.7 5.4A12 12 0 0 1 12 4z"],
  shield: ["M12 2 21 5v6c0 5.5-3.8 9.5-9 11-5.2-1.5-9-5.5-9-11V5l9-3zm-1 13 6-6-1.5-1.5L11 12l-2.5-2.5L7 11l4 4z"],
  key: ["M14 3a7 7 0 0 0-6.7 9L1 18.3V23h5v-3h3v-3h3.3A7 7 0 1 0 14 3zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"],
  mail: ["M2 5h20v14H2V5zm10 7L4 7v10h16V7l-8 5zm0-2 6.5-3h-13L12 10z"],
  wallet: ["M3 4h18a2 2 0 0 1 2 2v14H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0-2h16v2H3V2zm12 9a2 2 0 1 0 0 4h6v-4h-6z"],
  coin: ["M12 2C6 2 2 4.2 2 7v10c0 2.8 4 5 10 5s10-2.2 10-5V7c0-2.8-4-5-10-5zm0 2c4.8 0 8 1.7 8 3s-3.2 3-8 3-8-1.7-8-3 3.2-3 8-3zm0 16c-4.8 0-8-1.7-8-3v-2c1.8 1.3 4.8 2 8 2s6.2-.7 8-2v2c0 1.3-3.2 3-8 3z"],
  heart: ["M12 21S2 15 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5C22 15 12 21 12 21z"],
  info: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"],
  alert: ["M12 2 1 21h22L12 2zm-1 7h2v6h-2V9zm0 8h2v2h-2v-2z"],
  "arrow-up": ["M11 20V7.8l-5.6 5.6L4 12l8-8 8 8-1.4 1.4L13 7.8V20h-2z"],
  "arrow-down": ["M11 4v12.2l-5.6-5.6L4 12l8 8 8-8-1.4-1.4L13 16.2V4h-2z"],
  "arrow-left": ["M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2z"],
  "arrow-right": ["M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4v-2z"],
  "chevron-down": ["m5 8 7 7 7-7-1.4-1.4L12 12.2 6.4 6.6 5 8z"],
  "credit-card": ["M2 4h20v16H2V4zm2 4v2h16V8H4zm0 7v2h6v-2H4z"],
  filter: ["M3 4h18l-7 8v7l-4 2v-9L3 4z"],
  calendar: ["M4 3h2v3h12V3h2v3h2v15H2V6h2V3zm-0 8v8h16v-8H4z"],
  upload: ["M11 16V7L7 11 5.6 9.6 12 3l6.4 6.6L17 11l-4-4v9h-2zM3 18h18v3H3v-3z"],
  download: ["M11 3h2v9l4-4 1.4 1.4L12 15l-6.4-5.6L7 8l4 4V3zM3 18h18v3H3v-3z"],
  check: ["m9 16-4-4-1.4 1.4L9 19l12-12-1.4-1.4L9 16z"],
  close: ["m6 4 6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6-6-6 2-2z"],
  refresh: ["M12 4a8 8 0 0 1 7.7 6h-2.1A6 6 0 1 0 18 14h2.1A8 8 0 1 1 12 4zm7-2v6h-6l2.2-2.2L19 2z"],
  menu: ["M3 5h18v2H3V5zm0 6h18v2H3v-2zm0 6h18v2H3v-2z"],
  logout: ["M10 3H3v18h7v-2H5V5h5V3zm5 4-1.4 1.4 2.6 2.6H8v2h8.2l-2.6 2.6L15 17l6-6-6-4z"],
  login: ["M14 7 12.6 8.4l2.6 2.6H7v2h8.2l-2.6 2.6L14 17l6-6-6-4zM3 3h7v2H5v14h5v2H3V3z"],
  star: ["m12 2 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8L2.2 9.2l6.8-1L12 2z"],
  gift: ["M3 9h18v12H3V9zm-1-5h20v4H2V4zm8 0c0-2-3-3-4-1s1 3 4 3V4zm2 0c0-2 3-3 4-1s-1 3-4 3V4z"],
  image: ["M3 3h18v18H3V3zm2 2v14h14V5H5zm3 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm-1 9 3.5-4 2.5 3 2-2 3 3H7z"],
  comment: ["M3 3h18v14H8l-5 4V3zm4 5v2h10V8H7zm0 4v2h7v-2H7z"],
  moon: ["M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4z"],
  sun: ["M12 3V1h2v2h-2zm0 20v-2h2v2h-2zM3 11H1v2h2v-2zm20 0h-2v2h2v-2zM5.1 6.5 3.7 5.1l1.4-1.4 1.4 1.4-1.4 1.4zm14.2 14.2-1.4-1.4 1.4-1.4 1.4 1.4-1.4 1.4zM18.9 6.5l-1.4-1.4 1.4-1.4 1.4 1.4-1.4 1.4zM5.1 20.7l-1.4-1.4 1.4-1.4 1.4 1.4-1.4 1.4zM13 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"],
};

const paths = computed(() => icons[props.name] || icons.info);
const viewBox = "0 0 24 24";
const sizeClass = computed(() => typeof props.size === "string" ? `classic-icon--${props.size}` : "");
</script>

<style scoped>
.classic-icon{display:inline-block;flex:0 0 auto;vertical-align:-.16em;line-height:1;fill:currentColor}
.classic-icon--xs{width:12px;height:12px}.classic-icon--sm{width:15px;height:15px}.classic-icon--md{width:18px;height:18px}.classic-icon--lg{width:22px;height:22px}.classic-icon--xl{width:30px;height:30px}
</style>
