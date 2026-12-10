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


const OPERATION_FIELDS = [
  ["source_account", "Operation source"], ["from", "From"], ["to", "To"],
  ["funder", "Funder"], ["account", "Account"], ["trustor", "Trustor"],
  ["asset", "Asset"], ["asset_code", "Asset code"], ["asset_issuer", "Asset issuer"],
  ["amount", "Amount"], ["starting_balance", "Starting balance (XLM)"],
  ["limit", "Trustline limit"], ["buying", "Buying"], ["selling", "Selling"],
  ["price", "Price"], ["offer_id", "Offer ID"], ["claimable_balance_id", "Claimable balance ID"],
  ["claimant", "Claimant"], ["destination", "Destination"], ["home_domain", "Home domain"],
  ["signer_key", "Signer key"], ["weight", "Weight"], ["master_key_weight", "Master key weight"],
  ["low_threshold", "Low threshold"], ["med_threshold", "Medium threshold"],
  ["high_threshold", "High threshold"], ["data_name", "Data name"], ["path", "Asset path"],
  ["bump_to", "Bumped sequence"]
];

export const operationDetails = (operation) => {
  const details = [];
  for (const [field, label] of OPERATION_FIELDS) {
    const value = operation?.[field];
    if (value == null || value === "") continue;
    details.push({ label, value: typeof value === "object" ? JSON.stringify(value) : String(value) });
  }
  if (operation?.asset_type === "native" && operation?.amount != null) {
    const amount = details.find((item) => item.label === "Amount");
    if (amount) amount.value += " XLM";
  }
  if (!details.length && operation?.type) {
    details.push({ label: "Operation type", value: String(operation.type).replaceAll("_", " ") });
  }
  return details;
};

export const estimateMinimumBalance = (account, baseReserveInStroops) => {
  const baseReserve = Number(baseReserveInStroops) / 10000000;
  if (!Number.isFinite(baseReserve) || baseReserve <= 0) return null;
  const subentries = Number(account?.subentry_count ?? 0);
  const sponsoring = Number(account?.num_sponsoring ?? 0);
  const sponsored = Number(account?.num_sponsored ?? 0);
  if (![subentries, sponsoring, sponsored].every(Number.isFinite)) return null;
  const reserveUnits = Math.max(0, 2 + subentries + sponsoring - sponsored);
  return { baseReserveXlm: baseReserve, reserveUnits, minimumBalanceXlm: reserveUnits * baseReserve };
};
