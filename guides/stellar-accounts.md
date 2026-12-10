# Stellar Accounts Explained

An account is the basic building block of the Stellar network. It holds balances, signs transactions, and can own assets.

## Keys

Each account is controlled by a keypair:

- **Public key (starts with `G`):** the account's address. You can share it so others can send you funds.
- **Secret key (starts with `S`):** proves you own the account. Never share it or store it in a public place.

Contract accounts, which Soroban uses, are different. Their addresses start with `C`. This guide covers `G` accounts.

## Creating and funding an account

Generating a keypair does not create the account on the network. An account must be created on the ledger and funded with at least its required minimum balance. On the test network, you can create and fund a new account for free using [Friendbot](https://friendbot.stellar.org/). Enter the account's public key to request test XLM. Friendbot is for testnet only; never use it as a source of real funds.

## The minimum balance (reserve)

Every account must hold a minimum balance of XLM:

- The base reserve is currently 0.5 XLM.
- A basic account needs 2 base reserves, which is 1 XLM.
- Each additional subentry adds another 0.5 XLM to the minimum. Traditional-asset trustlines, offers, additional signers, and data entries each use one subentry. A liquidity-pool share trustline uses two.
- An account can have at most 1,000 subentries.

Validators can vote to change the base reserve, but this is uncommon. Check the official docs for the current value. Sponsored reserves can also change how the minimum balance is calculated and which account holds the reserve.

## Trustlines

To hold an asset other than XLM, an account must first create a **trustline** to that asset's issuer. A trustline tells the network that the account is willing to hold that asset. Each traditional-asset trustline counts as one subentry for the minimum balance. See [Trustlines Explained](trustlines.md) for a worked example.

## Sequence numbers

Each account has a sequence number that increases with every transaction it sends. This prevents the same transaction from being submitted twice.

## Signers and thresholds

An account can have more than one signer and can require a certain total signing weight for different operations. This allows shared or more secure accounts.

## Where to learn more

- [Accounts, base reserves, and subentries](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/accounts)
- [Official Stellar docs](https://developers.stellar.org)
- [Stellar Laboratory](https://lab.stellar.org)

## Quick check

**Which key can you safely share to receive a payment?**

<details>
<summary>Reveal answer</summary>

Your public key, which starts with G. Never share your secret key, which starts with S.

</details>
