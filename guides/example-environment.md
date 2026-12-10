# Developer example environment

This page records the supported toolchain assumptions used by Voltmind's runnable examples. Versions are pinned where a reproducible package version is appropriate; system tools are given a minimum compatible version rather than an invented patch pin.

## JavaScript examples

| Component | Version / requirement | Used by |
|---|---|---|
| Node.js | 22.12.0 or newer | All JavaScript examples |
| `@stellar/stellar-sdk` | 17.5.0 | Account creation, payments, trustlines, asset issuance, payment builder, XDR and Soroban RPC examples |
| npm | Bundled with the installed Node.js release | Installing the SDK |

Install the pinned SDK in a fresh project:

```bash
npm init -y
npm pkg set type=module
npm install @stellar/stellar-sdk@17.5.0
```

The account-creation example uses Node's built-in `fetch` and the SDK's `Keypair`. The remaining JavaScript examples use the SDK's Horizon or Soroban RPC clients. Use the exact package version shown in each guide rather than an unpinned install command.

## Soroban Rust examples

| Component | Version / requirement | Notes |
|---|---|---|
| Rust | 1.84.0 or newer | Required for the `wasm32v1-none` target |
| `soroban-sdk` | 30.0.0 | Contract source example |
| Stellar CLI | 30.0.0 or newer | SDK v30 contracts require CLI v30+ |
| WASM target | `wasm32v1-none` | Soroban-supported contract target |

The Stellar CLI's `stellar contract build` command configures the contract build. Do not substitute a generic `cargo build --target wasm32-unknown-unknown` command. Keep the CLI major version at least as high as the Soroban SDK major version.

## Networks and credentials

- Classic account, payment, trustline and asset examples use Stellar **testnet** Horizon: `https://horizon-testnet.stellar.org`.
- Soroban RPC examples use Stellar **testnet** RPC: `https://soroban-testnet.stellar.org`.
- Account funding uses testnet Friendbot: `https://friendbot.stellar.org`.
- Only testnet keys and testnet XLM belong in these tutorials. Keep secret keys out of source control, screenshots, issues and chat.
- Contract IDs and public account keys are identifiers, not secret credentials.

## Expected results and verification

Expected results are qualitative because ledger sequence numbers, transaction hashes, fees, balances, method outputs and network state vary on every run.

| Guide | Expected result |
|---|---|
| [Create and Fund an Account](account-creation.md) | A generated public key; Friendbot confirms funding; the account is visible on testnet explorer. |
| [Sending a Payment](sending-a-payment.md) | A transaction hash is printed; after successful submission the destination balance increases by 10 XLM, less the source's fee. |
| [Trustlines](trustlines.md) | The operation fragment builds a `changeTrust` operation; a submitted transaction creates the trustline and consumes the required reserve. |
| [Issue a Test Asset](asset-issuance.md) | A trustline transaction hash and payment transaction hash are printed; distributor balance shows 100 VOLT from the issuer. |
| [Payment Code Builder](payment-code-builder.md) | The generated script prints unsigned Base64 transaction XDR; it does not sign or submit. |
| [Transaction XDR](transaction-xdr.md) | Serialization prints Base64 XDR; decoding prints fee, memo and operation count for the supplied envelope. |
| [Soroban Contract Query](soroban-contract-query.md) | Method discovery lists the deployed contract's methods; the read-only hello call returns the contract's greeting and `isReadCall: true`. |
| [Soroban Starter](soroban-starter.md) | Rust tests pass; CLI build produces the WASM artifact; deployment returns a testnet contract ID. |

A successful local syntax check is not the same as a live network test. Voltmind's documentation CI checks JavaScript fenced-block syntax and documentation links; it does not fund accounts, submit transactions, deploy contracts or verify live RPC output. Each guide labels network-dependent outcomes and points to official references.

## Version sources

- [Stellar JavaScript SDK on npm](https://www.npmjs.com/package/@stellar/stellar-sdk) — package version and Node.js support notes.
- [Stellar JavaScript SDK API documentation](https://stellar.github.io/js-stellar-sdk/).
- [Soroban SDK 30.0.0](https://docs.rs/soroban-sdk/30.0.0/soroban_sdk/) — Rust SDK release and supported WASM target.
- [Soroban SDK v30 release notes](https://github.com/stellar/rs-soroban-sdk/releases/tag/v30.0.0) — CLI v30 requirement.
- [Stellar smart-contract setup](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup) — maintained toolchain setup.

Check these upstream sources before upgrading examples. Protocol, CLI and SDK compatibility can change independently.
