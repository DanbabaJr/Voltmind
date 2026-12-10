import assert from "node:assert/strict";
import * as StellarSdk from "@stellar/stellar-sdk";
import { chromium } from "playwright";

const baseUrl = process.env.VOLT_MIND_BASE_URL || "http://127.0.0.1:4173";
const horizonUrl = "https://horizon-testnet.stellar.org";
const friendbotUrl = "https://friendbot.stellar.org";
const server = new StellarSdk.Horizon.Server(horizonUrl);

async function createFundedAccount() {
  const keypair = StellarSdk.Keypair.random();
  const response = await fetch(
    `${friendbotUrl}?addr=${encodeURIComponent(keypair.publicKey())}`,
    { signal: AbortSignal.timeout(30000) }
  );
  if (!response.ok) {
    throw new Error(`Friendbot funding failed (${response.status}): ${await response.text()}`);
  }
  return keypair;
}

const source = await createFundedAccount();
const destination = await createFundedAccount();
const sourceAccount = await server.loadAccount(source.publicKey());
const fee = await server.fetchBaseFee();
const transaction = new StellarSdk.TransactionBuilder(sourceAccount, {
  fee: String(fee),
  networkPassphrase: StellarSdk.Networks.TESTNET,
})
  .addOperation(StellarSdk.Operation.payment({
    destination: destination.publicKey(),
    asset: StellarSdk.Asset.native(),
    amount: "1",
  }))
  .setTimeout(180)
  .build();

transaction.sign(source);
const submitted = await server.submitTransaction(transaction);
console.log("Created ephemeral testnet fixture accounts and payment:", submitted.hash);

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

  await page.locator("#lookup-input").fill(source.publicKey());
  await page.locator("#lookup-button").click();
  await page.locator("#results").waitFor({ state: "visible", timeout: 45000 });
  await page.locator("#explorer-message").filter({ hasText: "Account data loaded from Stellar testnet Horizon" }).waitFor({ timeout: 5000 });
  assert.match(await page.locator("#results").innerText(), /Account overview/);
  assert.match(await page.locator("#results").innerText(), /Minimum balance estimate/);
  console.log("PASS live testnet account lookup and reserve estimate");

  await page.locator("#transaction-tab").click();
  await page.locator("#lookup-input").fill(submitted.hash);
  await page.locator("#lookup-button").click();
  await page.locator("#results").waitFor({ state: "visible", timeout: 45000 });
  await page.locator("#explorer-message").filter({ hasText: "Transaction data loaded from Stellar testnet Horizon" }).waitFor({ timeout: 5000 });
  assert.match(await page.locator("#results").innerText(), /Transaction details/);
  assert.match(await page.locator("#results").innerText(), /OPERATIONS/);
  console.log("PASS live testnet transaction lookup and operations");

  await page.locator("#payment-source").fill(source.publicKey());
  await page.locator("#payment-destination").fill(destination.publicKey());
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

  const cdnPage = await browser.newPage();
  const cdnResponse = await cdnPage.goto("https://rawcdn.githack.com/DanbabaJr/Voltmind/main/index.html", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  console.log("Static mirror response:", cdnResponse?.status(), cdnPage.url(), await cdnPage.title());
  assert.match(await cdnPage.title(), /Voltmind/, "Static mirror should serve the Voltmind page");
  await cdnPage.locator("#lookup-input").fill("not-a-stellar-key");
  await cdnPage.locator("#lookup-button").click();
  await cdnPage.locator("#explorer-message").filter({ hasText: "That does not look like a Stellar public key" }).waitFor({ timeout: 10000 });
  const cdnAssets = await cdnPage.evaluate(() => ({
    css: [...document.styleSheets].some((sheet) => sheet.href?.includes("assets/styles.css")),
    app: [...document.scripts].some((script) => script.src.includes("assets/app.js")),
  }));
  assert.equal(cdnAssets.css, true, "CDN should serve the stylesheet");
  assert.equal(cdnAssets.app, true, "CDN should serve the application module");
  console.log("PASS public static mirror, CSS and JavaScript");
  await cdnPage.close();
} finally {
  await browser.close();
}
