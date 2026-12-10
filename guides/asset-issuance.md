# Issue a Test Asset on Stellar

Stellar allows an account to issue an asset identified by an asset code and the issuer's public key. Before an account can hold a non-native asset, it must establish a trustline to that asset.

This guide creates a simple test asset using two testnet accounts:

- **Issuer:** creates the asset and sends an initial balance.
- **Distributor:** establishes a trustline and receives the asset.

> **Testnet only:** this exercise is educational. It does not create a regulated or redeemable asset. Never use real customer funds or represent a test token as having value.

## 1. Create two testnet accounts

Follow [Create and Fund a Stellar Testnet Account](account-creation.md) twice. Keep the issuer and distributor keypairs separate.

Set these environment variables in your local shell. Use the secret keys from your own testnet accounts; never commit them:

```bash
export ISSUER_SECRET='S...'
export DISTRIBUTOR_SECRET='S...'
```

The examples below read the secrets from the process environment and do not print them.

## 2. Install the JavaScript SDK

**Environment:** Node.js 22.12.0 or newer and `@stellar/stellar-sdk` 17.5.0. See the [developer example environment](example-environment.md).

```bash
mkdir stellar-test-asset
cd stellar-test-asset
npm init -y
npm pkg set type=module
npm install @stellar/stellar-sdk@17.5.0
```

## 3. Establish the distributor trustline

Create `trustline.mjs`:

```js
import {
  Asset,
  Horizon,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";

const server = new Horizon.Server("https://horizon-testnet.stellar.org");
const distributor = Keypair.fromSecret(process.env.DISTRIBUTOR_SECRET);
const issuer = Keypair.fromSecret(process.env.ISSUER_SECRET);
const asset = new Asset("VOLT", issuer.publicKey());

const account = await server.loadAccount(distributor.publicKey());
const fee = await server.fetchBaseFee();

const transaction = new TransactionBuilder(account, {
  fee: String(fee),
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(
    Operation.changeTrust({
      asset,
    })
  )
  .setTimeout(180)
  .build();

transaction.sign(distributor);

const result = await server.submitTransaction(transaction);
console.log("Trustline transaction:", result.hash);
console.log("Asset issuer:", issuer.publicKey());
```

Run:

```bash
node trustline.mjs
```

The distributor signs the trustline transaction because it is the account choosing to hold the asset. A trustline consumes account reserve and is subject to the network's current reserve and trustline rules.

## 4. Issue and distribute the asset

Create `issue-asset.mjs`:

```js
import {
  Asset,
  Horizon,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";

const server = new Horizon.Server("https://horizon-testnet.stellar.org");
const issuer = Keypair.fromSecret(process.env.ISSUER_SECRET);
const distributor = Keypair.fromSecret(process.env.DISTRIBUTOR_SECRET);
const asset = new Asset("VOLT", issuer.publicKey());

const account = await server.loadAccount(issuer.publicKey());
const fee = await server.fetchBaseFee();

const transaction = new TransactionBuilder(account, {
  fee: String(fee),
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(
    Operation.payment({
      destination: distributor.publicKey(),
      asset,
      amount: "100",
    })
  )
  .setTimeout(180)
  .build();

transaction.sign(issuer);

const result = await server.submitTransaction(transaction);
console.log("Asset payment transaction:", result.hash);
console.log("Distributed 100 VOLT to:", distributor.publicKey());
```

Run:

```bash
node issue-asset.mjs
```

The issuer signs the payment. The payment succeeds only if the distributor's trustline exists and has enough remaining limit.

## 5. Verify the result

Look up the distributor public key in the [Voltmind testnet explorer](../index.html#explorer). Its balances should include the `VOLT` asset with the issuer's public key.

You can also inspect the transaction hash returned by the scripts using the explorer's transaction lookup.

## Important asset concepts

- **Asset code:** a short label such as `VOLT`; it is not globally unique by itself.
- **Issuer:** the public key that identifies who issued the asset.
- **Trustline:** the holder's authorization and balance relationship for an issued asset.
- **Limit:** the maximum balance the holder allows for the asset.
- **Distribution:** a payment from the issuer to an account with a trustline.

Two assets with the same code but different issuer public keys are different assets.

## Troubleshooting

- **No trustline:** run the trustline step first and wait for it to be confirmed.
- **Insufficient balance:** ensure the issuer has enough XLM for fees and reserves.
- **Trustline limit exceeded:** a trustline may not have enough remaining capacity for the payment.
- **Bad secret key:** check that the environment variable contains the correct testnet secret key and is not empty.
- **Asset already exists:** asset identity is the combination of code and issuer; use a different code or inspect the existing balance.

## Safety

Do not print or log secret keys. Do not hardcode secrets into JavaScript files, commit `.env` files, or reuse testnet keys on mainnet. Add local secret files to `.gitignore` if you use them.

## Official references

- [Stellar assets](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/assets)
- [Trustlines](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/accounts#trustlines)
- [Stellar JavaScript SDK](https://stellar.github.io/js-stellar-sdk/)
- [Horizon API](https://developers.stellar.org/docs/data/apis/horizon)

## Quick check

**What must a receiving account do before it can hold an issued asset?**

<details>
<summary>Reveal answer</summary>

It must establish a trustline to the asset and issuer, subject to the trustline's configured limit.

</details>
