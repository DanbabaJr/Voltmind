# Inspect and Query a Soroban Contract with JavaScript

A Soroban contract is accessed through Soroban RPC, not the classic Horizon API. The JavaScript SDK can inspect a deployed contract's public interface and simulate a method call without signing or submitting a transaction.

This guide uses the `hello` method from the [Voltmind Soroban starter](soroban-starter.md). Complete that guide first and deploy the sample contract to Stellar testnet.

> **Read-only learning exercise:** this example does not create a keypair, request a secret, sign a transaction, or submit a state change.

## Prerequisites

**Environment:** Node.js 22.12.0 or newer and `@stellar/stellar-sdk` 17.5.0. See the [developer example environment](example-environment.md).

- Node.js 22.12.0 or newer.
- A deployed Voltmind hello-world contract on Stellar testnet.
- Its contract ID, which starts with `C`.
- Internet access to the public Soroban testnet RPC endpoint.

Install the SDK:

```bash
mkdir soroban-query
cd soroban-query
npm init -y
npm pkg set type=module
npm install @stellar/stellar-sdk@17.5.0
```

Set the contract ID in your shell. This is a public identifier, not a secret:

```bash
export CONTRACT_ID='C...'
```

## Discover the contract interface

Create `inspect.mjs`:

```js
import { Networks, rpc } from "@stellar/stellar-sdk";

const rpcUrl = "https://soroban-testnet.stellar.org";
const contractId = process.env.CONTRACT_ID;

if (!contractId || !/^C[A-Z2-7]{55}$/.test(contractId)) {
  throw new Error("Set CONTRACT_ID to a valid Stellar contract ID.");
}

const server = new rpc.Server(rpcUrl);
const methods = await server.getContractMethods(
  contractId,
  Networks.TESTNET
);

console.log("Contract methods:");
for (const method of methods) {
  console.log(method.name, method.inputs, "->", method.outputs);
}
```

Run it:

```bash
node inspect.mjs
```

The returned method list is derived from the contract's on-chain specification. For the starter hello-world contract, you should find a `hello` method that accepts a string and returns a vector of strings.

## Simulate a read-only method

Create `query.mjs`:

```js
import { Networks, rpc } from "@stellar/stellar-sdk";

const rpcUrl = "https://soroban-testnet.stellar.org";
const contractId = process.env.CONTRACT_ID;

if (!contractId || !/^C[A-Z2-7]{55}$/.test(contractId)) {
  throw new Error("Set CONTRACT_ID to a valid Stellar contract ID.");
}

const server = new rpc.Server(rpcUrl);
const { result, isReadCall } = await server.queryContract(
  contractId,
  "hello",
  { to: "Voltmind" },
  Networks.TESTNET
);

if (!isReadCall) {
  throw new Error(
    "This call is not read-only. It was simulated only and was not submitted."
  );
}

console.log("Contract result:", result);
console.log("Read-only simulation:", isReadCall);
```

Run it:

```bash
node query.mjs
```

The `hello` method in the starter contract does not change state. The RPC server simulates the call and decodes its return value. No source account, secret key, signature or transaction submission is needed.

## Understand the result

- **Method discovery:** `getContractMethods` reads the public contract specification and lists callable methods and their input/output types.
- **Simulation:** `queryContract` executes a method against the current ledger state in a simulation.
- **`isReadCall`:** tells you whether the specific call is read-only. Treat a `false` result as a preview of a state-changing call, not as an applied change.
- **No ledger write:** simulation does not apply state changes. A state-changing invocation needs a separate authorization, signing and send flow.

A successful simulation is not a guarantee that a later transaction will be accepted or included in a ledger. Ledger state, fees, resource limits and authorization can change.

## Troubleshooting

- **Contract not found:** verify the contract ID and that it was deployed to testnet.
- **RPC unavailable:** check your connection and retry later; the public testnet endpoint can be busy.
- **Method not found:** inspect the contract methods and use the exact method name.
- **Argument mismatch:** compare the argument names and types with the contract specification.
- **Unexpected `isReadCall` value:** do not assume a method is read-only based on its name. Check the result for the exact arguments.

## Safety

- Use a testnet contract and public contract ID.
- Do not put secret keys in this script or in environment variables shared with untrusted processes.
- Do not infer that a simulated state-changing call has modified the ledger.
- Review the network, contract ID, method and arguments before any separate signing flow.

## Official references

- [Invoke a contract with the JavaScript SDK](https://stellar.github.io/js-stellar-sdk/guides/06-invoke-a-contract/)
- [Stellar JavaScript SDK](https://stellar.github.io/js-stellar-sdk/)
- [Soroban RPC reference](https://developers.stellar.org/docs/data/apis/rpc)
- [Soroban smart contracts](https://developers.stellar.org/docs/build/smart-contracts)

## Quick check

**Why simulate a read-only contract call before submitting a transaction?**

<details>
<summary>Reveal answer</summary>

Simulation lets you inspect the result without signing or applying a state-changing transaction on-chain.

</details>
