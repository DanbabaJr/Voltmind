# Using the Payment Code Builder

The Payment Code Builder creates a JavaScript example for an **unsigned XLM payment transaction** on Stellar testnet. It is intended to help you understand the transaction-building steps before you decide how to sign and submit a transaction.

It does not sign, submit, or move funds.

## Before you start

You need:

- A source Stellar testnet account that already exists and has enough XLM for the payment and network fee.
- A destination Stellar testnet account that already exists.
- Both accounts' public keys (starting with `G`).
- Node.js 22.12.0 or newer.
- npm access to install `@stellar/stellar-sdk`.

The generated example uses `@stellar/stellar-sdk` 17.5.0.

## Build the example

1. Open [Voltmind's Payment Code Builder](../index.html#playground).
2. Enter the source account public key.
3. Enter the destination account public key.
4. Enter a positive XLM amount (up to seven decimal places).
5. Optionally add a text memo of up to 28 UTF-8 bytes.
6. Select **Generate payment code**.
7. Review the generated JavaScript and copy it if you want to run it locally.

The builder validates public-key shape, amount format and memo byte length in your browser. It does not verify that either account exists or has enough funds.

## Run the generated code locally

**Environment:** Node.js 22.12.0 or newer and `@stellar/stellar-sdk` 17.5.0. The package version and minimum Node.js version are aligned with the [developer example environment](example-environment.md).

Create a new folder and initialize a Node.js project:

```bash
mkdir voltmind-payment
cd voltmind-payment
npm init -y
npm install @stellar/stellar-sdk@17.5.0
```

Set the project to use ES modules by adding this to `package.json`:

```json
{
  "type": "module"
}
```

Save the generated code as `payment-builder.mjs`, then run:

```bash
node payment-builder.mjs
```

The script loads the source account and current base fee from testnet Horizon, builds the payment operation, and prints the transaction envelope as XDR.

## What the generated code does

- Creates a Horizon client for Stellar testnet.
- Loads the source account's current sequence number.
- Fetches the current base fee.
- Builds a native XLM payment operation.
- Adds the optional text memo, if supplied.
- Sets a transaction timeout and builds the transaction.
- Prints the unsigned transaction XDR.

## What it does not do

- It does not ask for or store a secret key.
- It does not sign the transaction.
- It does not submit the transaction.
- It does not check destination account existence or available balance before generating code.

An unsigned XDR envelope is not proof that a transaction will succeed. Before signing, verify the network, source, destination, amount, fee, memo and operations with a trusted wallet or transaction review tool.

## Common errors

- **Account not found:** the source account must already exist on testnet.
- **Destination does not exist:** a regular Payment operation cannot create a new account. Create and fund the destination account first.
- **Insufficient balance:** the source needs enough XLM for the payment, fee and required reserve.
- **Wrong network:** this builder targets testnet. Never submit a testnet transaction to mainnet.

## Official references

- [Stellar JavaScript SDK](https://stellar.github.io/js-stellar-sdk/)
- [Build transactions](https://developers.stellar.org/docs/learn/fundamentals/transactions/operations-and-transactions)
- [Stellar Laboratory](https://lab.stellar.org)

## Quick check

**Does generating unsigned payment code send a transaction?**

<details>
<summary>Reveal answer</summary>

No. It only produces code for a transaction that you can review, sign locally and submit yourself.

</details>
