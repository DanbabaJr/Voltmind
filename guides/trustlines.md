# Trustlines Explained

A trustline is how a Stellar account opts in to hold an asset other than XLM.

## Why trustlines exist

Anyone can issue an asset on Stellar. To stop accounts from receiving unwanted assets, an account must first create a trustline to the asset's issuer. Until it does, it cannot hold that asset.

## What a trustline contains

- **Asset code:** a short name, such as `USDC`.
- **Issuer:** the public key (starts with `G`) of the account that issued the asset.
- **Limit:** the maximum amount the account is willing to hold.

Two assets with the same code but different issuers are different assets.

## Cost

Each trustline increases the account's minimum balance by one base reserve (0.5 XLM). Removing a trustline releases that reserve. Check the official docs for current reserve values.

## Creating a trustline

**Environment:** Node.js 22.12.0 or newer and `@stellar/stellar-sdk` 17.5.0. The snippet below is an operation fragment, not a complete runnable script; a full transaction must load the account, set the network and fee, build, sign and submit. See the [asset issuance guide](asset-issuance.md) for a complete trustline transaction and the [developer example environment](example-environment.md) for versions.

Use the `changeTrust` operation:

```js
StellarSdk.Operation.changeTrust({
  asset: new StellarSdk.Asset("CODE", "ISSUER_PUBLIC_KEY"),
});
```

If you leave out `limit`, the SDK uses the maximum limit.

Creating and removing a trustline were tested on the Stellar testnet in December 2026 with @stellar/stellar-sdk 17.5.0 and Node.js 24.

## Expected result

When included in a successful testnet transaction, the `changeTrust` operation creates a trustline for the specified asset and issuer. The account's reserve requirement increases. Removing a zero-balance trustline with a zero limit releases the corresponding reserve. The network response includes a transaction hash; inspect the account's balances to verify the trustline.

## Removing a trustline

Set the limit to `"0"`. The account's balance of that asset must be zero first.

## Common mistakes

- Sending an asset to an account that has no trustline (the payment fails).
- Trusting the wrong issuer because the asset code looks right.
- Not keeping enough XLM to cover the extra reserve.

## Learn more

- https://developers.stellar.org
- https://lab.stellar.org

## Quick check

**Why does an account create a trustline before receiving an issued asset?**

<details>
<summary>Reveal answer</summary>

A trustline records the account's willingness and capacity to hold that asset from its issuer.

</details>
