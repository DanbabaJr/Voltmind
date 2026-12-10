import test from "node:test";
import assert from "node:assert/strict";
import { horizonErrorMessage, isRetryableHorizonStatus, isStellarPublicKey, isTransactionHash, retryDelayMs } from "../assets/explorer-utils.mjs";

test("accepts a correctly shaped Stellar public key", () => {
  assert.equal(isStellarPublicKey("GBRTWTVW65NO4AER7W6G5CTVWGZCLQJIKJTAX523Q5GPU6TNJONXOR23"), true);
});
test("rejects secret keys and malformed keys while trimming surrounding whitespace", () => {
  assert.equal(isStellarPublicKey("S" + "A".repeat(55)), false);
  assert.equal(isStellarPublicKey("G" + "A".repeat(54)), false);
  assert.equal(isStellarPublicKey("  " + "G" + "A".repeat(55) + "  "), true);
});
test("accepts only 64-character hexadecimal transaction hashes", () => {
  assert.equal(isTransactionHash("a".repeat(64)), true);
  assert.equal(isTransactionHash("F".repeat(64)), true);
  assert.equal(isTransactionHash("g".repeat(64)), false);
  assert.equal(isTransactionHash("a".repeat(63)), false);
});
test("classifies transient Horizon statuses for a single bounded retry", () => {
  for (const status of [429, 502, 503, 504]) assert.equal(isRetryableHorizonStatus(status), true);
  for (const status of [400, 401, 404, 500, 501]) assert.equal(isRetryableHorizonStatus(status), false);
});
test("maps common Horizon failures to actionable messages", () => {
  assert.match(horizonErrorMessage(400), /Check the identifier/);
  assert.match(horizonErrorMessage(404), /No matching record/);
  assert.match(horizonErrorMessage(429), /rate-limiting/);
  assert.match(horizonErrorMessage(503), /temporarily unavailable/);
  assert.match(horizonErrorMessage(401), /request failed/);
});
test("bounds numeric Retry-After values to three seconds", () => {
  assert.equal(retryDelayMs("2"), 2000);
  assert.equal(retryDelayMs("10"), 3000);
  assert.equal(retryDelayMs("0"), 800);
  assert.equal(retryDelayMs("invalid"), 800);
});
test("supports HTTP-date Retry-After values without unbounded waits", () => {
  const now = Date.parse("2026-12-10T12:00:00Z");
  assert.equal(retryDelayMs("Thu, 10 Dec 2026 12:00:02 GMT", now), 2000);
  assert.equal(retryDelayMs("Thu, 10 Dec 2026 12:01:00 GMT", now), 3000);
  assert.equal(retryDelayMs("Thu, 10 Dec 2026 11:59:00 GMT", now), 0);
});

test("extracts payment sender, recipient, and native amount", async () => {
  const { operationDetails } = await import("../assets/explorer-utils.mjs");
  const details = operationDetails({ type: "payment", from: "GFROM", to: "GTO", amount: "12.5000000", asset_type: "native" });
  assert.deepEqual(details.map((item) => item.label), ["From", "To", "Amount"]);
  assert.equal(details[2].value, "12.5000000 XLM");
});
test("extracts trustline and nested asset-path details", async () => {
  const { operationDetails } = await import("../assets/explorer-utils.mjs");
  const details = operationDetails({ type: "change_trust", asset_code: "USD", asset_issuer: "GISSUER", limit: "1000", path: ["XLM", "USD"] });
  assert.equal(details.find((item) => item.label === "Asset code").value, "USD");
  assert.equal(details.find((item) => item.label === "Asset issuer").value, "GISSUER");
  assert.equal(details.find((item) => item.label === "Asset path").value, '["XLM","USD"]');
  assert.deepEqual(operationDetails({ type: "manage_data" }), [{ label: "Operation type", value: "manage data" }]);
});

test("calculates minimum balance from live reserve and sponsorship counters", async () => {
  const { estimateMinimumBalance } = await import("../assets/explorer-utils.mjs");
  assert.deepEqual(estimateMinimumBalance({ subentry_count: 3, num_sponsoring: 2, num_sponsored: 1 }, "5000000"), {
    baseReserveXlm: 0.5, reserveUnits: 6, minimumBalanceXlm: 3
  });
  assert.equal(estimateMinimumBalance({ subentry_count: 0 }, 0), null);
  assert.equal(estimateMinimumBalance({ subentry_count: 0 }, "invalid"), null);
});
