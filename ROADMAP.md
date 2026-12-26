# Voltmind roadmap

Voltmind is being built as a practical entry point to Stellar: learn the concepts, inspect the test network, then build safely.

## Available now

- [x] Responsive landing page and learning path.
- [x] Read-only Stellar testnet account lookup.
- [x] Read-only transaction lookup with expanded operation fields (participants, assets, amounts, trustline limits, offers, signer settings and sequence changes where returned by Horizon).
- [x] Links to the official Stellar documentation and Stellar Expert.
- [x] Secret-key-free explorer design.
- [x] Markdown quality checks and GitHub Pages deployment workflow configuration.
- [x] Interactive transaction lifecycle visualizer.
- [x] Plain-English Stellar glossary.
- [x] Four-question interactive knowledge check with explanations.
- [x] Local payment code builder that generates unsigned testnet XLM transaction code without handling secret keys.
- [x] Browser-based XDR inspector for decoding transaction envelopes and reviewing operation summaries without signing or submitting.
- [x] Publish the complete twelve-guide documentation library and link every guide from the website.
- [x] Add account creation and testnet funding instructions.
- [x] Add an issued-asset and trustline walkthrough using the JavaScript SDK.

## Next priorities

### 1. Verify and harden the explorer

- [x] Run Chromium browser checks against ephemeral live testnet accounts and a submitted testnet payment, covering account lookup, transaction lookup, reserve estimates and key learning interactions.
- [x] Add clearer handling for Horizon rate limits and temporary outages, including a bounded retry and request timeout.
- [x] Add pagination for account transaction history.
- [x] Calculate minimum-balance estimates using the live testnet base reserve and account sponsorship counters returned by Horizon.

### 2. Interactive learning

- [x] Add a quick knowledge check with a revealable answer to each of the twelve guides.
- [x] Add automated documentation coverage and local-link validation to CI. External reference URLs remain manually reviewed.
- [x] Add an interactive transaction lifecycle visualizer that explains envelope, signatures, submission, validation and ledger inclusion.
- [x] Add a glossary with plain-English definitions and links to official references.
- [x] Add an interactive knowledge check to the website.

### 3. Developer cookbook

- [x] Add copyable testnet examples for account creation, payments, trustlines and asset issuance.
- [x] Add a Soroban starter path with safe testnet setup, build and deployment examples.
- [x] Add a read-only Soroban RPC guide for contract method discovery and simulation.
- [x] Record SDK versions, prerequisites, network endpoints and expected outcomes for every runnable example in the shared developer environment guide and link it from the learning library.

### 4. Public deployment

- [x] Add a Vercel static-site configuration with root output, clean URLs and basic security/cache headers.
- [x] Keep the GitHub Pages workflow ready as a second deployment route.
- [x] Connect the repository to the Vercel project `voltmind` and enable Git-linked deployments from `main`.
- [x] Deploy the production site and verify Vercel reports the deployment as `READY` with the public alias `https://voltmind-gamma.vercel.app`.
- [x] Enable GitHub Pages as a secondary hosting route: the `Deploy Voltmind to GitHub Pages` workflow publishes the repository root to `https://danbabajr.github.io/Voltmind/` on every push to `main`. Vercel remains the primary host.

## Project principles

1. **Testnet first:** learning exercises must not require real funds.
2. **No secret collection:** Voltmind must never ask visitors to paste secret keys or seed phrases into the website.
3. **Verify before publishing:** code examples must be run and their expected output documented.
4. **Prefer official sources:** explain concepts in our own words and link to Stellar's maintained documentation.
5. **Small, reviewable contributions:** agree on scope in an issue before starting a new guide or feature.

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution requirements.
