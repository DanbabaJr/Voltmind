# Stellar glossary

A quick reference for the words you will meet while learning Stellar. Definitions are intentionally short; follow the official links when you need the full technical detail.

## A–C

- **Account:** A Stellar ledger entry that can hold XLM and other assets, authorize transactions, and contain account settings.
- **Asset:** A representation of value on Stellar. XLM is the network's native asset; other assets are issued by accounts.
- **Asset issuer:** The account that creates and is responsible for an issued asset.
- **Authorization:** The permissions and signatures required for an operation or transaction to be accepted.
- **Base reserve:** The network parameter used to calculate the minimum XLM balance required by an account. The value can change through network governance.
- **Claimable balance:** A balance created for another account to claim when specified predicates are satisfied.
- **Classic operation:** One action inside a classic Stellar transaction, such as a payment, trustline change, or offer.

## D–L

- **Destination:** The account that receives an asset or is affected by an operation.
- **Fee:** The amount paid to have a transaction included in the ledger. Stellar fees are denominated in stroops.
- **Horizon:** Stellar's HTTP API for reading ledger data and submitting transactions.
- **Ledger:** A versioned, agreed-upon state of the Stellar network. Ledgers close continuously.
- **Liquidity pool:** An on-chain pool of two assets that supports automated exchange.
- **Memo:** Optional transaction-level text or data used by applications to identify a payment or provide context. Avoid putting secrets or personal data in memos.

## M–S

- **Native asset (XLM):** The built-in asset of Stellar, used for fees and minimum balance requirements as well as payments.
- **Offer:** An order to exchange one asset for another on Stellar's order book.
- **Operation:** A single action within a transaction. A transaction can contain multiple operations.
- **Public key:** An account identifier that can be shared. Stellar account public keys commonly begin with `G`.
- **Sequence number:** A per-account counter used to order transactions and prevent replay. A transaction must use the expected next sequence number.
- **Signer:** A key or signer entry that can authorize transactions for an account, subject to its thresholds and weights.
- **Soroban:** Stellar's smart contract platform.
- **Stroop:** The smallest unit of XLM: 1 XLM equals 10,000,000 stroops.

## T–Z

- **Testnet:** A public Stellar network for development and testing. Its XLM has no real-world value.
- **Transaction:** A signed envelope containing one or more operations. It is submitted to the network for validation.
- **Trustline:** An account's authorization to hold a particular non-native asset, subject to its balance limit.
- **Validator:** A node that participates in Stellar's consensus process.
- **XDR:** External Data Representation, the binary serialization format used for Stellar protocol data and transaction envelopes.

## Important distinctions

- **Account vs. key:** An account is ledger state; a key is a cryptographic credential used to identify or authorize it.
- **Operation vs. transaction:** An operation is one action. A transaction packages one or more operations together with fees, sequence information, and signatures.
- **Public key vs. secret key:** A public key identifies an account and can be shared. A secret key controls signing authority and must never be shared or entered into a learning tool.
- **Testnet vs. mainnet:** Testnet is for experimentation. Mainnet is the production network and handles real assets.

## Official references

- [Stellar documentation](https://developers.stellar.org/docs)
- [Horizon API reference](https://developers.stellar.org/docs/data/apis/horizon)
- [Stellar protocol overview](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures)

> Network parameters and protocol behavior can evolve. For implementation decisions, use the current official documentation rather than treating this glossary as a specification.

## Quick check

**What is the difference between an operation and a transaction?**

<details>
<summary>Reveal answer</summary>

An operation is one action; a transaction is the envelope that groups one or more operations and is signed and submitted as a unit.

</details>
