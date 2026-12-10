# Stellar Accounts Explained

An account is the basic building block of the Stellar network. It holds balances, signs transactions, and can own assets.

## Keys

Each account is controlled by a keypair:

- **Public key (starts with `G`):** the account's address. You can share it so others can send you funds.
- **Secret key (starts with `S`):** proves you own the account. Never share it or store it in a public place.

Contract accounts, which Soroban uses, are different. Their addresses start with `C`. This guide covers `G` accounts.

## Creating and funding an account

Generating a keypair does not create the account on the network. An account exists only after it receives its first funding payment in XLM (Lumens), and that payment must be at least the minimum balance described below. On the test network, you can fund a new account for free using a tool called Friendbot.

## The minimum balance (reserve)

Every account must hold a minimum balance of XLM:

- The base reserve is 0.5 XLM.
- A basic account needs 2 base reserves, which is 1 XLM.
- Each extra entry (a trustline, offer, signer, or data entry) adds another 0.5 XLM to the minimum.

Validators can vote to change the base reserve, but this is uncommon. Check the official docs for the current value. Sponsored reserves can change which account is responsible for holding the required XLM.

## Trustlines

To hold an asset other than XLM, an account must first create a **trustline** to that asset's issuer. A trustline tells the network that the account is willing to hold that asset. Each trustline counts as an entry for the minimum balance. See [Trustlines Explained](trustlines.md) for a worked example.

## Sequence numbers

Each account has a sequence number that increases with every transaction it sends. This prevents the same transaction from being submitted twice.

## Signers and thresholds

An account can have more than one signer and can require a certain total signing weight for different operations. This allows shared or more secure accounts.

## Where to learn more

- [Minimum balance](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/accounts#minimum-balance)
- [Official Stellar docs](https://developers.stellar.org)
- [Stellar Laboratory](https://lab.stellar.org)
