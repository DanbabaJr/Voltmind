# Voltmind documentation

This is the complete documentation index. The guides are linked from the Voltmind website under **Learn by building**, and each guide can also be read directly from this repository. Every guide now includes a quick knowledge check with a revealable answer.

## Start here: learn the fundamentals

- **1.** [What is Stellar?](what-is-stellar.md) — network fundamentals, XLM, accounts, assets and Soroban.
- **2.** [Stellar Accounts Explained](stellar-accounts.md) — public and secret keys, account creation, reserves, sequence numbers and signers.
- **3.** [Sending Your First Payment (Testnet)](sending-a-payment.md) — build, sign and submit a testnet XLM payment using the JavaScript SDK.
- **4.** [Trustlines Explained](trustlines.md) — how accounts opt in to issued assets and manage trustline reserves.
- **5.** [Stellar Glossary](glossary.md) — quick definitions and important distinctions.

## Accounts and assets

- **6.** [Create and Fund a Stellar Testnet Account](account-creation.md) — generate a keypair and fund a testnet account using the CLI or JavaScript.
- **7.** [Issue a Test Asset](asset-issuance.md) — establish a trustline and distribute an issued asset using the JavaScript SDK.

## Use the Voltmind tools

- **8.** [Explorer Reference](explorer-reference.md) — account and transaction lookup, paginated history, error handling and safety.
- **9.** [Payment Code Builder](payment-code-builder.md) — generate unsigned testnet payment code, run it locally and understand its limits.
- **10.** [Transaction XDR](transaction-xdr.md) — serialize and decode transaction envelopes with the current JavaScript SDK API.

## Continue into smart contracts

- **11.** [Soroban Starter](soroban-starter.md) — Rust, Stellar CLI, WASM and testnet deployment.
- **12.** [Query a Soroban Contract](soroban-contract-query.md) — inspect a deployed contract and simulate read-only calls with JavaScript.

## Developer environment

- **Example environment:** [SDK versions, Node.js/Rust/CLI prerequisites, network endpoints and expected results](example-environment.md).

## Official documentation

- [Stellar Developer Docs](https://developers.stellar.org/docs)
- [Stellar JavaScript SDK reference](https://stellar.github.io/js-stellar-sdk/)
- [Horizon API reference](https://developers.stellar.org/docs/data/apis/horizon)
- [Soroban documentation](https://developers.stellar.org/docs/build/smart-contracts)
- [Stellar Laboratory](https://lab.stellar.org)

Official documentation is the source of truth for network parameters, CLI options, protocol changes and SDK behavior. Voltmind guides explain the concepts and provide a beginner-friendly path; check the linked official reference when implementation details change.

## Contributing documentation

To propose a new guide or report an issue with an existing one, read [CONTRIBUTING.md](../CONTRIBUTING.md) and use the relevant GitHub issue template. New guides should be testnet-first, use current official references, and clearly state which commands were actually tested.
