export const isStellarPublicKey = (value) => /^G[A-Z2-7]{55}$/.test(String(value ?? "").trim());
export const isTransactionHash = (value) => /^[a-fA-F0-9]{64}$/.test(String(value ?? "").trim());
export const isRetryableHorizonStatus = (status) => [429, 502, 503, 504].includes(Number(status));
export const retryDelayMs = (retryAfter, now = Date.now()) => {
  if (retryAfter == null || retryAfter === "") return 800;
  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds === 0 ? 800 : Math.min(seconds * 1000, 3000);
  const timestamp = Date.parse(retryAfter);
  if (Number.isFinite(timestamp)) return Math.max(0, Math.min(timestamp - now, 3000));
  return 800;
};
export const horizonErrorMessage = (status) => {
  const code = Number(status);
  if (code === 400) return "Horizon could not understand this request. Check the identifier and try again.";
  if (code === 404) return "No matching record was found on Stellar testnet. Check the identifier and network.";
  if (code === 429) return "Stellar Horizon is rate-limiting requests. Wait a moment before trying again.";
  if (code >= 500) return "Stellar Horizon is temporarily unavailable. Please try again shortly.";
  return "The Stellar Horizon request failed. Please try again.";
};
