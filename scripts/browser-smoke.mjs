import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = process.env.VOLT_MIND_BASE_URL || "http://127.0.0.1:4173";
const sampleAccount = "GBRTWTVW65NO4AER7W6G5CTVWGZCLQJIKJTAX523";
const horizon = "https://horizon-testnet.stellar.org";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
const pageErrors = [];

page.on("pageerror", (error) => pageErrors.push(error.message));

try {
  await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
  assert.match(await page.title(), /Voltmind/, "site title should identify Voltmind");

  await page.locator("#lookup-input").fill("not-a-stellar-key");
  await page.locator("#lookup-button").click();
  await page.locator("#explorer-message").filter({ hasText: "That does not look like a Stellar public key" }).waitFor({ timeout: 5000 });
  console.log("PASS invalid public-key validation");

  await page.locator("#sample-button").click();
  await page.locator("#results").waitFor({ state: "visible", timeout: 45000 });
  await page.locator("#explorer-message").filter({ hasText: "Account data loaded from Stellar testnet Horizon" }).waitFor({ timeout: 5000 });
  assert.match(await page.locator("#results").innerText(), /Account overview/);
  assert.match(await page.locator("#results").innerText(), /Minimum balance estimate/);
  console.log("PASS live testnet account lookup and reserve estimate");

  const response = await fetch(
    `${horizon}/accounts/${sampleAccount}/transactions?order=desc&limit=1`,
    { signal: AbortSignal.timeout(15000) }
  );
  assert.equal(response.ok, true, `Horizon transaction history request failed: ${response.status}`);
  const history = await response.json();
  const transactionHash = history._embedded?.records?.[0]?.hash;
  if (transactionHash) {
    await page.locator("#transaction-tab").click();
    await page.locator("#lookup-input").fill(transactionHash);
    await page.locator("#lookup-button").click();
    await page.locator("#results").waitFor({ state: "visible", timeout: 45000 });
    await page.locator("#explorer-message").filter({ hasText: "Transaction data loaded from Stellar testnet Horizon" }).waitFor({ timeout: 5000 });
    assert.match(await page.locator("#results").innerText(), /Transaction details/);
    assert.match(await page.locator("#results").innerText(), /OPERATIONS/);
    console.log("PASS live testnet transaction lookup and operations");
  } else {
    console.log("SKIP transaction lookup: sample account currently has no transaction history");
  }

  await page.locator("#payment-source").fill(sampleAccount);
  await page.locator("#payment-destination").fill(sampleAccount);
  await page.locator("#payment-amount").fill("1");
  await page.locator("#generate-payment-code").click();
  await page.locator("#payment-code-output").waitFor({ state: "visible", timeout: 5000 });
  assert.match(await page.locator("#payment-code").innerText(), /transaction\.toXdr\(\)/);
  console.log("PASS unsigned payment code builder");

  await page.locator('[data-step="1"]').click();
  assert.equal(await page.locator("#flow-title").innerText(), "Sign the envelope");
  console.log("PASS transaction lifecycle interaction");

  assert.deepEqual(pageErrors, [], `browser runtime errors: ${pageErrors.join("; ")}`);
  console.log("PASS no uncaught browser runtime errors");
} finally {
  await browser.close();
}
