# Soroban Starter: Your First Stellar Smart Contract

Soroban is Stellar's smart-contract platform. Soroban contracts are commonly written in Rust and compiled to WebAssembly (WASM). Applications interact with deployed contracts through Soroban RPC.

This guide introduces the toolchain and learning path. It is a setup guide, not a claim that a contract has been deployed from this repository.

## How Soroban differs from classic Stellar operations

Classic Stellar transactions contain operations such as payments and trustline changes. Soroban adds programmable contracts that can store state and execute application logic.

- **Contract:** a program deployed to Stellar.
- **Contract ID:** a public identifier for a deployed contract, usually beginning with `C`.
- **Soroban RPC:** the interface applications use to simulate and submit contract calls and retrieve contract-related data.
- **Simulation:** a preview of a contract transaction that helps determine resource requirements and results before submission.
- **WASM:** the compiled contract format executed by Soroban.

Horizon remains useful for classic Stellar ledger data. Soroban contract calls use Soroban RPC rather than Horizon's classic transaction endpoints.

## Prerequisites

You will need:

- A computer that can run Rust and the Stellar CLI.
- Rust toolchain and Cargo.
- The WebAssembly target supported by the current Soroban toolchain.
- Stellar CLI.
- A Stellar testnet account for deployment and invocation.

The Soroban toolchain evolves. This guide's contract source targets `soroban-sdk 30.0.0`. The Soroban WASM target `wasm32v1-none` is available with Rust 1.84.0 or newer, and SDK v30 requires Stellar CLI 30.0.0 or newer. See the [developer example environment](example-environment.md) and official [Soroban installation guide](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup) before installing.

## Install the toolchain

Install Rust using the official [rustup instructions](https://www.rust-lang.org/tools/install). Then add the WASM target:

```bash
rustup target add wasm32v1-none
```

Install the Stellar CLI on macOS or Linux with the official installer:

```bash
curl -fsSL https://github.com/stellar/stellar-cli/raw/main/install.sh | sh
```

Or install it from source with Cargo:

```bash
cargo install --locked stellar-cli
```

See [Install the Stellar CLI](https://developers.stellar.org/docs/tools/developer-tools) for Windows and other methods.

Once Rust and the CLI are installed, check that the commands are available:

```bash
rustc --version
cargo --version
stellar --version
```

Use Stellar CLI 30.0.0 or newer with soroban-sdk 30.0.0. The CLI major version must be at least the SDK major version.

## Create a starter contract

The Stellar CLI provides a project initializer. Check the current CLI help if command options change:

```bash
stellar contract init --help
```

Create the starter workspace:

```bash
stellar contract init soroban-hello-world
cd soroban-hello-world
```

The generated workspace includes a `contracts/hello_world` crate with Rust source and tests. Ensure its `Cargo.toml` pins `soroban-sdk = "30.0.0"` under `[dependencies]`; the Rust toolchain must support `wasm32v1-none` (Rust 1.84.0 or newer). The following contract follows the official [Stellar Soroban hello-world example](https://github.com/stellar/soroban-examples/tree/main/hello_world).

Replace `contracts/hello_world/src/lib.rs` with:

```rust
#![no_std]
use soroban_sdk::{contract, contractimpl, vec, Env, String, Vec};

#[contract]
pub struct HelloContract;

#[contractimpl]
impl HelloContract {
    pub fn hello(env: Env, to: String) -> Vec<String> {
        vec![&env, String::from_str(&env, "Hello"), to]
    }
}

mod test;
```

The contract returns a two-item vector containing `Hello` and the supplied name. The `#[contractimpl]` macro generates a client API that the test module can use.

Add a test in `contracts/hello_world/src/test.rs`:

```rust
#![cfg(test)]
use super::*;
use soroban_sdk::{vec, Env, String};

#[test]
fn test_hello() {
    let env = Env::default();
    let contract_id = env.register(HelloContract, ());
    let client = HelloContractClient::new(&env, &contract_id);
    let result = client.hello(&String::from_str(&env, "Dev"));
    assert_eq!(
        result,
        vec![
            &env,
            String::from_str(&env, "Hello"),
            String::from_str(&env, "Dev"),
        ]
    );
}
```

The example follows the current upstream test structure. Run the generated workspace tests before building the WASM artifact.

## Build, test and deploy on testnet

**Expected result:** `cargo test` completes successfully, `stellar contract build` creates `target/wasm32v1-none/release/hello_world.wasm`, and deployment prints a contract ID beginning with `C`. These outcomes depend on the generated workspace and current testnet state; they have not been executed by Voltmind's documentation CI.

From the generated project directory, run the tests and build the optimized WASM artifact:

```bash
cargo test
stellar contract build
```

The official guide currently writes the artifact to `target/wasm32v1-none/release/hello_world.wasm`. Then create and fund a dedicated testnet identity:

```bash
stellar keys generate alice --network testnet --fund
stellar keys address alice
```

Deploy the contract:

```bash
stellar contract deploy \
  --wasm target/wasm32v1-none/release/hello_world.wasm \
  --source-account alice \
  --network testnet \
  --alias hello_world
```

Save the contract ID returned by deployment. Follow the official deploy guide to invoke its methods. Read-only calls can be simulated without submitting a transaction; state-changing calls require an explicit send step.

See the official [Deploy a contract](https://developers.stellar.org/docs/build/smart-contracts/getting-started/deploy-to-testnet) and [Invoke a contract](https://stellar.github.io/js-stellar-sdk/guides/06-invoke-a-contract/) guides for the current commands and JavaScript API.

## Connect from JavaScript

For a complete read-only contract discovery and query example using Soroban RPC, continue to [Inspect and Query a Soroban Contract](soroban-contract-query.md).

The JavaScript SDK supports Soroban RPC and contract clients. The official SDK walkthrough demonstrates creating a contract client, simulating a call, and then signing and sending it:

[Invoke a contract with the JavaScript SDK](https://stellar.github.io/js-stellar-sdk/guides/06-invoke-a-contract/).

Use a dedicated testnet keypair. Never paste a secret key into Voltmind, a public issue, a source file or a chat. Keep credentials outside version control.

## Safety checklist

- Work on testnet until you understand the workflow.
- Use a dedicated test account with no real funds.
- Review simulation results and transaction details before signing.
- Never publish secret keys, seed phrases or authentication tokens.
- Do not assume a successful simulation guarantees later ledger inclusion.
- Check the current official docs for protocol, SDK and CLI changes.

## Official documentation

- [Soroban documentation](https://developers.stellar.org/docs/build/smart-contracts)
- [Soroban setup](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup)
- [Hello World](https://developers.stellar.org/docs/build/smart-contracts/getting-started/hello-world)
- [Deploy to testnet](https://developers.stellar.org/docs/build/smart-contracts/getting-started/deploy-to-testnet)
- [Stellar CLI](https://developers.stellar.org/docs/tools/developer-tools)
- [JavaScript SDK](https://stellar.github.io/js-stellar-sdk/)

## Quick check

**What is the role of WASM in a Soroban contract workflow?**

<details>
<summary>Reveal answer</summary>

The Rust contract is compiled to WebAssembly (WASM), which is the deployable contract artifact.

</details>
