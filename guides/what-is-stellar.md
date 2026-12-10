# What is Stellar?

Stellar is an open-source blockchain network built for fast, low-cost payments and moving money across borders.

## Key ideas

- **XLM (lumens):** the network's native currency. It pays transaction fees, covers smart contract rent, and meets minimum balance requirements.
- **Fast and cheap:** the ledger closes about every 5 seconds, and the minimum fee is 0.00001 XLM per operation (fees can rise when the network is busy).
- **Accounts:** every Stellar account has a public key (starts with `G`) that you can share, and a secret key (starts with `S`) that you must never share. Contract accounts, which Soroban uses, have addresses that start with `C`.
- **Assets:** besides XLM, an account can hold other assets, such as stablecoins issued by organizations. To hold one, the account first creates a trustline (see [Trustlines Explained](trustlines.md)).
- **Soroban:** Stellar's smart contract platform, used to build apps that run on the network.

## Try it safely

Stellar has a **testnet**, a practice network where you can create accounts and test transactions with free test coins. Use it before touching real funds.

## Next steps

- Read the official docs at developers.stellar.org
- [Stellar Accounts Explained](stellar-accounts.md)
- [Sending Your First Payment (Testnet)](sending-a-payment.md)

## Quick check

**What is XLM primarily used for on Stellar?**

<details>
<summary>Reveal answer</summary>

XLM is the native asset. It pays network fees and helps satisfy account minimum-balance requirements; it can also be transferred like other assets.

</details>
