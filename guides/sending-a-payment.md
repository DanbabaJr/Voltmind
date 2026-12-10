# Sending Your First Payment (Testnet)

This guide sends XLM between two accounts on the Stellar test network. Testnet funds have no real value.

## Before you start

Use Node.js 22.12.0 or newer and pin `@stellar/stellar-sdk` to 17.5.0. See the [developer example environment](example-environment.md) for version sources and compatibility notes.

- Node.js installed
- Two testnet accounts, both funded with Friendbot
- The Stellar JavaScript SDK: `npm install @stellar/stellar-sdk@17.5.0`

Never use a real account's secret key in practice code. Keep testnet secret keys out of source files and public repositories.

## Example

```js
import * as StellarSdk from "@stellar/stellar-sdk";

const server = new StellarSdk.Horizon.Server(
  "https://horizon-testnet.stellar.org"
);

const sourceSecret = process.env.STELLAR_SECRET_KEY;
if (!sourceSecret) {
  throw new Error("Set STELLAR_SECRET_KEY before running this script.");
}

const source = StellarSdk.Keypair.fromSecret(sourceSecret);
const destination = "DESTINATION_PUBLIC_KEY";

const account = await server.loadAccount(source.publicKey());

const tx = new StellarSdk.TransactionBuilder(account, {
  fee: StellarSdk.BASE_FEE,
  networkPassphrase: StellarSdk.Networks.TESTNET,
})
  .addOperation(
    StellarSdk.Operation.payment({
      destination,
      asset: StellarSdk.Asset.native(),
      amount: "10",
    })
  )
  .setTimeout(30)
  .build();

tx.sign(source);

const result = await server.submitTransaction(tx);
console.log("Transaction hash:", result.hash);
```

## Run the example

Initialize a project with `npm init -y` and `npm pkg set type=module`, then save the code as `send-payment.mjs`. In a Bash terminal, enter your testnet secret key without displaying it, then run the script:

```bash
printf "Testnet secret key: "
read -r -s STELLAR_SECRET_KEY
printf "\n"
export STELLAR_SECRET_KEY
node send-payment.mjs
```

The secret key is read from the terminal and passed to the script through an environment variable. It is not written into the JavaScript file. Do not print the variable or commit it to the repository.

## What each part does

- **loadAccount:** fetches the account's current sequence number.
- **TransactionBuilder:** builds the transaction with a fee and the correct network.
- **payment operation:** sends 10 XLM to the destination.
- **sign and submit:** proves you own the account and sends the transaction to the network.

## If it fails

- The destination account must already exist. A Payment operation does not create a new account. To create one, use the Create Account operation and fund it with at least the current minimum balance.
- The source account needs enough XLM to cover the amount, the fee, and its reserve.
- Make sure the network passphrase matches the network you are using.

## Learn more

- [Payments](https://developers.stellar.org/docs/learn/fundamentals/transactions/operations-and-transactions)
- [Official Stellar docs](https://developers.stellar.org)
- [Stellar Laboratory](https://lab.stellar.org)

## Quick check

**Why must the transaction be signed before submission?**

<details>
<summary>Reveal answer</summary>

The signature authorizes the transaction and proves control of the required signing key. Submission alone does not authorize it.

</details>
