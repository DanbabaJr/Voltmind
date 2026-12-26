# Voltmind

**Understand Stellar. Explore the network. Build with confidence.**

Voltmind is an open-source, beginner-friendly learning hub for the Stellar ecosystem. It combines plain-English guides with a read-only explorer for live Stellar testnet account and transaction data.

## Explore Voltmind

The project includes a responsive landing page, an interactive testnet explorer, a transaction lifecycle visualizer, a short knowledge check, a no-signing payment code builder, an in-browser XDR inspector, a twelve-guide documentation library, and a public [development roadmap](ROADMAP.md). Open `index.html` locally, or visit the live [Voltmind site](https://voltmind-gamma.vercel.app).

- **Account explorer:** inspect public account balances, sequence number, subentries, signers, trustlines, recent transactions and operations, with paginated transaction history.
- **Transaction explorer:** inspect transaction status, ledger, fee, source account, memo and included operations.
- **Transaction visualizer:** step through the lifecycle from building and signing an envelope to network validation and ledger confirmation.
- **Knowledge check:** answer four beginner questions and get immediate explanations.
- **Payment code builder:** generate a JavaScript example for an unsigned testnet XLM payment; the tool never signs or submits it.
- **XDR inspector:** decode unsigned, signed or fee-bump transaction envelopes in the browser and review fees, memos and operations. It does not sign or submit transactions.
- **Learning path:** follow the guides from Stellar fundamentals through accounts, payments, trustlines and a quick-reference glossary.
- **Safe by default:** the explorer is read-only, uses the public testnet Horizon API, and never requests secret keys or signs transactions.

## Guides

- [What is Stellar?](guides/what-is-stellar.md): the network, XLM, accounts, assets and Soroban, explained simply.
- [Stellar Accounts Explained](guides/stellar-accounts.md): keys, how an account is created and funded, the minimum balance, sequence numbers, and signers.
- [Sending Your First Payment (Testnet)](guides/sending-a-payment.md): send 10 XLM between two testnet accounts with the JavaScript SDK.
- [Trustlines Explained](guides/trustlines.md): what a trustline is, what it costs, and how to create or remove one.
- [Stellar Glossary](guides/glossary.md): plain-English definitions for common Stellar terms.
- [Explorer Reference](guides/explorer-reference.md): how to use account and transaction lookup, pagination, and troubleshoot errors.
- [Payment Code Builder](guides/payment-code-builder.md): how to generate and run an unsigned testnet payment example.
- [Transaction XDR](guides/transaction-xdr.md): serialize, decode and inspect transaction envelopes with SDK v17.
- [Soroban Starter](guides/soroban-starter.md): the Rust, Stellar CLI, WASM and RPC smart-contract learning path.
- [Query a Soroban Contract](guides/soroban-contract-query.md): discover contract methods and simulate read-only calls with the JavaScript SDK.
- [Create and Fund an Account](guides/account-creation.md): generate a keypair and fund a new testnet account using the CLI or JavaScript.
- [Issue a Test Asset](guides/asset-issuance.md): create a trustline and distribute a test asset using the JavaScript SDK.

The complete documentation index, reading order and guide contribution instructions are in [guides/README.md](guides/README.md). The [developer example environment](guides/example-environment.md) records pinned SDK versions, toolchain prerequisites and expected outcomes. Every guide is linked from the website under **Learn by building**.

## How the explorer works

The explorer queries the public Stellar testnet Horizon API directly from the browser. Account lookups use the account, transaction and operation endpoints; transaction lookups retrieve a transaction and its operations. No backend or API key is required.

The explorer retries selected temporary Horizon failures, explains common rate-limit and service errors, and supports loading additional account transactions. Requests time out cleanly and are cancelled when the lookup mode changes. The explorer does not submit transactions, connect wallets, or collect secret keys. Testnet data is public and may be delayed by Horizon availability. Reserve figures are estimates; always verify current network parameters before relying on them.

## Run locally

No build step or package installation is required. Clone the repository and serve the root directory with any static web server. For example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

Opening the page directly as a `file://` URL may work, but using a local web server is recommended.

## Deployment

The site is a static website and requires no build step. It is configured for Vercel in [`vercel.json`](vercel.json): the repository root is the site output, clean URLs are enabled, and basic security/cache headers are set.

The production site is deployed on Vercel and linked to this repository's `main` branch. New commits to `main` are eligible for automatic production deployments. The live site is [voltmind-gamma.vercel.app](https://voltmind-gamma.vercel.app).

The Vercel project uses the repository root as its static output; no framework preset, build command, or separate output directory is required. GitHub Pages is also live as a secondary host: the workflow in `.github/workflows/pages.yml` publishes the repository root to [danbabajr.github.io/Voltmind](https://danbabajr.github.io/Voltmind) on every push to `main` and on manual `workflow_dispatch`, serving the same static files as the primary Vercel site.

## Contributing

Corrections and new guides are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you start, and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before taking part. New guides begin as a guide request issue, so the scope is agreed before anyone writes.

## Community

Questions and guide ideas: our [Telegram group](https://t.me/+cJh2DoQRWJtmOGY0).

## License

[MIT](LICENSE)
