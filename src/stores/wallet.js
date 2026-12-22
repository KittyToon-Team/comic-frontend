import { defineStore } from "pinia";
import { ref } from "vue";
import { getWallet } from "../api/walletApi";

export const useWalletStore = defineStore("wallet", () => {
  const points = ref(0);
  const loading = ref(false);
  const loaded = ref(false);

  async function fetchBalance() {
    let user = null;
    try {
      const raw = localStorage.getItem("currentUser");
      user = raw ? JSON.parse(raw) : null;
    } catch {
      reset();
      return 0;
    }
    if (!user?.token) {
      reset();
      return 0;
    }

    loading.value = true;
    try {
      const res = await getWallet();
      points.value = Number(res.data?.points ?? 0);
      loaded.value = true;
      return points.value;
    } catch (err) {
      console.error("Không thể tải số dư point:", err);
      return points.value;
    } finally {
      loading.value = false;
    }
  }

  function setPoints(newPoints) {
    points.value = Number(newPoints ?? 0);
    loaded.value = true;
  }

  function reset() {
    points.value = 0;
    loaded.value = false;
  }

  return {
    points,
    loading,
    loaded,
    fetchBalance,
    setPoints,
    reset,
  };
});
