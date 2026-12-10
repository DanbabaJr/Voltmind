# Create and Fund a Stellar Testnet Account

A Stellar account is identified by a public key. It becomes active when it receives the minimum XLM required by the network. On testnet, Friendbot can create and fund an account for learning and development.

> **Testnet only:** test XLM has no monetary value. Never use a secret key created for a tutorial on mainnet.

## Option 1: Use the Stellar CLI

Install the [Stellar CLI](https://developers.stellar.org/docs/tools/developer-tools), then create a named testnet identity and ask the CLI to fund it:

```bash
stellar keys generate alice --network testnet --fund
stellar keys address alice
```

The CLI stores the identity in its local configuration. Keep that configuration private. Do not commit it to Git, upload it, or paste its secret key into a website or chat.

To see the CLI's available key-management commands:

```bash
stellar keys --help
```

## Option 2: Generate a keypair with JavaScript

**Environment:** Node.js 22.12.0 or newer and `@stellar/stellar-sdk` 17.5.0. See the [developer example environment](example-environment.md) for the shared version matrix.

Install the SDK in a new project:

```bash
mkdir stellar-testnet-account
cd stellar-testnet-account
npm init -y
npm install @stellar/stellar-sdk@17.5.0
```

Create `create-account.mjs`:

```js
import { Keypair } from "@stellar/stellar-sdk";

const keypair = Keypair.random();
const publicKey = keypair.publicKey();

console.log("Public key:", publicKey);
console.log("Secret key: generated locally — do not share it.");

const response = await fetch(
  `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
);

if (!response.ok) {
  const detail = await response.text();
  throw new Error(`Friendbot returned ${response.status}: ${detail}`);
}

console.log("Friendbot funded the testnet account.");
console.log("Check the public account at:");
console.log(`https://stellar.expert/explorer/testnet/account/${publicKey}`);
```

Run it:

```bash
node create-account.mjs
```

This script prints the public key only. The secret key remains in the process memory and is not printed or saved. If you need to use the keypair again, arrange secure local storage before closing the process; do not put secrets in source control.

## Verify the account

Use the Voltmind [testnet explorer](../index.html#explorer) or [Stellar Expert testnet](https://stellar.expert/explorer/testnet) to look up the public key.

A newly funded account should show an XLM balance and a sequence number. Account creation and funding are testnet operations; Friendbot may rate-limit requests or be temporarily unavailable.

## Common problems

- **Friendbot request failed:** check the HTTP status and response body, then retry later if the service is unavailable.
- **Account already exists:** use a fresh keypair or inspect the existing account.
- **Public key not found:** make sure the Friendbot request succeeded and that you are looking at testnet, not mainnet.
- **Secret key lost:** the public key cannot be used to recover it. Create a new test account.

## Safety checklist

- Use testnet for tutorials.
- Keep secret keys out of source files, Git commits, screenshots and chats.
- Do not reuse a tutorial keypair for real funds.
- Treat anyone with a secret key as able to authorize transactions from that account.

## Official references

- [Stellar account basics](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/accounts)
- [Stellar JavaScript SDK](https://stellar.github.io/js-stellar-sdk/)
- [Stellar CLI](https://developers.stellar.org/docs/tools/developer-tools)
- [Friendbot](https://friendbot.stellar.org/)

## Quick check

**What does Friendbot provide on Stellar testnet?**

<details>
<summary>Reveal answer</summary>

It funds a newly created testnet account with test XLM. It does not provide real money.

</details>
