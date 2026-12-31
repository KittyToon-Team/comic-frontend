import api from "./axios";

export const getWallet = () => api.get("/wallet");

export const getWalletTransactions = () => api.get("/wallet/transactions");

export const getTopupPackages = () => api.get("/topup/packages");

export const createTopupOrder = (packageId) =>
  api.post("/topup/orders", { packageId });

export const confirmMockTopup = (orderId) =>
  api.post("/topup/mock/confirm", { orderId });

export const unlockChapter = (chapterId) =>
  api.post(`/chapters/${chapterId}/unlock`);
