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
